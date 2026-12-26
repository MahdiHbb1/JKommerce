-- Supabase grants EXECUTE on new public functions to anon and authenticated
-- through default privileges. Revoke the anon grant explicitly so the owner
-- RPC is only reachable by a signed-in user; the function still checks
-- is_admin() before doing anything.

revoke all on function public.admin_set_variant_stock(uuid, integer, text) from anon;
