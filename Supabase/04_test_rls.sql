-- Test RLS bez hasel: drugi uzytkownik nie odczyta zamowienia pierwszego po id.
-- Wklej w Supabase > SQL Editor i kliknij Run. Wymaga co najmniej jednego zarejestrowanego konta.
-- CZERWONY komunikat "TEST ZALICZONY" jest oczekiwany: wyjatek na koncu cofa wszystko,
-- wiec testowe zamowienie nie zostaje w bazie.
do $test$
declare
  v_owner        uuid;
  v_other        uuid;
  v_order        uuid;
  v_own          bigint;
  v_foreign      bigint;
  v_foreign_item bigint;
  v_changed      bigint := 0;
  v_anon_blocked boolean := false;
begin
  select id into v_owner from auth.users order by created_at limit 1;
  if v_owner is null then
    raise exception 'Najpierw zarejestruj konto w sklepie.';
  end if;
  -- Drugi uzytkownik: inne konto, a gdy go brak - losowy identyfikator.
  select id into v_other from auth.users where id <> v_owner limit 1;
  v_other := coalesce(v_other, gen_random_uuid());

  perform set_config('request.jwt.claims', json_build_object('sub', v_owner, 'role', 'authenticated')::text, true);
  v_order := (public.place_order('[{"product_id": "prod-01", "quantity": 1}]'::jsonb, 'instant') ->> 'order_id')::uuid;

  -- Od teraz obowiazuja te same reguly co dla przegladarki.
  execute 'set local role authenticated';
  select count(*) into v_own from public.orders where id = v_order;

  perform set_config('request.jwt.claims', json_build_object('sub', v_other, 'role', 'authenticated')::text, true);
  select count(*) into v_foreign from public.orders where id = v_order;
  select count(*) into v_foreign_item from public.order_items where order_id = v_order;
  begin
    update public.orders set note = 'x' where id = v_order;
    get diagnostics v_changed = row_count;
  exception when insufficient_privilege then
    v_changed := 0;
  end;

  execute 'set local role anon';
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  begin
    v_anon_blocked := not exists (select 1 from public.orders where id = v_order);
  exception when insufficient_privilege then
    v_anon_blocked := true;
  end;
  execute 'reset role';

  if v_own = 1 and v_foreign = 0 and v_foreign_item = 0 and v_changed = 0 and v_anon_blocked then
    raise exception 'TEST ZALICZONY: wlasciciel widzi %, drugi uzytkownik %, jego pozycje %, zmienionych %, niezalogowany zablokowany (to oczekiwany komunikat)',
      v_own, v_foreign, v_foreign_item, v_changed;
  end if;
  raise exception 'TEST NIEZALICZONY: wlasciciel %, drugi %, pozycje %, zmienionych %, niezalogowany zablokowany %',
    v_own, v_foreign, v_foreign_item, v_changed, v_anon_blocked;
end
$test$;
