/** Receipt text and UPI payment links, shared by the Bill screen and bill history. */
import { lineTotal } from './billing';
import { formatQty, formatRupees } from './money';
import type { ChainRecord, Item } from './types';

export function receiptText(r: ChainRecord, items: ReadonlyMap<string, Pick<Item, 'name' | 'unit'>>, shopName: string): string {
  return [
    shopName,
    new Date(r.bill.createdAt).toLocaleString('en-IN'),
    ...r.bill.items.map((l) => {
      const it = items.get(l.sku);
      return `${it?.name ?? l.sku} × ${formatQty(l.qtyMilli, it?.unit ?? 'pcs')} = ${formatRupees(lineTotal(l))}`;
    }),
    `Total: ${formatRupees(r.bill.totalPaise)} (${r.bill.paymentMode.toUpperCase()})`,
    `Bill #${r.entry.seq} · ${r.entryHash.slice(0, 8)}`,
  ].join('\n');
}

/** upi://pay deep link understood by every Indian UPI app. Null when no UPI ID is set. */
export function upiUri(upiId: string, shopName: string, totalPaise: number, note: string): string | null {
  if (!/^[\w.-]{2,64}@[A-Za-z]{2,32}$/.test(upiId)) return null;
  const q = [`pa=${encodeURIComponent(upiId)}`, `pn=${encodeURIComponent(shopName)}`,
    `am=${(totalPaise / 100).toFixed(2)}`, 'cu=INR', `tn=${encodeURIComponent(note)}`];
  return `upi://pay?${q.join('&')}`;
}
