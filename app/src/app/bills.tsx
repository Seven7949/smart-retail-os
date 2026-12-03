import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Share, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppState, useT } from '../data/hooks';
import { lineTotal } from '../domain/billing';
import { formatQty, formatRupees } from '../domain/money';
import { receiptText, upiUri } from '../domain/receipt';
import type { ChainRecord, PaymentMode } from '../domain/types';
import { dayKey } from '../ml/calendar';
import { Badge, Button, Chip, EmptyState, HashStamp, Sheet, Tap, styles } from '../ui/components';
import { colors, radius, space, type } from '../ui/theme';

const MODE_TONE = { cash: 'neutral', upi: 'info', udhaar: 'accent' } as const;

/** Bill history: every saved bill, newest first, filterable by day and payment mode. */
export default function Bills() {
  const t = useT();
  const chain = useAppState((s) => s.chain);
  const items = useAppState((s) => s.items);
  const customers = useAppState((s) => s.customers);
  const settings = useAppState((s) => s.settings);
  const [mode, setMode] = useState<PaymentMode | null>(null);
  const [onlyToday, setOnlyToday] = useState(true);
  const [open, setOpen] = useState<ChainRecord | null>(null);
  const byS = useMemo(() => new Map(items.map((i) => [i.sku, i])), [items]);
  const names = useMemo(() => new Map(customers.map((c) => [c.customerId, c.name])), [customers]);
  const today = dayKey(Date.now());
  const rows = useMemo(() => chain.filter((r) => (!mode || r.bill.paymentMode === mode) && (!onlyToday || dayKey(r.bill.createdAt) === today))
    .slice().reverse(), [chain, mode, onlyToday, today]);
  const total = rows.reduce((s, r) => s + r.bill.totalPaise, 0);
  const upi = open ? upiUri(settings.upiId, settings.shopName, open.bill.totalPaise, `Bill ${open.entry.seq}`) : null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <View style={{ paddingHorizontal: space.lg, paddingTop: space.sm }}>
        <View style={[styles.row, { marginBottom: space.md }]}>
          <Tap onPress={() => router.back()} accessibilityLabel="back" style={{ padding: 4, marginRight: space.sm }}>
            <Ionicons name="arrow-back" size={24} color={colors.ink} />
          </Tap>
          <Text style={[type.title, { flex: 1 }]}>{t('bills')}</Text>
          <Text style={[type.bodyStrong, type.number]}>{formatRupees(total)}</Text>
        </View>
        <View style={[styles.row, { marginBottom: space.md, flexWrap: 'wrap', rowGap: space.sm }]}>
          <Chip label={t('today')} selected={onlyToday} onPress={() => setOnlyToday(true)} />
          <Chip label={t('all')} selected={!onlyToday} onPress={() => setOnlyToday(false)} />
          {(['cash', 'upi', 'udhaar'] as const).map((m) => (
            <Chip key={m} label={t(m)} selected={mode === m} onPress={() => setMode(mode === m ? null : m)} />
          ))}
        </View>
      </View>
      <FlatList
        data={rows}
        keyExtractor={(r) => r.bill.billId}
        initialNumToRender={20}
        contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: 80 }}
        ListEmptyComponent={<EmptyState icon="receipt-outline" text="No bills here yet" />}
        renderItem={({ item: r }) => (
          <Tap onPress={() => setOpen(r)} accessibilityLabel={`Bill ${r.entry.seq}`}
            style={{ backgroundColor: colors.card, borderRadius: radius.md, padding: space.md, marginBottom: space.sm, borderWidth: 1, borderColor: colors.line }}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={type.bodyStrong}>
                  {new Date(r.bill.createdAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}
                  {r.bill.customerId ? ` · ${names.get(r.bill.customerId) ?? ''}` : ''}
                </Text>
                <Text style={type.small}>{r.bill.items.length} {r.bill.items.length === 1 ? 'item' : 'items'}{onlyToday ? '' : ` · ${new Date(r.bill.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <Text style={[type.bodyStrong, type.number]}>{formatRupees(r.bill.totalPaise)}</Text>
                <Badge label={t(r.bill.paymentMode)} tone={MODE_TONE[r.bill.paymentMode]} />
              </View>
            </View>
          </Tap>
        )}
      />
      <Sheet visible={!!open} onClose={() => setOpen(null)} title={open ? formatRupees(open.bill.totalPaise) : ''}>
        {open && (
          <View>
            <HashStamp seq={open.entry.seq} hash={open.entryHash} signed={!!open.signature} />
            <View style={{ marginVertical: space.md }}>
              {open.bill.items.map((l) => (
                <View key={l.sku} style={[styles.row, { paddingVertical: 6 }]}>
                  <Text style={[type.body, { flex: 1 }]} numberOfLines={1}>{byS.get(l.sku)?.name ?? l.sku}</Text>
                  <Text style={[type.small, { marginRight: space.md }]}>{formatQty(l.qtyMilli, byS.get(l.sku)?.unit ?? 'pcs')}</Text>
                  <Text style={[type.bodyStrong, type.number]}>{formatRupees(lineTotal(l))}</Text>
                </View>
              ))}
            </View>
            {open.bill.paymentMode === 'upi' && upi ? (
              <View style={{ alignItems: 'center', backgroundColor: '#fff', padding: space.lg, borderRadius: radius.lg, marginBottom: space.md }}>
                <QRCode value={upi} size={160} />
              </View>
            ) : null}
            <Button title={t('shareReceipt')} icon="share-social-outline" variant="secondary"
              onPress={() => Share.share({ message: receiptText(open, byS, settings.shopName || t('appName')) }).catch(() => undefined)} />
          </View>
        )}
      </Sheet>
    </SafeAreaView>
  );
}
