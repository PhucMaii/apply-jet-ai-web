-- Resume files: signed-in users could list, read and delete every user's files.
-- Both apps store files under "<user id>/...", so access is limited to that
-- folder. Edge functions use the service role and are not affected.
drop policy if exists "Give users authenticated access to folder i5g8va_0"
	on storage.objects;
drop policy if exists "Give users authenticated access to folder i5g8va_1"
	on storage.objects;
drop policy if exists "Give users authenticated access to folder i5g8va_2"
	on storage.objects;

drop policy if exists resumes_insert_own on storage.objects;
create policy resumes_insert_own
	on storage.objects
	for insert
	to authenticated
	with check (
		bucket_id = 'resumes'
		and (storage.foldername(name))[1] = (select auth.uid())::text
	);

drop policy if exists resumes_select_own on storage.objects;
create policy resumes_select_own
	on storage.objects
	for select
	to authenticated
	using (
		bucket_id = 'resumes'
		and (storage.foldername(name))[1] = (select auth.uid())::text
	);

drop policy if exists resumes_delete_own on storage.objects;
create policy resumes_delete_own
	on storage.objects
	for delete
	to authenticated
	using (
		bucket_id = 'resumes'
		and (storage.foldername(name))[1] = (select auth.uid())::text
	);

-- Billing rows: the apps create these on first sign-in, but a user could insert
-- their own with a Pro plan or any credit limit. Limits now always come from
-- the column defaults, and only the Stripe webhook can set anything else.
revoke insert, update, delete, truncate
	on table public.user_usage, public.user_subscriptions
	from anon, authenticated;

grant insert (user_id) on table public.user_usage to authenticated;
grant insert (user_id, plan) on table public.user_subscriptions to authenticated;

drop policy if exists "Users can insert own subscription"
	on public.user_subscriptions;
create policy "Users can insert own subscription"
	on public.user_subscriptions
	for insert
	to authenticated
	with check (auth.uid() = user_id and plan = 'free');
