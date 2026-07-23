import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { Ride } from '@/context/RideContext';
import { StatusBadge } from './StatusBadge';

function fmtMoney(cents: number) {
  return `GMD ${(cents / 100).toFixed(0)}`;
}

function fmtDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

const PAYMENT_ICONS: Record<string, string> = { wallet: 'credit-card', card: 'credit-card', cash: 'dollar-sign' };
const PAYMENT_LABELS: Record<string, string> = { wallet: 'Wallet', card: 'Card', cash: 'Cash' };

export function RideCard({ ride }: { ride: Ride }) {
  const colors = useColors();

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius + 4 }]}>
      <View style={styles.route}>
        <View style={styles.routeIcons}>
          <View style={[styles.dot, { backgroundColor: colors.primary }]} />
          <View style={[styles.line, { backgroundColor: colors.border }]} />
          <View style={[styles.dotEnd, { borderColor: colors.destructive }]} />
        </View>
        <View style={styles.routeLabels}>
          <Text style={[styles.location, { color: colors.foreground }]} numberOfLines={1}>{ride.pickup}</Text>
          <View style={{ height: 12 }} />
          <Text style={[styles.location, { color: colors.foreground }]} numberOfLines={1}>{ride.dropoff}</Text>
        </View>
      </View>

      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <StatusBadge status={ride.status} />
        <View style={styles.meta}>
          {ride.paymentMethod && (
            <>
              <Feather name={PAYMENT_ICONS[ride.paymentMethod] as any} size={12} color={colors.mutedForeground} />
              <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{PAYMENT_LABELS[ride.paymentMethod]}</Text>
              <Text style={[styles.metaText, { color: colors.mutedForeground }]}>  ·  </Text>
            </>
          )}
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{fmtDate(ride.createdAt)}</Text>
        </View>
        <Text style={[styles.fare, { color: colors.primary }]}>{fmtMoney(ride.fareCents)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    marginBottom: 12,
    overflow: 'hidden',
  },
  route: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  routeIcons: {
    alignItems: 'center',
    paddingTop: 3,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  line: {
    width: 1.5,
    flex: 1,
    marginVertical: 4,
  },
  dotEnd: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 2,
    backgroundColor: 'transparent',
  },
  routeLabels: {
    flex: 1,
  },
  location: {
    fontSize: 14,
    fontWeight: '500' as const,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    gap: 8,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    flex: 1,
  },
  metaText: {
    fontSize: 11,
  },
  fare: {
    fontSize: 15,
    fontWeight: '700' as const,
  },
});
