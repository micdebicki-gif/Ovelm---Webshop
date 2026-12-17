-- Test transakcji: blad PO zapisaniu naglowka zamowienia nie moze zostawic czesciowego zamowienia.
-- Wklej w Supabase > SQL Editor i kliknij Run. Wymaga co najmniej jednego zarejestrowanego konta.
-- CZERWONY komunikat "TEST ZALICZONY" jest oczekiwany: wyjatek na koncu cofa wszystko,
-- lacznie z tymczasowym wyzwalaczem, wiec w bazie nic nie zostaje.
do $test$
declare
  v_user          uuid;
  v_orders_before bigint;
  v_items_before  bigint;
  v_orders_after  bigint;
  v_items_after   bigint;
  v_failed        boolean := false;
begin
  select id into v_user from auth.users limit 1;
  if v_user is null then
    raise exception 'Najpierw zarejestruj konto w sklepie.';
  end if;
  perform set_config('request.jwt.claims', json_build_object('sub', v_user, 'role', 'authenticated')::text, true);

  execute $f$
    create function public.test_force_fail() returns trigger language plpgsql as
    $t$ begin raise exception 'forced_failure'; end $t$
  $f$;
  execute 'create trigger test_force_fail before insert on public.order_items
           for each row execute function public.test_force_fail()';

  select count(*) into v_orders_before from public.orders;
  select count(*) into v_items_before from public.order_items;

  begin
    perform public.place_order('[{"product_id": "prod-01", "quantity": 1}]'::jsonb, 'instant');
  exception when others then
    if sqlerrm <> 'forced_failure' then
      raise;
    end if;
    v_failed := true;
  end;

  select count(*) into v_orders_after from public.orders;
  select count(*) into v_items_after from public.order_items;

  if v_failed and v_orders_after = v_orders_before and v_items_after = v_items_before then
    raise exception 'TEST ZALICZONY: zamowienia % -> %, pozycje % -> % (to oczekiwany komunikat)',
      v_orders_before, v_orders_after, v_items_before, v_items_after;
  end if;
  raise exception 'TEST NIEZALICZONY: blad=%, zamowienia % -> %, pozycje % -> %',
    v_failed, v_orders_before, v_orders_after, v_items_before, v_items_after;
end
$test$;
