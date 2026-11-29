-- Weekly Reddit marketing plan (Mon / Wed / Fri / Sun paste-ready posts).

create table if not exists public.reddit_marketing_week (
	id bigint generated always as identity primary key,
	week_start date not null,
	status text not null default 'planned'
		check (status in ('planned', 'ready', 'archived')),
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now(),
	constraint reddit_marketing_week_week_start_key unique (week_start)
);

comment on table public.reddit_marketing_week is
	'One Reddit marketing content week (Monday start date)';

create table if not exists public.reddit_marketing_post (
	id bigint generated always as identity primary key,
	week_id bigint not null
		references public.reddit_marketing_week (id)
		on delete cascade,
	slot text not null
		check (slot in ('monday', 'wednesday', 'friday', 'sunday')),
	theme text not null,
	lesson_slug text,
	title text not null default '',
	body text not null default '',
	subreddit text not null default '',
	subreddit_note text not null default '',
	status text not null default 'planned'
		check (status in ('planned', 'ready', 'needs_edit', 'posted')),
	quality_note text not null default '',
	permalink text,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now(),
	constraint reddit_marketing_post_week_slot_key unique (week_id, slot)
);

create index if not exists reddit_marketing_post_week_id_idx
	on public.reddit_marketing_post (week_id);

create index if not exists reddit_marketing_post_lesson_slug_idx
	on public.reddit_marketing_post (lesson_slug)
	where lesson_slug is not null;

create index if not exists reddit_marketing_post_status_idx
	on public.reddit_marketing_post (status);

comment on table public.reddit_marketing_post is
	'Paste-ready Reddit marketing drafts for a marketing week slot';

alter table public.reddit_marketing_week enable row level security;
alter table public.reddit_marketing_post enable row level security;

create policy "reddit_marketing_week_select_admin"
	on public.reddit_marketing_week for select
	to authenticated
	using ((select public.is_admin()));

create policy "reddit_marketing_week_insert_admin"
	on public.reddit_marketing_week for insert
	to authenticated
	with check ((select public.is_admin()));

create policy "reddit_marketing_week_update_admin"
	on public.reddit_marketing_week for update
	to authenticated
	using ((select public.is_admin()))
	with check ((select public.is_admin()));

create policy "reddit_marketing_week_delete_admin"
	on public.reddit_marketing_week for delete
	to authenticated
	using ((select public.is_admin()));

create policy "reddit_marketing_post_select_admin"
	on public.reddit_marketing_post for select
	to authenticated
	using ((select public.is_admin()));

create policy "reddit_marketing_post_insert_admin"
	on public.reddit_marketing_post for insert
	to authenticated
	with check ((select public.is_admin()));

create policy "reddit_marketing_post_update_admin"
	on public.reddit_marketing_post for update
	to authenticated
	using ((select public.is_admin()))
	with check ((select public.is_admin()));

create policy "reddit_marketing_post_delete_admin"
	on public.reddit_marketing_post for delete
	to authenticated
	using ((select public.is_admin()));
