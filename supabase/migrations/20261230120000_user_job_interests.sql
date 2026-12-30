-- What a signed-in user searches for, opens and applies to on the job board.
-- Used to pick jobs that fit them. Rows are deleted after 90 days, or when the
-- user clears their history. `job_id` has no foreign key because postings are
-- deleted after 30 days, so the job's title and location are copied here.
create table if not exists public.user_job_interests (
	id bigint generated always as identity primary key,
	user_id uuid not null references auth.users (id) on delete cascade,
	kind text not null check (kind in ('search', 'open', 'apply')),
	search_title text,
	search_location text,
	job_id bigint,
	job_title text,
	job_location text,
	created_on date not null default (now() at time zone 'utc')::date,
	created_at timestamptz not null default now(),
	constraint user_job_interests_has_subject check (
		case
			when kind = 'search' then
				job_id is null
				and coalesce(search_title, search_location) is not null
			else job_id is not null and job_title is not null
		end
	)
);

-- The same search or click counts once a day.
create unique index if not exists user_job_interests_once_a_day_idx
	on public.user_job_interests (
		user_id,
		created_on,
		kind,
		coalesce(job_id, 0),
		lower(coalesce(search_title, '')),
		lower(coalesce(search_location, ''))
	);

create index if not exists user_job_interests_created_on_idx
	on public.user_job_interests (created_on);

alter table public.user_job_interests enable row level security;

revoke all on table public.user_job_interests from anon, authenticated;
grant select, delete on table public.user_job_interests to authenticated;

drop policy if exists "Users can view own job interests"
	on public.user_job_interests;
create policy "Users can view own job interests"
	on public.user_job_interests
	for select
	to authenticated
	using ((select auth.uid()) = user_id);

drop policy if exists "Users can clear own job interests"
	on public.user_job_interests;
create policy "Users can clear own job interests"
	on public.user_job_interests
	for delete
	to authenticated
	using ((select auth.uid()) = user_id);

-- The only way to add rows. The user comes from the session and the job details
-- from the jobs table, so neither can be made up by the caller.
create or replace function public.record_job_interest(
	p_kind text,
	p_job_id bigint default null,
	p_title text default null,
	p_location text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
	c_max_rows_per_day constant integer := 200;
	c_max_length constant integer := 80;
	c_min_length constant integer := 2;
	v_user_id uuid := auth.uid();
	v_title text := left(trim(regexp_replace(p_title, '\s+', ' ', 'g')), c_max_length);
	v_location text := left(trim(regexp_replace(p_location, '\s+', ' ', 'g')), c_max_length);
	v_today date := (now() at time zone 'utc')::date;
begin
	if v_user_id is null then
		raise exception 'sign in required';
	end if;

	if (
		select count(*)
		from public.user_job_interests i
		where i.user_id = v_user_id and i.created_on = v_today
	) >= c_max_rows_per_day then
		return;
	end if;

	if p_kind = 'search' then
		if length(v_title) < c_min_length then v_title := null; end if;
		if length(v_location) < c_min_length then v_location := null; end if;
		if coalesce(v_title, v_location) is null then return; end if;

		insert into public.user_job_interests
			(user_id, kind, search_title, search_location)
		values (v_user_id, p_kind, v_title, v_location)
		on conflict do nothing;
	elsif p_kind in ('open', 'apply') then
		insert into public.user_job_interests
			(user_id, kind, job_id, job_title, job_location)
		select v_user_id, p_kind, j.id, j.title, j.location
		from public.jobs j
		where j.id = p_job_id
		on conflict do nothing;
	else
		raise exception 'unknown kind';
	end if;
end;
$$;

revoke execute on function public.record_job_interest(text, bigint, text, text)
	from public, anon;
grant execute on function public.record_job_interest(text, bigint, text, text)
	to authenticated;

create extension if not exists pg_cron;

-- Named jobs are replaced, so running this again does not add a second one.
select cron.schedule(
	'delete-old-job-interests',
	'20 9 * * *',
	$$
		delete from public.user_job_interests
		where created_on < (now() at time zone 'utc')::date - 90
	$$
);
