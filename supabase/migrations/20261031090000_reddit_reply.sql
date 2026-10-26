-- AI draft replies for Reddit outreach (one or more drafts per fetched post).

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
	select exists (
		select 1
		from public.users
		where id = auth.uid()
			and is_admin = true
	);
$$;

comment on function public.is_admin() is
	'True when the current auth user has users.is_admin = true';

create table if not exists public.reddit_reply (
	id bigint generated always as identity primary key,
	post_id text not null
		references public.reddit_posts (post_id)
		on delete cascade,
	post_intent text not null
		check (
			post_intent in (
				'question',
				'seeking_feedback',
				'venting',
				'sharing_win',
				'other'
			)
		),
	is_career_related boolean not null default false,
	mentioned_apply_jet boolean not null default false,
	reply text not null,
	reasoning_note text not null default '',
	status text not null default 'draft'
		check (status in ('draft', 'replied')),
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

create index if not exists reddit_reply_post_id_idx
	on public.reddit_reply (post_id);

create index if not exists reddit_reply_status_idx
	on public.reddit_reply (status);

create index if not exists reddit_reply_created_at_idx
	on public.reddit_reply (created_at desc);

comment on table public.reddit_reply is
	'AI-generated Reddit reply drafts for admin outreach; never auto-posted';

comment on column public.reddit_reply.post_id is
	'Reddit fullname FK to reddit_posts.post_id (e.g. t3_…)';

comment on column public.reddit_reply.status is
	'draft = not posted yet; replied = human already posted on Reddit';

alter table public.reddit_reply enable row level security;

create policy "reddit_reply_select_admin"
	on public.reddit_reply for select
	to authenticated
	using ((select public.is_admin()));

create policy "reddit_reply_insert_admin"
	on public.reddit_reply for insert
	to authenticated
	with check ((select public.is_admin()));

create policy "reddit_reply_update_admin"
	on public.reddit_reply for update
	to authenticated
	using ((select public.is_admin()))
	with check ((select public.is_admin()));

create policy "reddit_reply_delete_admin"
	on public.reddit_reply for delete
	to authenticated
	using ((select public.is_admin()));
