-- Blog hiring pages: North America focus (Canada first) and role pages.
--   * p_region on every blog_* function: 'any' | 'canada' | 'us' | 'north_america'
--   * blog_list_jobs: p_location (alias list, replaces p_city) and
--     p_title_keyword (role filter on the title only)
--   * Longer keyword lists (role families are wider than 80 characters)

drop function if exists public.blog_list_jobs(text, timestamptz, timestamptz, text, text, text, text[], text, integer);
drop function if exists public.blog_top_companies(text, timestamptz, timestamptz, integer);
drop function if exists public.blog_keyword_counts(text, text, timestamptz, timestamptz, text[]);
drop function if exists public.blog_top_locations(text, timestamptz, timestamptz, integer);
drop function if exists public.blog_posting_count(text, timestamptz, timestamptz);
drop function if exists public.blog_jobs_in_window(text, text, timestamptz, timestamptz);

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
	from unnest(string_to_array(left(p_keyword, 400), '|')) as part
	where trim(part) <> ''
$$;

-- Province/territory names, major cities, "Canada", or ", ON"-style codes.
create or replace function public.blog_location_is_canada(p_location text)
returns boolean
language sql
immutable
as $$
	select coalesce(
		p_location ~* '\m(canada|canadian|ontario|qu[eé]bec|british columbia|alberta|manitoba|saskatchewan|nova scotia|new brunswick|newfoundland|prince edward island|yukon|nunavut|northwest territories|toronto|vancouver|montr[eé]al|ottawa|calgary|edmonton|winnipeg|mississauga|brampton|markham|oakville|vaughan|richmond hill|kitchener|guelph|halifax|saskatoon|regina|gatineau|sherbrooke|burnaby|coquitlam|kelowna|kamloops|nanaimo|whistler|tofino|lethbridge|red deer|moncton|fredericton|charlottetown|st\. john''s|laval)\M'
		or p_location ~ ',\s*(ON|BC|AB|QC|MB|SK|NS|NB|NL|PE)\M'
		or p_location ~ '\mCAN\M',
		false
	)
$$;

-- "United States"/"US"/"USA", major metros, state names, or ", NY"-style codes.
create or replace function public.blog_location_is_us(p_location text)
returns boolean
language sql
immutable
as $$
	select coalesce(
		p_location ~* '\m(united states|new york|nyc|brooklyn|san francisco|bay area|silicon valley|seattle|austin|boston|chicago|los angeles|denver|boulder|atlanta|dallas|houston|miami|washington|philadelphia|san diego|san jose|portland|phoenix|nashville|pittsburgh|minneapolis|detroit|salt lake city|raleigh|charlotte|palo alto|mountain view|menlo park|sunnyvale|redwood city|santa clara|santa monica|irvine|oakland|berkeley|cupertino|san mateo|pasadena|burbank|culver city|long beach|sacramento|fresno|bellevue|redmond|kirkland|tacoma|spokane|boise|las vegas|scottsdale|tempe|tucson|albuquerque|el paso|san antonio|fort worth|plano|irving|oklahoma city|kansas city|omaha|st\. louis|indianapolis|columbus|cincinnati|cleveland|louisville|memphis|new orleans|tampa|orlando|jacksonville|baltimore|bethesda|reston|mclean|arlington|richmond|newark|jersey city|hoboken|stamford|princeton|ann arbor|madison|milwaukee|wilmington|honolulu|anchorage|california|texas|florida|illinois|massachusetts|colorado|virginia|west virginia|north carolina|south carolina|pennsylvania|ohio|michigan|new jersey|oregon|arizona|utah|minnesota|tennessee|maryland|wisconsin|indiana|missouri|connecticut|kentucky|louisiana|alabama|nevada|iowa|kansas|nebraska|oklahoma|arkansas|mississippi|new mexico|idaho|montana|wyoming|delaware|rhode island|vermont|new hampshire|maine|hawaii|alaska|north dakota|south dakota)\M'
		or p_location ~ '\m(US|USA)\M|\mU\.S\.'
		or p_location ~ ',\s*(AL|AK|AZ|AR|CA|CO|CT|FL|GA|HI|ID|IL|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY|DC)\M',
		false
	)
$$;

create or replace function public.blog_location_in_region(
	p_location text,
	p_region text
)
returns boolean
language sql
immutable
as $$
	select case coalesce(p_region, 'any')
		when 'any' then true
		when 'canada' then public.blog_location_is_canada(p_location)
		when 'us' then public.blog_location_is_us(p_location)
		when 'north_america' then
			public.blog_location_is_canada(p_location)
			or public.blog_location_is_us(p_location)
		else false
	end
$$;

-- Internal: open postings by listing time, or closed postings by closed_at.
create or replace function public.blog_jobs_in_window(
	p_segment text,
	p_status text,
	p_since timestamptz,
	p_until timestamptz,
	p_region text default 'any'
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
			and public.blog_location_in_region(j.location, p_region)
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
			and public.blog_location_in_region(j.location, p_region)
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

revoke execute on function public.blog_jobs_in_window(text, text, timestamptz, timestamptz, text)
	from public, anon, authenticated;

create or replace function public.blog_list_jobs(
	p_segment text,
	p_since timestamptz,
	p_until timestamptz default now(),
	p_status text default 'open',
	p_order text default 'newest',
	p_region text default 'any',
	p_location text default null,
	p_company_slugs text[] default null,
	p_title_keyword text default null,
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
	from public.blog_jobs_in_window(p_segment, p_status, p_since, p_until, p_region) w
	where (
			p_location is null
			or coalesce(w.location, '') ~* public.blog_keyword_pattern(p_location)
		)
		and (
			p_company_slugs is null
			or lower(w.company_slug) in (
				select lower(slug) from unnest(p_company_slugs[1:60]) as slug
			)
		)
		and (
			p_title_keyword is null
			or w.title ~* public.blog_keyword_pattern(p_title_keyword)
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
	p_region text default 'any',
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
	from public.blog_jobs_in_window(p_segment, 'open', p_since, p_until, p_region) w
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
	with sample as materialized (
		select
			case
				when p_field = 'description'
					then w.title || ' ' || coalesce(w.description_html, '')
				else w.title
			end as haystack
		from public.blog_jobs_in_window(p_segment, 'open', p_since, p_until, p_region) w
		order by w.listed_at desc
		limit case when p_field = 'description' then 1000 else 5000 end
	),
	keywords as (
		select distinct trim(k) as keyword
		from unnest(p_keywords[1:40]) as k
		where trim(k) <> '' and length(k) <= 400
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
	p_region text default 'any',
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
	from public.blog_jobs_in_window(p_segment, 'open', p_since, p_until, p_region) w
	where nullif(trim(split_part(w.location, ',', 1)), '') is not null
		and w.location !~* '\mremote\M'
	group by 1
	order by 2 desc, 1
	limit least(greatest(coalesce(p_limit, 10), 1), 25)
$$;

create or replace function public.blog_posting_count(
	p_segment text,
	p_since timestamptz,
	p_until timestamptz default now(),
	p_region text default 'any'
)
returns bigint
language sql
stable
security definer
set search_path = public
as $$
	select count(*)
	from public.blog_jobs_in_window(p_segment, 'open', p_since, p_until, p_region)
$$;

grant execute on function public.blog_list_jobs(text, timestamptz, timestamptz, text, text, text, text, text[], text, text, integer)
	to anon, authenticated;
grant execute on function public.blog_top_companies(text, timestamptz, timestamptz, text, integer)
	to anon, authenticated;
grant execute on function public.blog_keyword_counts(text, text, timestamptz, timestamptz, text[], text)
	to anon, authenticated;
grant execute on function public.blog_top_locations(text, timestamptz, timestamptz, text, integer)
	to anon, authenticated;
grant execute on function public.blog_posting_count(text, timestamptz, timestamptz, text)
	to anon, authenticated;

notify pgrst, 'reload schema';
