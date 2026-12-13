// Eksport katalogu ze strony do SQL (seed dla Supabase).
// Uruchom z glownego folderu projektu: npx --yes tsx scripts/eksport-katalogu.ts
import { writeFileSync } from 'node:fs';
import { INITIAL_PRODUCTS, SHIPPING_OPTIONS } from '../src/data/products';

const CATEGORIES = ['Notion', 'Second Brain', 'Agenci AI'];
const VARIANTS = ['notion-kit', 'second-brain', 'agent-research', 'notion-studio', 'zettelkasten', 'agent-suite'];
const DELIVERY_IDS = ['instant', 'onboarding'];
const OUTPUT = 'Supabase/02_seed_produkty.sql';

const errors: string[] = [];
const sql = (v: string) => `'${v.replace(/'/g, "''")}'`;
const cents = (zl: number) => Math.round(zl * 100);
const isMoney = (zl: number) => Number.isFinite(zl) && Math.abs(zl * 100 - cents(zl)) < 1e-6;

// 1. Kontrola danych (to samo podejscie co waliduj-katalog.ps1)
if (INITIAL_PRODUCTS.length < 6) errors.push(`Za malo produktow: ${INITIAL_PRODUCTS.length} (wymagane min. 6)`);
if (!INITIAL_PRODUCTS.some((p) => cents(p.price) === 1000)) errors.push('Brak produktu za 10 zl (1000 groszy)');

const seen = { id: new Set<string>(), slug: new Set<string>(), sku: new Set<string>() };
for (const p of INITIAL_PRODUCTS) {
  for (const key of ['id', 'slug', 'sku'] as const) {
    if (seen[key].has(p[key])) errors.push(`Powtorzone pole ${key}: ${p[key]}`);
    seen[key].add(p[key]);
  }
  if (!CATEGORIES.includes(p.category)) errors.push(`Zla kategoria w ${p.id}: ${p.category}`);
  if (!VARIANTS.includes(p.artworkVariant)) errors.push(`Zly artworkVariant w ${p.id}: ${p.artworkVariant}`);
  if (!isMoney(p.price) || cents(p.price) <= 0) errors.push(`Zla cena w ${p.id}: ${p.price}`);
  if (!Number.isInteger(p.stockCount) || p.stockCount < 0) errors.push(`Zly stockCount w ${p.id}: ${p.stockCount}`);
}
for (const o of SHIPPING_OPTIONS) {
  if (!DELIVERY_IDS.includes(o.id)) errors.push(`Zly wariant dostawy: ${o.id}`);
  if (!isMoney(o.cost) || cents(o.cost) < 0) errors.push(`Zly koszt dostawy w ${o.id}: ${o.cost}`);
}
if (errors.length > 0) {
  for (const e of errors) console.error(`BLAD: ${e}`);
  process.exit(1);
}

// 2. Generowanie SQL (insert ... on conflict = mozna uruchamiac wielokrotnie)
const deliveryRows = SHIPPING_OPTIONS.map(
  (o) => `  (${sql(o.id)}, ${sql(o.label)}, ${sql(o.eta)}, ${cents(o.cost)})`,
).join(',\n');

const productRows = INITIAL_PRODUCTS.map((p) => {
  const values = [
    sql(p.id), sql(p.slug), sql(p.name), sql(p.category), cents(p.price),
    sql(p.shortDescription), sql(p.description), sql(p.artworkVariant),
    sql(p.format), sql(p.compatibility), sql(p.updates),
    p.inStock ? 'true' : 'false', p.stockCount, sql(p.sku), sql(p.questTag),
    `${sql(JSON.stringify(p.layers))}::jsonb`,
  ];
  return `  (${values.join(', ')})`;
}).join(',\n');

const out = `-- Wygenerowano przez scripts/eksport-katalogu.ts ze src/data/products.ts. Nie edytuj recznie.
insert into public.delivery_options (id, label, eta, price_cents) values
${deliveryRows}
on conflict (id) do update set
  label = excluded.label, eta = excluded.eta, price_cents = excluded.price_cents;

insert into public.products (
  id, slug, name, category, price_cents, short_description, description, artwork_variant,
  format, compatibility, updates, in_stock, stock_count, sku, quest_tag, layers
) values
${productRows}
on conflict (id) do update set
  slug = excluded.slug, name = excluded.name, category = excluded.category,
  price_cents = excluded.price_cents, short_description = excluded.short_description,
  description = excluded.description, artwork_variant = excluded.artwork_variant,
  format = excluded.format, compatibility = excluded.compatibility, updates = excluded.updates,
  in_stock = excluded.in_stock, stock_count = excluded.stock_count, sku = excluded.sku,
  quest_tag = excluded.quest_tag, layers = excluded.layers;
`;

writeFileSync(OUTPUT, out, 'utf8');
console.log(`OK: zapisano ${OUTPUT}`);
console.log(`Produkty: ${INITIAL_PRODUCTS.length}, warianty dostawy: ${SHIPPING_OPTIONS.length}`);
for (const p of INITIAL_PRODUCTS) console.log(`  ${p.id}  ${cents(p.price)} gr  ${p.name}`);