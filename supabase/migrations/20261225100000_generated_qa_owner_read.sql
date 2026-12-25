-- Let signed-in users read their saved application answers in the Q&A tab.
grant select on table public.generated_qa to authenticated;

alter table public.generated_qa enable row level security;

drop policy if exists generated_qa_select_own on public.generated_qa;
create policy generated_qa_select_own
	on public.generated_qa
	for select
	to authenticated
	using (auth.uid() = user_id);
