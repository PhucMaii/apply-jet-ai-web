-- One job by id, for shared and emailed links. Row level security hides jobs
-- from signed-out visitors and hides closed jobs from everyone, so those links
-- opened an empty panel. Closed jobs return without their description.
create or replace function public.get_job_listing(p_job_id bigint)
returns table (
	id bigint,
	title text,
	location text,
	department text,
	apply_url text,
	ats text,
	posted_at timestamptz,
	first_seen_at timestamptz,
	is_seed boolean,
	is_active boolean,
	company_id bigint,
	description_html text,
	company_name text,
	company_slug text,
	clicks bigint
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
		j.department,
		j.apply_url,
		j.ats,
		j.posted_at,
		j.first_seen_at,
		j.is_seed,
		j.is_active,
		j.company_id,
		case when j.is_active then j.description_html end,
		c.name,
		c.slug,
		j.clicks
	from public.jobs j
	left join public.companies c on c.id = j.company_id
	where j.id = p_job_id
$$;

revoke execute on function public.get_job_listing(bigint) from public;
grant execute on function public.get_job_listing(bigint)
	to anon, authenticated, service_role;

-- SmartRecruiters jobs were saved with the API address, which shows raw data
-- instead of the job page.
update public.jobs
set apply_url = regexp_replace(
	apply_url,
	'^https://api\.smartrecruiters\.com/v1/companies/([^/]+)/postings/([^/?]+).*$',
	'https://jobs.smartrecruiters.com/\1/\2'
)
where ats = 'smartrecruiters'
	and apply_url like 'https://api.smartrecruiters.com/v1/companies/%/postings/%';
