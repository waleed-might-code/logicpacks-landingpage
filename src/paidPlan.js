// The $1 plan (Waleed 2026-12-23): paid through Whop, the card fee on top. One source for /pricing, pricing.md and the tests.
// What it includes = the registry's paidplan.py (the signed tier's sizes, the same as the Free plan's). The total is the Whop
// plan's price. A crossed-out "was" price is OFF: it lives only on the server (LP_PAY_REFERENCE_PRICE, unset) and is never in
// this repo; the page shows it only when GET /v1/web/access/price returns one.
export const PAID = {
  name: '$1 plan',
  label: 'Launch price',
  price: '$1',
  per: 'a month',
  fee: '$0.38',
  total: '$1.38',
  how: '$1 a month, plus a $0.38 card fee. Cancel any time.',
  line: 'Launch price: $1 a month. A card fee of $0.38 is added when you pay, so the total is $1.38 a month. It renews monthly until you cancel on your account page. What is left of the month\'s balance does not carry over to the next month.',
};
