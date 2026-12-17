// Test bezpieczeństwa zamówień: dwa konta, RLS i brak częściowego zapisu po błędzie.
// Uruchom z głównego folderu projektu (w zwykłym PowerShellu, nie w ISE):
//   node scripts/test-bezpieczenstwa.mjs
// Potrzebne są dwa istniejące konta testowe. Hasła wpisujesz z klawiatury; nie są nigdzie zapisywane.
// Test dodaje JEDNO symulowane zamówienie na koncie A.
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { clearLine, createInterface, cursorTo } from 'node:readline';
import { Writable } from 'node:stream';

dotenv.config({ quiet: true });
const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key?.startsWith('sb_publishable_')) {
  console.error('Uzupełnij .env (adres projektu i klucz publiczny sb_publishable_...).');
  process.exit(1);
}

// Przy haśle zamiast znaków pokazujemy gwiazdki (żeby było widać, że klawiatura działa).
let hiddenPrompt = null;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (hiddenPrompt === null) {
      process.stdout.write(chunk);
    } else {
      cursorTo(process.stdout, 0);
      clearLine(process.stdout, 0);
      process.stdout.write(hiddenPrompt + '*'.repeat(rl.line.length));
    }
    done();
  },
});
const rl = createInterface({ input: process.stdin, output, terminal: true });

function ask(question, hidden = false) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      if (hidden) process.stdout.write('\n');
      hiddenPrompt = null;
      resolve(answer.trim());
    });
    if (hidden) hiddenPrompt = question;
  });
}

const newClient = () => createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

async function login(label) {
  const email = await ask(`Konto ${label} - e-mail: `);
  const password = await ask(`Konto ${label} - hasło: `, true);
  const client = newClient();
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw new Error(`Logowanie konta ${label} nieudane: ${error.message}`);
  return { client, userId: data.user.id };
}

let failures = 0;
function check(name, passed) {
  console.log(`${passed ? 'OK  ' : 'BŁĄD'}  ${name}`);
  if (!passed) failures += 1;
}

async function count(client, table) {
  const { count: rows, error } = await client.from(table).select('*', { count: 'exact', head: true });
  if (error) throw new Error(`Nie można policzyć wierszy w ${table}: ${error.message}`);
  return rows;
}

const orderFor = (items) => ({ p_items: items, p_delivery_option_id: 'instant' });

try {
  const a = await login('A');
  const b = await login('B');
  if (a.userId === b.userId) throw new Error('Konta A i B muszą być różne.');
  console.log('');

  const anon = newClient();
  const anonRead = await anon.from('orders').select('id');
  check('niezalogowany nie odczyta zamówień', Boolean(anonRead.error) || anonRead.data.length === 0);
  const anonOrder = await anon.rpc('place_order', orderFor([{ product_id: 'prod-01', quantity: 1 }]));
  check('niezalogowany nie złoży zamówienia', Boolean(anonOrder.error));

  const placed = await a.client.rpc('place_order', orderFor([{ product_id: 'prod-01', quantity: 1 }]));
  if (placed.error) throw new Error(`Konto A nie złożyło zamówienia: ${placed.error.message}`);
  const orderId = placed.data.order_id;

  const own = await a.client.from('orders').select('id').eq('id', orderId);
  check('właściciel widzi swoje zamówienie', own.data?.length === 1);

  const foreign = await b.client.from('orders').select('*').eq('id', orderId);
  check('drugi użytkownik NIE odczyta zamówienia po id', !foreign.error && foreign.data.length === 0);
  const foreignItems = await b.client.from('order_items').select('*').eq('order_id', orderId);
  check('drugi użytkownik NIE odczyta pozycji zamówienia', !foreignItems.error && foreignItems.data.length === 0);

  const tamper = await b.client.from('orders').update({ note: 'x' }).eq('id', orderId).select();
  check('bezpośrednia zmiana zamówienia jest zablokowana', Boolean(tamper.error) || tamper.data.length === 0);

  const ordersBefore = await count(a.client, 'orders');
  const itemsBefore = await count(a.client, 'order_items');
  const broken = await a.client.rpc(
    'place_order',
    orderFor([
      { product_id: 'prod-01', quantity: 1 },
      { product_id: 'nie-istnieje', quantity: 1 },
    ])
  );
  check('wymuszony błąd (nieistniejący produkt) odrzuca zamówienie', Boolean(broken.error));
  check('po błędzie nie przybyło zamówień', (await count(a.client, 'orders')) === ordersBefore);
  check('po błędzie nie przybyło pozycji', (await count(a.client, 'order_items')) === itemsBefore);

  console.log(failures === 0 ? '\nWszystkie testy zaliczone.' : `\nNiezaliczone testy: ${failures}`);
} catch (error) {
  console.error(`\n${error.message}`);
  failures += 1;
} finally {
  rl.close();
}
process.exit(failures === 0 ? 0 : 1);
