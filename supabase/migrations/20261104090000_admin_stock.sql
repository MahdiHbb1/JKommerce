-- Admin stock editing: one audited write path for the single owner.
-- The client never writes stock directly; this function checks is_admin(),
-- locks the variant row, and appends a stock_movements ledger entry.

create or replace function public.admin_set_variant_stock(
  p_variant_id uuid,
  p_stock_on_hand integer,
  p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_variant public.product_variants%rowtype;
  v_reason text;
  v_delta integer;
begin
  if not public.is_admin() then
    raise exception 'not_authorized';
  end if;

  v_reason := btrim(coalesce(p_reason, ''));
  if char_length(v_reason) < 3 or char_length(v_reason) > 200 then
    raise exception 'reason_required';
  end if;

  if p_stock_on_hand is null
     or p_stock_on_hand < 0
     or p_stock_on_hand > 1000000 then
    raise exception 'invalid_stock';
  end if;

  select * into v_variant
  from public.product_variants
  where id = p_variant_id
  for update;

  if not found then
    raise exception 'variant_not_found';
  end if;

  if p_stock_on_hand < v_variant.stock_reserved then
    raise exception 'stock_below_reserved';
  end if;

  v_delta := p_stock_on_hand - v_variant.stock_on_hand;
  if v_delta = 0 then
    raise exception 'no_change';
  end if;

  update public.product_variants
     set stock_on_hand = p_stock_on_hand
   where id = p_variant_id;

  insert into public.stock_movements (variant_id, kind, qty_delta, note, actor)
  values (p_variant_id, 'adjust', v_delta, v_reason, 'admin');

  return jsonb_build_object(
    'variant_id', p_variant_id,
    'stock_on_hand', p_stock_on_hand,
    'stock_reserved', v_variant.stock_reserved,
    'stock_available', p_stock_on_hand - v_variant.stock_reserved,
    'delta', v_delta
  );
end;
$$;

comment on function public.admin_set_variant_stock(uuid, integer, text)
  is 'Owner-only stock correction. Sets physical stock, rejects values below reserved stock, and writes an adjust ledger entry.';

revoke all on function public.admin_set_variant_stock(uuid, integer, text) from public;
grant execute on function public.admin_set_variant_stock(uuid, integer, text) to authenticated;
