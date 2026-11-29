-- Read-only RPCs for the live hiring pages under /blog/hiring.
-- Anonymous visitors cannot read public.jobs directly (RLS), so these
-- security definer functions expose listing fields only, deduped by apply URL.
-- Callers pass plain keywords, never regexes: patterns are built server-side
-- from escaped literals so a public caller cannot submit an expensive regex.

create index if not exists jobs_active_listed_at_idx
	on public.jobs ((coalesce(posted_at, first_seen_at)) desc)
	where is_active;

create index if not exists jobs_inactive_closed_at_idx
	on public.jobs (closed_at desc)
	where not is_active;

-- Segments: 'all' | 'entry_level' | 'internship' | 'remote'
create or replace function public.blog_job_in_segment(
	p_title text,
	p_location text,
	p_segment text
)
returns boolean
language sql
immutable
as $$
	select case p_segment
		when 'all' then true
		when 'entry_level' then
			p_title ~* '\m(intern|internship|junior|jr|entry[- ]level|new[- ]grads?|graduate|early[- ]career|associate|apprentice|trainee|co-?op)\M'
			and p_title !~* '\m(senior|sr|lead|principal|staff|manager|director|head|vp|chief)\M'
		when 'internship' then
			p_title ~* '\m(intern|internship|co-?op)\M'
		when 'remote' then
			coalesce(p_location, '') ~* '\mremote\M' or p_title ~* '\mremote\M'
		else false
	end
$$;

-- 'React|React.js' -> '(^|[^[:alnum:]])(React|React\.js)($|[^[:alnum:]])'
create or replace function public.blog_keyword_pattern(p_keyword text)
returns text
language sql
immutable
as $$
	select '(^|[^[:alnum:]])('
		|| string_agg(
			regexp_replace(trim(part), '([^[:alnum:][:space:]])', '\\\1', 'g'),
			'|'
		)
		|| ')($|[^[:alnum:]])'
	from unnest(string_to_array(left(p_keyword, 80), '|')) as part
	where trim(part) <> ''
$$;

-- Internal: open postings by listing time, or closed postings by closed_at.
create or replace function public.blog_jobs_in_window(
	p_segment text,
	p_status text,
	p_since timestamptz,
	p_until timestamptz
)
returns table (
	id bigint,
	title text,
	location text,
	company_name text,
	company_slug text,
	apply_url text,
	description_html text,
	listed_at timestamptz,
	closed_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
	select distinct on (lower(w.apply_url)) w.*
	from (
		select
			j.id::bigint,
			j.title::text,
			j.location::text,
			nullif(trim(c.name), '')::text,
			nullif(trim(c.slug), '')::text,
			j.apply_url::text,
			j.description_html::text,
			coalesce(j.posted_at, j.first_seen_at),
			j.closed_at
		from public.jobs j
		left join public.companies c on c.id = j.company_id
		where p_status = 'open'
			and j.is_active
			and coalesce(j.posted_at, j.first_seen_at) >= p_since
			and coalesce(j.posted_at, j.first_seen_at) < p_until
			and public.blog_job_in_segment(j.title, j.location, p_segment)
		union all
		select
			j.id::bigint,
			j.title::text,
			j.location::text,
			nullif(trim(c.name), '')::text,
			nullif(trim(c.slug), '')::text,
			j.apply_url::text,
			j.description_html::text,
			coalesce(j.posted_at, j.first_seen_at),
			j.closed_at
		from public.jobs j
		left join public.companies c on c.id = j.company_id
		where p_status = 'closed'
			and not j.is_active
			and j.closed_at >= p_since
			and j.closed_at < p_until
			and public.blog_job_in_segment(j.title, j.location, p_segment)
	) as w (
		id,
		title,
		location,
		company_name,
		company_slug,
		apply_url,
		description_html,
		listed_at,
		closed_at
	)
	order by lower(w.apply_url), w.listed_at desc
$$;

revoke execute on function public.blog_jobs_in_window(text, text, timestamptz, timestamptz)
	from public, anon, authenticated;

create or replace function public.blog_list_jobs(
	p_segment text,
	p_since timestamptz,
	p_until timestamptz default now(),
	p_status text default 'open',
	p_order text default 'newest',
	p_city text default null,
	p_company_slugs text[] default null,
	p_keyword text default null,
	p_limit integer default 10
)
returns table (
	id bigint,
	title text,
	location text,
	company_name text,
	company_slug text,
	apply_url text,
	description_html text,
	listed_at timestamptz,
	closed_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
	select
		w.id,
		w.title,
		w.location,
		w.company_name,
		w.company_slug,
		w.apply_url,
		left(w.description_html, 8000),
		w.listed_at,
		w.closed_at
	from public.blog_jobs_in_window(p_segment, p_status, p_since, p_until) w
	where (p_city is null or w.location ilike '%' || p_city || '%')
		and (
			p_company_slugs is null
			or lower(w.company_slug) in (
				select lower(slug) from unnest(p_company_slugs[1:60]) as slug
			)
		)
		and (
			p_keyword is null
			or (w.title || ' ' || coalesce(w.description_html, ''))
				~* public.blog_keyword_pattern(p_keyword)
		)
	order by
		case when p_order = 'oldest' then w.listed_at end asc,
		w.listed_at desc
	limit least(greatest(coalesce(p_limit, 10), 1), 25)
$$;

create or replace function public.blog_top_companies(
	p_segment text,
	p_since timestamptz,
	p_until timestamptz default now(),
	p_limit integer default 10
)
returns table (
	company_name text,
	company_slug text,
	posting_count bigint,
	sample_titles text[]
)
language sql
stable
security definer
set search_path = public
as $$
	select
		max(w.company_name),
		max(w.company_slug),
		count(*),
		(array_agg(distinct w.title))[1:3]
	from public.blog_jobs_in_window(p_segment, 'open', p_since, p_until) w
	where coalesce(w.company_slug, w.company_name) is not null
	group by lower(coalesce(w.company_slug, w.company_name))
	order by count(*) desc, max(w.company_name) nulls last
	limit least(greatest(coalesce(p_limit, 10), 1), 25)
$$;

-- Counts how many of the newest postings in the window mention each keyword.
-- p_field: 'title' (sample up to 5000) | 'description' (sample up to 1000).
create or replace function public.blog_keyword_counts(
	p_field text,
	p_segment text,
	p_since timestamptz,
	p_until timestamptz,
	p_keywords text[]
)
returns table (
	keyword text,
	posting_count bigint,
	sample_size bigint
)
language sql
stable
security definer
set search_path = public
as $$
	with sample as materialized (
		select
			case
				when p_field = 'description'
					then w.title || ' ' || coalesce(w.description_html, '')
				else w.title
			end as haystack
		from public.blog_jobs_in_window(p_segment, 'open', p_since, p_until) w
		order by w.listed_at desc
		limit case when p_field = 'description' then 1000 else 5000 end
	),
	keywords as (
		select distinct trim(k) as keyword
		from unnest(p_keywords[1:40]) as k
		where trim(k) <> '' and length(k) <= 80
	)
	select
		k.keyword,
		(
			select count(*)
			from sample s
			where s.haystack ~* public.blog_keyword_pattern(k.keyword)
		),
		(select count(*) from sample)
	from keywords k
	order by 2 desc, 1
$$;

create or replace function public.blog_top_locations(
	p_segment text,
	p_since timestamptz,
	p_until timestamptz default now(),
	p_limit integer default 10
)
returns table (
	location text,
	posting_count bigint
)
language sql
stable
security definer
set search_path = public
as $$
	select
		initcap(trim(split_part(w.location, ',', 1))),
		count(*)
	from public.blog_jobs_in_window(p_segment, 'open', p_since, p_until) w
	where nullif(trim(split_part(w.location, ',', 1)), '') is not null
		and w.location !~* '\mremote\M'
	group by 1
	order by 2 desc, 1
	limit least(greatest(coalesce(p_limit, 10), 1), 25)
$$;

create or replace function public.blog_posting_count(
	p_segment text,
	p_since timestamptz,
	p_until timestamptz default now()
)
returns bigint
language sql
stable
security definer
set search_path = public
as $$
	select count(*)
	from public.blog_jobs_in_window(p_segment, 'open', p_since, p_until)
$$;

grant execute on function public.blog_list_jobs(text, timestamptz, timestamptz, text, text, text, text[], text, integer)
	to anon, authenticated;
grant execute on function public.blog_top_companies(text, timestamptz, timestamptz, integer)
	to anon, authenticated;
grant execute on function public.blog_keyword_counts(text, text, timestamptz, timestamptz, text[])
	to anon, authenticated;
grant execute on function public.blog_top_locations(text, timestamptz, timestamptz, integer)
	to anon, authenticated;
grant execute on function public.blog_posting_count(text, timestamptz, timestamptz)
	to anon, authenticated;
