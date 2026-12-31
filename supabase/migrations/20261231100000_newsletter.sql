-- The Monday and Friday newsletter.
-- People can read their own subscription. Everything else, and every change,
-- goes through the newsletter edge functions with the service key.

create table public.newsletter_subscribers (
	user_id uuid primary key references auth.users (id) on delete cascade,
	status text not null default 'none' check (
		status in ('none', 'pending', 'subscribed', 'unsubscribed', 'bounced', 'complained')
	),
	consent_source text check (consent_source in ('signup', 'account', 'banner')),
	consented_at timestamptz,
	confirmed_at timestamptz,
	confirm_sent_at timestamptz,
	unsubscribed_at timestamptz,
	banner_closed_at timestamptz,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now(),
	-- Nobody can be subscribed without a stored date and source.
	constraint newsletter_subscribers_consent_check check (
		status not in ('pending', 'subscribed')
		or (consent_source is not null and consented_at is not null)
	)
);

-- Facts worked out once per posting, overnight, because reading every
-- description again for each email would be too slow.
create table public.newsletter_jobs (
	job_id bigint primary key references public.jobs (id) on delete cascade,
	listed_at timestamptz not null,
	facts jsonb not null,
	prepared_at timestamptz not null default now()
);
create index newsletter_jobs_listed_at_idx on public.newsletter_jobs (listed_at);

create table public.newsletter_issues (
	id uuid primary key default gen_random_uuid(),
	campaign text not null check (campaign in ('monday', 'friday')),
	send_date date not null,
	mode text not null check (mode in ('test', 'live')),
	status text not null default 'building' check (
		status in ('building', 'ready', 'sending', 'sent', 'skipped', 'stopped', 'failed')
	),
	ready_count integer not null default 0,
	sent_count integer not null default 0,
	skipped_count integer not null default 0,
	failed_count integer not null default 0,
	unknown_count integer not null default 0,
	skip_reason text,
	error text,
	preview_sent_at timestamptz,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now(),
	constraint newsletter_issues_once_per_day unique (campaign, send_date, mode)
);

create table public.newsletter_deliveries (
	id uuid primary key default gen_random_uuid(),
	issue_id uuid not null references public.newsletter_issues (id) on delete cascade,
	user_id uuid references auth.users (id) on delete cascade,
	recipient text not null check (recipient = lower(recipient)),
	first_name text,
	-- What chose the content: activity, target-role, summary or general.
	source text,
	content jsonb,
	job_ids bigint[] not null default '{}',
	skill text,
	status text not null check (
		status in ('ready', 'sending', 'sent', 'skipped', 'failed', 'unknown')
	),
	skip_reason text,
	error text,
	mailgun_id text,
	claimed_at timestamptz,
	sent_at timestamptz,
	created_at timestamptz not null default now(),
	-- One person never gets the same issue twice, even if a job runs again.
	constraint newsletter_deliveries_once_per_user unique (issue_id, user_id),
	constraint newsletter_deliveries_once_per_address unique (issue_id, recipient)
);
create index newsletter_deliveries_user_id_idx
	on public.newsletter_deliveries (user_id, created_at desc);
create index newsletter_deliveries_status_idx
	on public.newsletter_deliveries (issue_id, status);

create table public.newsletter_feedback (
	delivery_id uuid primary key
		references public.newsletter_deliveries (id) on delete cascade,
	answer text not null check (answer in ('yes', 'no')),
	created_at timestamptz not null default now()
);

alter table public.newsletter_subscribers enable row level security;
alter table public.newsletter_jobs enable row level security;
alter table public.newsletter_issues enable row level security;
alter table public.newsletter_deliveries enable row level security;
alter table public.newsletter_feedback enable row level security;

create policy newsletter_subscribers_select_own
	on public.newsletter_subscribers for select to authenticated
	using ((select auth.uid()) = user_id);

revoke all on
	public.newsletter_subscribers,
	public.newsletter_jobs,
	public.newsletter_issues,
	public.newsletter_deliveries,
	public.newsletter_feedback
	from public, anon, authenticated;
grant select on public.newsletter_subscribers to authenticated;
grant all on
	public.newsletter_subscribers,
	public.newsletter_jobs,
	public.newsletter_issues,
	public.newsletter_deliveries,
	public.newsletter_feedback
	to service_role;

-- Consent ---------------------------------------------------------------------

-- Records a yes and returns the new status. A ticked box at sign-up never
-- brings back someone who left, and nobody can turn a bounced or spam-reported
-- address back on.
create function public.newsletter_subscribe(
	p_user_id uuid,
	p_source text,
	p_is_verified boolean
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
	v_status text;
begin
	insert into public.newsletter_subscribers (user_id)
	values (p_user_id)
	on conflict (user_id) do nothing;

	update public.newsletter_subscribers s
	set status = case when p_is_verified then 'subscribed' else 'pending' end,
		consent_source = p_source,
		consented_at = now(),
		confirmed_at = case when p_is_verified then now() end,
		unsubscribed_at = null,
		updated_at = now()
	where s.user_id = p_user_id
		and s.status in ('none', 'pending', 'unsubscribed')
		and (p_source <> 'signup' or s.status = 'none');

	select s.status into v_status
	from public.newsletter_subscribers s
	where s.user_id = p_user_id;
	return v_status;
end;
$$;

-- True when this call may send the confirmation email. Claimed before sending,
-- so clicking twice does not send two.
create function public.newsletter_claim_confirmation(p_user_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
	with claimed as (
		update public.newsletter_subscribers s
		set confirm_sent_at = now()
		where s.user_id = p_user_id
			and s.status = 'pending'
			and (s.confirm_sent_at is null
				or s.confirm_sent_at < now() - interval '10 minutes')
		returning 1
	)
	select exists (select 1 from claimed)
$$;

-- Turns a pending yes into a subscription, if the address is still theirs.
create function public.newsletter_confirm(p_user_id uuid, p_email text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
	update public.newsletter_subscribers s
	set status = 'subscribed', confirmed_at = now(), updated_at = now()
	from auth.users u
	where s.user_id = p_user_id
		and u.id = s.user_id
		and lower(u.email) = lower(p_email)
		and s.status = 'pending';

	return exists (
		select 1
		from public.newsletter_subscribers s
		join auth.users u on u.id = s.user_id
		where s.user_id = p_user_id
			and lower(u.email) = lower(p_email)
			and s.status = 'subscribed'
	);
end;
$$;

-- Stops emails for an address that bounced, complained or unsubscribed.
create function public.newsletter_suppress(p_email text, p_status text)
returns void
language sql
security definer
set search_path = public
as $$
	insert into public.newsletter_subscribers (user_id, status, unsubscribed_at)
	select u.id, p_status, now()
	from auth.users u
	where lower(u.email) = lower(p_email)
	on conflict (user_id) do update
	set status = excluded.status,
		unsubscribed_at = excluded.unsubscribed_at,
		updated_at = now()
	-- A later "unsubscribed" must not make a bad address usable again.
	where newsletter_subscribers.status not in ('bounced', 'complained')
$$;

-- Preparing and building ------------------------------------------------------

create function public.newsletter_unprepared_jobs(
	p_since timestamptz,
	p_until timestamptz,
	p_limit integer
)
returns table (
	id bigint,
	title text,
	location text,
	company_name text,
	company_slug text,
	description_html text,
	listed_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
	select
		j.id,
		j.title,
		j.location,
		c.name,
		c.slug,
		left(j.description_html, 30000),
		coalesce(j.posted_at, j.first_seen_at)
	from public.jobs j
	left join public.companies c on c.id = j.company_id
	where j.is_active
		and coalesce(j.posted_at, j.first_seen_at) >= p_since
		and coalesce(j.posted_at, j.first_seen_at) < p_until
		and public.blog_location_is_canada(j.location)
		and not exists (
			select 1 from public.newsletter_jobs n where n.job_id = j.id
		)
	order by coalesce(j.posted_at, j.first_seen_at) desc
	limit p_limit
$$;

-- One value instead of rows, because the API returns at most 1,000 rows.
create function public.newsletter_job_pool(p_since timestamptz, p_until timestamptz)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
	select coalesce(
		jsonb_agg(n.facts || jsonb_build_object('isOpen', j.is_active)),
		'[]'::jsonb
	)
	from (
		-- The same posting can be listed twice under one link.
		select distinct on (lower(jobs.apply_url)) jobs.id, jobs.is_active
		from public.jobs
		join public.newsletter_jobs on newsletter_jobs.job_id = jobs.id
		where newsletter_jobs.listed_at >= p_since
			and newsletter_jobs.listed_at < p_until
		order by lower(jobs.apply_url), jobs.is_active desc, jobs.id desc
	) j
	join public.newsletter_jobs n on n.job_id = j.id
$$;

-- The next people who still need content for this issue. A test issue has one
-- reader at most: the account that uses the test address.
create function public.newsletter_audience(
	p_issue_id uuid,
	p_test_email text,
	p_interest_days integer,
	p_repeat_days integer,
	p_limit integer
)
returns table (
	user_id uuid,
	email text,
	first_name text,
	target_role text,
	summary text,
	city text,
	skills text[],
	signals jsonb,
	recent_job_ids bigint[],
	previous_skill text
)
language sql
stable
security definer
set search_path = public
as $$
	select
		a.id,
		lower(a.email),
		coalesce(nullif(trim(u.first_name), ''), split_part(trim(u.full_name), ' ', 1)),
		u.target_role,
		u.summary,
		u.city,
		array(
			select distinct k.name from public.user_skills k
			where k.user_id = a.id
			limit 200
		),
		(
			select coalesce(jsonb_agg(jsonb_build_object(
				'title', s.title,
				'searchLocation', s.search_location
			)), '[]'::jsonb)
			from (
				(
					select coalesce(i.search_title, i.job_title) as title, i.search_location
					from public.user_job_interests i
					where i.user_id = a.id
						and i.created_at >= now() - make_interval(days => p_interest_days)
					order by i.created_at desc
					limit 100
				)
				union all
				(
					select p.job_title, null
					from public.applications p
					where p.user_id = a.id
						and p.job_title is not null
						and p.created_at >= now() - make_interval(days => p_interest_days)
					order by p.created_at desc
					limit 50
				)
			) s
		),
		array(
			select distinct unnest(d.job_ids)
			from public.newsletter_deliveries d
			where d.user_id = a.id
				and d.status in ('sending', 'sent', 'unknown')
				and d.created_at >= now() - make_interval(days => p_repeat_days)
		),
		(
			select d.skill
			from public.newsletter_deliveries d
			join public.newsletter_issues past on past.id = d.issue_id
			where d.user_id = a.id
				and past.campaign = 'friday'
				and d.status in ('sent', 'unknown')
			order by past.send_date desc
			limit 1
		)
	from public.newsletter_issues issue
	join auth.users a on a.email is not null
	left join public.users u on u.id = a.id
	left join public.newsletter_subscribers s on s.user_id = a.id
	where issue.id = p_issue_id
		and case issue.mode
			when 'live' then s.status = 'subscribed'
			else lower(a.email) = lower(p_test_email)
		end
		and not exists (
			select 1 from public.newsletter_deliveries d
			where d.issue_id = issue.id
				and (d.user_id = a.id or d.recipient = lower(a.email))
		)
	order by a.id
	limit p_limit
$$;

-- Sending ---------------------------------------------------------------------

-- Hands out emails one time only. Consent is checked again here, seconds before
-- sending, and a stopped issue hands out nothing.
create function public.newsletter_claim_deliveries(p_issue_id uuid, p_limit integer)
returns table (
	id uuid,
	user_id uuid,
	recipient text,
	first_name text,
	content jsonb,
	job_ids bigint[]
)
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
begin
	update public.newsletter_deliveries d
	set status = 'skipped', skip_reason = 'no_consent'
	from public.newsletter_issues issue
	where issue.id = p_issue_id
		and issue.mode = 'live'
		and d.issue_id = issue.id
		and d.status = 'ready'
		and not exists (
			select 1
			from public.newsletter_subscribers s
			join auth.users a on a.id = s.user_id
			where s.user_id = d.user_id
				and s.status = 'subscribed'
				and lower(a.email) = d.recipient
		);

	return query
	with picked as materialized (
		select d.id
		from public.newsletter_deliveries d
		join public.newsletter_issues issue on issue.id = d.issue_id
		where d.issue_id = p_issue_id
			and d.status = 'ready'
			and issue.status = 'sending'
		order by d.created_at, d.id
		limit p_limit
		for update of d skip locked
	)
	update public.newsletter_deliveries d
	set status = 'sending', claimed_at = now()
	from picked
	where d.id = picked.id
	returning d.id, d.user_id, d.recipient, d.first_name, d.content, d.job_ids;
end;
$$;

-- Updates the totals and closes the issue once nothing is left to send.
create function public.newsletter_update_totals(p_issue_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
	v_status text;
begin
	-- The function stopped halfway. It may have been sent, so never send again.
	update public.newsletter_deliveries d
	set status = 'unknown', error = 'Sending was interrupted'
	where d.issue_id = p_issue_id
		and d.status = 'sending'
		and d.claimed_at < now() - interval '10 minutes';

	update public.newsletter_issues issue
	set ready_count = t.ready,
		sent_count = t.sent,
		skipped_count = t.skipped,
		failed_count = t.failed,
		unknown_count = t.unclear,
		status = case
			when issue.status = 'sending' and t.ready = 0 and t.sending = 0 then 'sent'
			else issue.status
		end,
		updated_at = now()
	from (
		select
			count(*) filter (where d.status = 'ready') as ready,
			count(*) filter (where d.status = 'sending') as sending,
			count(*) filter (where d.status = 'sent') as sent,
			count(*) filter (where d.status = 'skipped') as skipped,
			count(*) filter (where d.status = 'failed') as failed,
			count(*) filter (where d.status = 'unknown') as unclear
		from public.newsletter_deliveries d
		where d.issue_id = p_issue_id
	) t
	where issue.id = p_issue_id
	returning issue.status into v_status;
	return v_status;
end;
$$;

-- Returns the status after the request, so the page can say what happened.
create function public.newsletter_stop_issue(p_issue_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
	v_status text;
begin
	update public.newsletter_issues issue
	set status = 'stopped', skip_reason = 'stopped', updated_at = now()
	where issue.id = p_issue_id
		and issue.status in ('building', 'ready', 'sending');

	select issue.status into v_status
	from public.newsletter_issues issue
	where issue.id = p_issue_id;

	if v_status = 'stopped' then
		update public.newsletter_deliveries d
		set status = 'skipped', skip_reason = 'stopped'
		where d.issue_id = p_issue_id and d.status = 'ready';
		perform public.newsletter_update_totals(p_issue_id);
	end if;
	return v_status;
end;
$$;

do $$
declare
	v_function regprocedure;
begin
	for v_function in
		select p.oid::regprocedure
		from pg_proc p
		where p.pronamespace = 'public'::regnamespace
			and p.proname in (
				'newsletter_subscribe',
				'newsletter_claim_confirmation',
				'newsletter_confirm',
				'newsletter_suppress',
				'newsletter_unprepared_jobs',
				'newsletter_job_pool',
				'newsletter_audience',
				'newsletter_claim_deliveries',
				'newsletter_update_totals',
				'newsletter_stop_issue'
			)
	loop
		execute format(
			'revoke execute on function %s from public, anon, authenticated', v_function
		);
		execute format('grant execute on function %s to service_role', v_function);
	end loop;
end;
$$;

-- Schedule --------------------------------------------------------------------

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Every 5 minutes on Monday and Friday, 2:00 a.m. to noon in Vancouver. The
-- function checks the local time itself. Nothing is called until the secret
-- `newsletter_cron_secret` has been added to Vault.
select cron.schedule(
	'newsletter-run',
	'*/5 9-18 * * 1,5',
	$$
		select net.http_post(
			url := 'https://hlptevoushowyonkfrqv.supabase.co/functions/v1/newsletter-run',
			headers := jsonb_build_object(
				'Content-Type', 'application/json',
				'x-newsletter-secret', s.decrypted_secret
			),
			body := '{}'::jsonb,
			timeout_milliseconds := 5000
		)
		from vault.decrypted_secrets s
		where s.name = 'newsletter_cron_secret'
	$$
);

notify pgrst, 'reload schema';
