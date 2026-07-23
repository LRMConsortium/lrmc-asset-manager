import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Platform, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/context/AppContext';

function fmtMoney(cents: number) { return `GMD ${(cents / 100).toFixed(0)}`; }

function MenuItem({ icon, label, onPress, danger }: { icon: string; label: string; onPress: () => void; danger?: boolean }) {
  const colors = useColors();
  return (
    <TouchableOpacity onPress={onPress} style={[styles.menuItem, { borderBottomColor: colors.border }]} activeOpacity={0.7}>
      <Feather name={icon as any} size={18} color={danger ? colors.destructive : colors.primary} />
      <Text style={[styles.menuLabel, { color: danger ? colors.destructive : colors.foreground }]}>{label}</Text>
      <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
    </TouchableOpacity>
  );
}

export default function RiderProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, logout, switchMode } = useApp();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const btmPad = Platform.OS === 'web' ? 34 : insets.bottom + 80;

  const initials = (user?.name ?? 'U').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  async function handleLogout() {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: async () => { await logout(); router.replace('/'); } },
    ]);
  }

  async function handleSwitchMode() {
    await switchMode('driver');
    router.replace('/(driver)');
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={{ paddingTop: topPad + 16, paddingBottom: btmPad }}>
      {/* Avatar */}
      <View style={styles.avatarSection}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={[styles.initials, { color: colors.primaryForeground }]}>{initials}</Text>
        </View>
        <Text style={[styles.name, { color: colors.foreground }]}>{user?.name ?? '—'}</Text>
        <Text style={[styles.email, { color: colors.mutedForeground }]}>{user?.email ?? '—'}</Text>
        <View style={[styles.ratingBadge, { backgroundColor: colors.accent, borderRadius: 99 }]}>
          <Feather name="star" size={12} color={colors.secondary} />
          <Text style={[styles.rating, { color: colors.secondary }]}>{(user?.rating ?? 5).toFixed(1)} rating</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={[styles.statsRow, { marginHorizontal: 20, borderRadius: colors.radius + 4 }]}>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.statValue, { color: colors.primary }]}>{fmtMoney(user?.walletCents ?? 0)}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Wallet</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.statValue, { color: colors.primary }]}>{user?.phone ?? '—'}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Phone</Text>
        </View>
      </View>

      {/* Menu */}
      <View style={[styles.menuCard, { backgroundColor: colors.card, borderColor: colors.border, marginHorizontal: 20, borderRadius: colors.radius + 4, marginTop: 20 }]}>
        <MenuItem icon="truck" label="Switch to Driver Mode" onPress={handleSwitchMode} />
        <MenuItem icon="shield" label="Safety Center" onPress={() => Alert.alert('Safety', 'Emergency contacts and trip-sharing features coming soon.')} />
        <MenuItem icon="help-circle" label="Help & FAQ" onPress={() => Alert.alert('Help', 'Visit africalrmc.com/contact for support.')} />
        <MenuItem icon="log-out" label="Sign Out" onPress={handleLogout} danger />
      </View>

      <Text style={[styles.version, { color: colors.mutedForeground }]}>Ususu Rideshare v1.0 · LRMC Consortium</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  avatarSection: { alignItems: 'center', paddingHorizontal: 20, marginBottom: 24 },
  avatar: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  initials: { fontSize: 28, fontWeight: '700' as const },
  name: { fontSize: 22, fontWeight: '700' as const, marginBottom: 2 },
  email: { fontSize: 14, marginBottom: 10 },
  ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 5 },
  rating: { fontSize: 13, fontWeight: '600' as const },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 4, paddingHorizontal: 20 },
  statCard: { flex: 1, borderWidth: 1, borderRadius: 8, padding: 14, alignItems: 'center' },
  statValue: { fontSize: 15, fontWeight: '700' as const, marginBottom: 2 },
  statLabel: { fontSize: 11 },
  menuCard: { borderWidth: 1, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  menuLabel: { flex: 1, fontSize: 15 },
  version: { textAlign: 'center', fontSize: 12, marginTop: 24 },
});
