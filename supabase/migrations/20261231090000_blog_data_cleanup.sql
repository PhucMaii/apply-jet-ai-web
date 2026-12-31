-- Cleaner blog numbers:
--   * "associate" alone no longer makes a job entry-level ("Associate Counsel").
--   * "Montreal" and "Montréal" are one city, and countries, provinces and
--     states are never counted as cities.
--   * Puts back blog_segment_counts and the faster blog_keyword_counts, which
--     are recorded as applied but missing from the live database.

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
			p_title ~* '\m(intern|internship|junior|jr|entry[- ]level|new[- ]grads?|graduate|early[- ]career|apprentice|trainee|co-?op)\M'
			and p_title !~* '\m(senior|sr|lead|principal|staff|manager|director|head|vp|president|chief|intermediate|supervisor)\M'
		when 'internship' then
			p_title ~* '\m(intern|internship|co-?op)\M'
		when 'remote' then
			coalesce(p_location, '') ~* '\mremote\M' or p_title ~* '\mremote\M'
		else false
	end
$$;

-- The city a posting names first, or null when it names no city.
create or replace function public.blog_city_name(p_location text)
returns text
language sql
immutable
set search_path = public
as $$
	with first_part as (
		select trim(regexp_replace(
			regexp_replace(
				split_part(p_location, ',', 1),
				'^\s*(canada|can|ca)\s*[-–:]\s*', '', 'i'
			),
			'\s*(\(.*|\m(office|headquarters|hq)\s*)$', '', 'i'
		)) as name
	),
	folded as (
		select name, translate(lower(name), 'àâäçéèêëîïôöùûü', 'aaaceeeeiioouuu') as key
		from first_part
	)
	select case
		when p_location ~* '^\s*qu[eé]bec( city|,\s*(qc|qu[eé]bec)\M)' then 'Quebec City'
		when key = 'montreal' then 'Montreal'
		when key = '' or key in (
			'canada', 'can', 'ca', 'us', 'usa', 'u.s.', 'united states',
			'united states of america', 'north america', 'americas', 'worldwide',
			'global', 'anywhere', 'hybrid', 'virtual', 'on-site', 'onsite',
			'ontario', 'quebec', 'british columbia', 'alberta', 'manitoba',
			'saskatchewan', 'nova scotia', 'new brunswick', 'newfoundland',
			'newfoundland and labrador', 'prince edward island', 'yukon', 'nunavut',
			'northwest territories', 'on', 'qc', 'bc', 'ab', 'mb', 'sk', 'ns', 'nb',
			'nl', 'pe', 'pei', 'eastern canada', 'western canada', 'california',
			'texas', 'florida', 'illinois', 'massachusetts', 'colorado', 'virginia',
			'north carolina', 'pennsylvania', 'ohio', 'michigan', 'new jersey',
			'georgia', 'oregon', 'arizona', 'utah', 'minnesota', 'tennessee'
		) then null
		when name = lower(name) then initcap(name)
		else name
	end
	from folded
$$;

create or replace function public.blog_top_locations(
	p_segment text,
	p_since timestamptz,
	p_until timestamptz default now(),
	p_region text default 'any',
	p_limit integer default 10
)
returns table (location text, posting_count bigint)
language sql
stable
security definer
set search_path = public
as $$
	select c.city, count(*)
	from public.blog_jobs_in_window(p_segment, 'open', p_since, p_until, p_region) w
	cross join lateral (select public.blog_city_name(w.location) as city) c
	where c.city is not null
		and w.location !~* '\mremote\M'
	group by c.city
	order by 2 desc, 1
	limit least(greatest(coalesce(p_limit, 10), 1), 25)
$$;

create or replace function public.blog_keyword_counts(
	p_field text,
	p_segment text,
	p_since timestamptz,
	p_until timestamptz,
	p_keywords text[],
	p_region text default 'any'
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
	with keywords as (
		select distinct trim(k) as keyword
		from unnest(p_keywords[1:40]) as k
		where trim(k) <> '' and length(k) <= 400
	),
	aliases as (
		select distinct k.keyword, lower(trim(a)) as alias
		from keywords k
		cross join lateral unnest(string_to_array(k.keyword, '|')) as a
		where trim(a) <> ''
	),
	-- Lookahead keeps the trailing boundary unconsumed so adjacent
	-- keywords ("SQL, Python") both match.
	combined as (
		select '(^|[^[:alnum:]])('
			|| string_agg(
				regexp_replace(alias, '([^[:alnum:][:space:]])', '\\\1', 'g'),
				'|' order by length(alias) desc
			)
			|| ')(?=$|[^[:alnum:]])' as pattern
		from aliases
	),
	sample as materialized (
		select
			row_number() over () as row_id,
			case
				when p_field = 'description' then
					w.title || ' ' || regexp_replace(
						left(coalesce(w.description_html, ''), 12000),
						'<[^>]*>|&nbsp;',
						' ',
						'g'
					)
				else w.title
			end as haystack
		from public.blog_jobs_in_window(p_segment, 'open', p_since, p_until, p_region) w
		order by w.listed_at desc
		limit case when p_field = 'description' then 1000 else 5000 end
	),
	hits as (
		select distinct s.row_id, a.keyword
		from sample s
		cross join combined c
		cross join lateral regexp_matches(s.haystack, c.pattern, 'gi') as m (groups)
		join aliases a on a.alias = lower(m.groups[2])
	)
	select
		k.keyword,
		count(h.row_id),
		(select count(*) from sample)
	from keywords k
	left join hits h on h.keyword = k.keyword
	group by k.keyword
	order by 2 desc, 1
$$;

create or replace function public.blog_segment_counts(
	p_since timestamptz,
	p_until timestamptz default now(),
	p_region text default 'any'
)
returns table (
	all_count bigint,
	entry_level_count bigint,
	internship_count bigint,
	remote_count bigint
)
language sql
stable
security definer
set search_path = public
as $$
	select
		count(*),
		count(*) filter (
			where public.blog_job_in_segment(w.title, w.location, 'entry_level')
		),
		count(*) filter (
			where public.blog_job_in_segment(w.title, w.location, 'internship')
		),
		count(*) filter (
			where public.blog_job_in_segment(w.title, w.location, 'remote')
		)
	from public.blog_jobs_in_window('all', 'open', p_since, p_until, p_region) w
$$;

grant execute on function public.blog_keyword_counts(text, text, timestamptz, timestamptz, text[], text)
	to anon, authenticated;
grant execute on function public.blog_segment_counts(timestamptz, timestamptz, text)
	to anon, authenticated;

notify pgrst, 'reload schema';
