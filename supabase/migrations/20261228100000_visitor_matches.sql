-- Resume match scores run by visitors before they have an account.
-- Rows are written by the `save-visitor-match` edge function and handed to a
-- user by `claim-visitor-match`. Ownership is proven by a random token that
-- only the visitor's browser holds; anon_id is shared across an IP address, so
-- it is stored for reporting and never used to claim.

create table if not exists public.visitor_matches (
	id uuid primary key default gen_random_uuid(),
	claim_token_hash text not null,
	ip_hash text not null,
	visitor_id bigint references public.visitors (id) on delete set null,
	user_id uuid references public.users (id) on delete cascade,
	application_id uuid references public.applications (id) on delete set null,
	resume_text text not null,
	resume_file_name text,
	resume_file_path text,
	job_title text,
	job_description text not null,
	score smallint not null check (score between 0 and 100),
	report jsonb not null,
	created_at timestamptz not null default now(),
	claimed_at timestamptz
);

create index if not exists visitor_matches_unclaimed_token_idx
	on public.visitor_matches (claim_token_hash)
	where user_id is null;

create index if not exists visitor_matches_ip_created_idx
	on public.visitor_matches (ip_hash, created_at desc);

create index if not exists visitor_matches_user_created_idx
	on public.visitor_matches (user_id, created_at desc);

alter table public.visitor_matches enable row level security;

revoke all on table public.visitor_matches from anon, authenticated;
grant select (
	id, user_id, application_id, job_title, score, report, created_at
) on table public.visitor_matches to authenticated;
grant all on table public.visitor_matches to service_role;

drop policy if exists visitor_matches_select_own on public.visitor_matches;
create policy visitor_matches_select_own
	on public.visitor_matches
	for select
	to authenticated
	using (auth.uid() = user_id);

-- Private: visitor resumes are only reachable with the service role.
insert into storage.buckets (
	id, name, public, file_size_limit, allowed_mime_types
)
values (
	'visitor-resumes',
	'visitor-resumes',
	false,
	5242880,
	array[
		'application/pdf',
		'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
	]
)
on conflict (id) do nothing;

-- Hands every unclaimed match for a token to a user in one transaction:
-- each distinct job becomes a saved application, and the newest resume becomes
-- the user's resume unless they already have one. The application does not keep
-- the visitor id, because deleting a visitor also deletes their applications.
create or replace function public.claim_visitor_matches(
	p_claim_token_hash text,
	p_user_id uuid,
	p_resume_file_url text default null
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
	v_match public.visitor_matches%rowtype;
	v_latest public.visitor_matches%rowtype;
	v_application_id uuid;
	v_claimed_count integer := 0;
begin
	for v_match in
		select *
		from public.visitor_matches
		where claim_token_hash = p_claim_token_hash
			and user_id is null
		order by created_at
		for update
	loop
		select id into v_application_id
		from public.applications
		where user_id = p_user_id
			and job_description = v_match.job_description
		limit 1;

		if v_application_id is null then
			insert into public.applications (
				user_id, job_title, job_description, status
			)
			values (
				p_user_id,
				v_match.job_title,
				v_match.job_description,
				'Generated'
			)
			returning id into v_application_id;
		end if;

		update public.visitor_matches
		set user_id = p_user_id,
			application_id = v_application_id,
			claimed_at = now()
		where id = v_match.id;

		v_latest := v_match;
		v_claimed_count := v_claimed_count + 1;
	end loop;

	if v_claimed_count > 0 and not exists (
		select 1 from public.resumes where user_id = p_user_id
	) then
		insert into public.resumes (
			user_id, title, original_file_url, parsed_text
		)
		values (
			p_user_id,
			coalesce(
				regexp_replace(v_latest.resume_file_name, '\.[^.]+$', ''),
				'Resume'
			),
			p_resume_file_url,
			v_latest.resume_text
		);
	end if;

	return v_claimed_count;
end;
$$;

revoke all on function public.claim_visitor_matches(text, uuid, text)
	from public, anon, authenticated;
grant execute on function public.claim_visitor_matches(text, uuid, text)
	to service_role;
