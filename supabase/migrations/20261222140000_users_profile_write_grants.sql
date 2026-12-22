-- Profile saves write public.users from the browser. Authenticated currently
-- has SELECT/DELETE on users, but not INSERT/UPDATE, so PostgREST rejects
-- the write. Editors ignore that failure and still show a success toast.
-- Restore column-level writes for profile fields while keeping is_admin
-- and plan_type off-limits to client roles.

grant insert (
	id,
	email,
	full_name,
	first_name,
	last_name,
	phone,
	address_line1,
	address_line2,
	city,
	province,
	country,
	postal_code,
	expected_salary,
	summary,
	onboarding_tour_status,
	onboarding_current_step,
	target_role
) on table public.users to authenticated;

grant update (
	email,
	full_name,
	first_name,
	last_name,
	phone,
	address_line1,
	address_line2,
	city,
	province,
	country,
	postal_code,
	expected_salary,
	summary,
	onboarding_tour_status,
	onboarding_current_step,
	target_role
) on table public.users to authenticated;

create or replace function public.protect_users_privileged_columns()
returns trigger
language plpgsql
as $$
begin
	if current_user in ('authenticated', 'anon') then
		if tg_op = 'INSERT' then
			new.is_admin := false;
			new.plan_type := 'free';
		else
			new.is_admin := old.is_admin;
			new.plan_type := old.plan_type;
		end if;
	end if;

	return new;
end;
$$;

comment on function public.protect_users_privileged_columns() is
	'Stops client roles from setting users.is_admin or users.plan_type';

drop trigger if exists protect_users_privileged_columns on public.users;

create trigger protect_users_privileged_columns
before insert or update on public.users
for each row
execute function public.protect_users_privileged_columns();

drop policy if exists "Users can manage own profile" on public.users;

create policy "Users can view own profile"
	on public.users
	for select
	using (auth.uid() = id);

create policy "Users can insert own profile"
	on public.users
	for insert
	with check (auth.uid() = id);

create policy "Users can update own profile"
	on public.users
	for update
	using (auth.uid() = id)
	with check (auth.uid() = id);

create policy "Users can delete own profile"
	on public.users
	for delete
	using (auth.uid() = id);
