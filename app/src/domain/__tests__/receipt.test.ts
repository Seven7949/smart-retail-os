import { receiptText, upiUri } from '../receipt';
import type { ChainRecord } from '../types';

const rec: ChainRecord = {
  bill: { billId: 'b1', createdAt: 1767225600000, customerId: null, paymentMode: 'upi', totalPaise: 8800,
    items: [{ sku: 'milk', qtyMilli: 2000, unitPricePaise: 2900 }, { sku: 'ghost', qtyMilli: 3000, unitPricePaise: 1000 }] },
  entry: { billId: 'b1', payloadHash: 'p', prevHash: '0', seq: 7, shopId: 's', timestamp: 1767225600000 },
  entryHash: 'abcdef0123456789', signature: null,
};

test('receipt lists lines, total and the ledger stamp', () => {
  const text = receiptText(rec, new Map([['milk', { name: 'Milk', unit: 'pcs' as const }]]), 'Sharma Store');
  expect(text).toContain('Milk × 2 = ₹58');
  expect(text).toContain('ghost × 3 = ₹30'); // unknown item falls back to its sku
  expect(text).toContain('Total: ₹88 (UPI)');
  expect(text).toContain('Bill #7 · abcdef01');
});

test('UPI link is encoded and only made for a valid UPI ID', () => {
  expect(upiUri('sharma@upi', 'Sharma & Sons', 8800, 'Bill 7')).toBe('upi://pay?pa=sharma%40upi&pn=Sharma%20%26%20Sons&am=88.00&cu=INR&tn=Bill%207');
  expect(upiUri('', 'x', 100, 'n')).toBeNull();
  expect(upiUri('bad id', 'x', 100, 'n')).toBeNull();
});
