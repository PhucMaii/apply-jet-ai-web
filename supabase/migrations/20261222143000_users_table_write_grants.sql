-- PostgREST upsert still requires table-level INSERT/UPDATE.
-- Column-level grants let PATCH succeed, but the previous production
-- client used upsert and still got permission denied for table users.
-- Restore table writes for authenticated users. The existing trigger
-- keeps is_admin and plan_type from being changed by client roles.

grant insert, update on table public.users to authenticated;
