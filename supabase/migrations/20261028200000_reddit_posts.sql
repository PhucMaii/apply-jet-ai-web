-- Fetched Reddit posts (upsert by post_id from scraper / edge functions).

create table if not exists public.reddit_posts (
	id bigint generated always as identity primary key,
	post_id text not null,
	subreddit text not null,
	post_type text not null default 'post',
	status text not null default 'found',
	title text not null,
	author text,
	score integer not null default 0,
	upvote_ratio numeric(4, 3),
	num_comments integer not null default 0,
	created_at timestamptz,
	edited_at timestamptz,
	created_utc double precision,
	permalink text,
	url text,
	selftext text,
	domain text,
	is_self boolean not null default false,
	over_18 boolean not null default false,
	spoiler boolean not null default false,
	stickied boolean not null default false,
	locked boolean not null default false,
	num_crossposts integer not null default 0,
	subreddit_subscribers integer,
	raw jsonb,
	first_seen_at timestamptz not null default now(),
	updated_at timestamptz not null default now(),
	constraint reddit_posts_post_id_key unique (post_id)
);

create index if not exists reddit_posts_subreddit_idx
	on public.reddit_posts (subreddit);

create index if not exists reddit_posts_created_at_idx
	on public.reddit_posts (created_at desc nulls last);

create index if not exists reddit_posts_status_idx
	on public.reddit_posts (status);

create index if not exists reddit_posts_score_idx
	on public.reddit_posts (score desc);

comment on table public.reddit_posts is
	'Reddit posts fetched by scrapers; upsert on post_id (e.g. t3_…)';

comment on column public.reddit_posts.post_id is
	'Reddit fullname, e.g. t3_1sbwqg1';

comment on column public.reddit_posts.raw is
	'Original payload from the fetcher';

alter table public.reddit_posts enable row level security;

-- Reads for signed-in product UI; writes go through service role (bypasses RLS).
create policy "reddit_posts_select_authenticated"
	on public.reddit_posts for select
	to authenticated
	using (true);
