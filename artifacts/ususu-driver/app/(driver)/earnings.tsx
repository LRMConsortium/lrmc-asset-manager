import React from 'react';
import { View, Text, FlatList, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useRides } from '@/context/RideContext';

function fmtMoney(cents: number) { return `GMD ${(cents / 100).toFixed(0)}`; }
function fmtDate(iso: string) { return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }

function StatCard({ label, value, icon, accent }: { label: string; value: string; icon: string; accent?: boolean }) {
  const colors = useColors();
  return (
    <View style={[styles.statCard, { backgroundColor: accent ? colors.primary : colors.card, borderColor: accent ? colors.primary : colors.border, flex: 1 }]}>
      <Feather name={icon as any} size={20} color={accent ? colors.secondary : colors.primary} style={{ marginBottom: 8 }} />
      <Text style={[styles.statValue, { color: accent ? colors.primaryForeground : colors.foreground }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: accent ? 'rgba(255,255,255,0.65)' : colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

export default function DriverEarningsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { rides, earnings } = useRides();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const btmPad = Platform.OS === 'web' ? 34 : insets.bottom + 80;

  const completed = rides.filter(r => r.status === 'completed').slice().reverse();
  const avgFare = completed.length > 0 ? Math.floor(completed.reduce((s, r) => s + r.fareCents, 0) / completed.length) : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={completed}
        keyExtractor={r => r.id}
        ListHeaderComponent={
          <View style={{ paddingTop: topPad + 16 }}>
            <Text style={[styles.title, { color: colors.foreground }]}>Earnings</Text>
            <Text style={[styles.sub, { color: colors.mutedForeground }]}>Your income summary</Text>

            {/* Stats Grid */}
            <View style={styles.statsGrid}>
              <StatCard label="Today" value={fmtMoney(earnings.todayCents)} icon="sun" accent />
              <StatCard label="This Week" value={fmtMoney(earnings.weekCents)} icon="calendar" />
            </View>
            <View style={styles.statsGrid}>
              <StatCard label="Total Trips" value={String(earnings.totalTrips)} icon="navigation" />
              <StatCard label="Avg Fare" value={fmtMoney(avgFare)} icon="tag" />
            </View>

            <View style={[styles.separator, { backgroundColor: colors.border }]} />
            <Text style={[styles.historyTitle, { color: colors.foreground }]}>Trip History</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.tripRow, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius + 2 }]}>
            <View style={[styles.tripIcon, { backgroundColor: colors.accent }]}>
              <Feather name="navigation" size={16} color={colors.primary} />
            </View>
            <View style={styles.tripInfo}>
              <Text style={[styles.tripRoute, { color: colors.foreground }]} numberOfLines={1}>{item.pickup} → {item.dropoff}</Text>
              <Text style={[styles.tripDate, { color: colors.mutedForeground }]}>{item.completedAt ? fmtDate(item.completedAt) : fmtDate(item.createdAt)}</Text>
              <Text style={[styles.tripRider, { color: colors.mutedForeground }]}>Rider: {item.riderName}</Text>
            </View>
            <Text style={[styles.tripFare, { color: colors.primary }]}>{fmtMoney(item.fareCents)}</Text>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="dollar-sign" size={40} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No earnings yet</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Complete your first trip to see your earnings here</Text>
          </View>
        }
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: btmPad }}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 28, fontWeight: '700' as const },
  sub: { fontSize: 14, marginTop: 2, marginBottom: 20 },
  statsGrid: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  statCard: { borderWidth: 1, borderRadius: 10, padding: 16 },
  statValue: { fontSize: 20, fontWeight: '700' as const, marginBottom: 2 },
  statLabel: { fontSize: 12 },
  separator: { height: 1, marginVertical: 20 },
  historyTitle: { fontSize: 17, fontWeight: '700' as const, marginBottom: 12 },
  tripRow: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, padding: 12 },
  tripIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  tripInfo: { flex: 1 },
  tripRoute: { fontSize: 13, fontWeight: '500' as const, marginBottom: 2 },
  tripDate: { fontSize: 11, marginBottom: 1 },
  tripRider: { fontSize: 11 },
  tripFare: { fontSize: 15, fontWeight: '700' as const },
  empty: { alignItems: 'center', paddingTop: 40, gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '600' as const },
  emptyText: { fontSize: 14, textAlign: 'center', maxWidth: 240 },
});
