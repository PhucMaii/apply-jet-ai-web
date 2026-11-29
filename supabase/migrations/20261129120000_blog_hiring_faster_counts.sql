-- Blog hiring pages: keep the weekly report under the 3s anon statement timeout.
--   * blog_keyword_counts scans each posting once with one combined pattern
--     (was one full regex pass per keyword) and strips HTML before matching.
--   * blog_segment_counts returns every segment's count from a single scan
--     (the weekly totals made four separate scans).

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
