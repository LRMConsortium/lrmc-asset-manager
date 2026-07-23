import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Platform, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/context/AppContext';
import { useRides } from '@/context/RideContext';

function fmtMoney(cents: number) { return `GMD ${(cents / 100).toFixed(0)}`; }

function MenuItem({ icon, label, onPress, danger }: { icon: string; label: string; onPress: () => void; danger?: boolean }) {
  const colors = useColors();
  return (
    <TouchableOpacity onPress={onPress} style={[styles.menuItem, { borderBottomColor: colors.border }]} activeOpacity={0.7}>
      <Feather name={icon as any} size={18} color={danger ? colors.destructive : colors.secondary} />
      <Text style={[styles.menuLabel, { color: danger ? colors.destructive : colors.foreground }]}>{label}</Text>
      <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
    </TouchableOpacity>
  );
}

export default function DriverProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, logout, switchMode } = useApp();
  const { earnings } = useRides();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const btmPad = Platform.OS === 'web' ? 34 : insets.bottom + 80;

  const initials = (user?.name ?? 'D').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  async function handleLogout() {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: async () => { await logout(); router.replace('/'); } },
    ]);
  }

  async function handleSwitchMode() {
    await switchMode('rider');
    router.replace('/(tabs)');
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.foreground }]} contentContainerStyle={{ paddingTop: topPad + 16, paddingBottom: btmPad }}>
      {/* Avatar */}
      <View style={styles.avatarSection}>
        <View style={[styles.avatar, { backgroundColor: colors.secondary }]}>
          <Text style={[styles.initials, { color: colors.primaryForeground }]}>{initials}</Text>
        </View>
        <Text style={[styles.name, { color: colors.primaryForeground }]}>{user?.name ?? '—'}</Text>
        <Text style={[styles.phone, { color: 'rgba(255,255,255,0.6)' }]}>{user?.phone ?? '—'}</Text>
        <View style={[styles.ratingBadge, { backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 99 }]}>
          <Feather name="star" size={12} color={colors.secondary} />
          <Text style={[styles.rating, { color: colors.secondary }]}>{(user?.rating ?? 5).toFixed(1)} driver rating</Text>
        </View>
        {user?.vehicleInfo && (
          <View style={[styles.vehicleBadge, { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 8 }]}>
            <Feather name="truck" size={13} color="rgba(255,255,255,0.5)" />
            <Text style={[styles.vehicleText, { color: 'rgba(255,255,255,0.6)' }]}>{user.vehicleInfo}</Text>
          </View>
        )}
      </View>

      {/* Stats */}
      <View style={[styles.statsRow]}>
        {[
          { label: 'Today', value: fmtMoney(earnings.todayCents) },
          { label: 'This Week', value: fmtMoney(earnings.weekCents) },
          { label: 'Total Trips', value: String(earnings.totalTrips) },
        ].map((s, i) => (
          <View key={i} style={[styles.statCard, { backgroundColor: 'rgba(255,255,255,0.08)' }]}>
            <Text style={[styles.statValue, { color: colors.secondary }]}>{s.value}</Text>
            <Text style={[styles.statLabel, { color: 'rgba(255,255,255,0.5)' }]}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Menu */}
      <View style={[styles.menuCard, { backgroundColor: colors.card, marginHorizontal: 20, borderRadius: colors.radius + 4, marginTop: 20 }]}>
        <MenuItem icon="map-pin" label="Switch to Rider Mode" onPress={handleSwitchMode} />
        <MenuItem icon="shield" label="Safety & Documents" onPress={() => Alert.alert('Documents', 'Upload your driver documents at africalrmc.com')} />
        <MenuItem icon="help-circle" label="Driver Support" onPress={() => Alert.alert('Support', 'Contact support at africalrmc.com/contact')} />
        <MenuItem icon="log-out" label="Sign Out" onPress={handleLogout} danger />
      </View>

      <Text style={[styles.version, { color: 'rgba(255,255,255,0.25)' }]}>Ususu Driver v1.0 · LRMC Consortium</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  avatarSection: { alignItems: 'center', paddingHorizontal: 20, marginBottom: 24 },
  avatar: { width: 86, height: 86, borderRadius: 43, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  initials: { fontSize: 30, fontWeight: '700' as const },
  name: { fontSize: 22, fontWeight: '700' as const, marginBottom: 2 },
  phone: { fontSize: 14, marginBottom: 10 },
  ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 5, marginBottom: 10 },
  rating: { fontSize: 13, fontWeight: '600' as const },
  vehicleBadge: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 8 },
  vehicleText: { fontSize: 13 },
  statsRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginBottom: 4 },
  statCard: { flex: 1, borderRadius: 10, padding: 14, alignItems: 'center' },
  statValue: { fontSize: 15, fontWeight: '700' as const, marginBottom: 2 },
  statLabel: { fontSize: 11 },
  menuCard: { overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  menuLabel: { flex: 1, fontSize: 15 },
  version: { textAlign: 'center', fontSize: 12, marginTop: 24 },
});
