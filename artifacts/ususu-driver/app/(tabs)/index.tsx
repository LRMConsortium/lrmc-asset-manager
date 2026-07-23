import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Platform, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/context/AppContext';
import { useRides, PaymentMethod } from '@/context/RideContext';
import { Button } from '@/components/Button';
import { StatusBadge } from '@/components/StatusBadge';

const PAYMENT_OPTIONS: { id: PaymentMethod; label: string; icon: string }[] = [
  { id: 'wallet', label: 'Wallet', icon: 'credit-card' },
  { id: 'card', label: 'Card', icon: 'credit-card' },
  { id: 'cash', label: 'Cash', icon: 'dollar-sign' },
];

function fmtMoney(cents: number) {
  return `GMD ${(cents / 100).toFixed(0)}`;
}

export default function RiderHomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useApp();
  const { activeRide, bookRide, cancelRide, pendingRides } = useRides();

  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>('wallet');
  const [loading, setLoading] = useState(false);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const btmPad = Platform.OS === 'web' ? 34 : insets.bottom + 80;

  const estimatedFare = pickup && dropoff ? Math.floor((pickup.length + dropoff.length) * 1200 + 15000) : 0;

  async function handleBook() {
    if (!pickup.trim() || !dropoff.trim()) {
      Alert.alert('Missing locations', 'Please enter both pickup and dropoff locations.');
      return;
    }
    if (!user) return;
    setLoading(true);
    try {
      await bookRide(pickup.trim(), dropoff.trim(), estimatedFare, payment, user.id, user.name);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Ride Requested!', 'A driver will be assigned shortly.');
      setPickup('');
      setDropoff('');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={{ paddingTop: topPad + 16, paddingBottom: btmPad }} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.mutedForeground }]}>Good {getTimeOfDay()}</Text>
            <Text style={[styles.name, { color: colors.foreground }]}>{user?.name?.split(' ')[0] ?? 'Rider'}</Text>
          </View>
          <View style={[styles.walletBadge, { backgroundColor: colors.accent, borderRadius: 99 }]}>
            <Feather name="credit-card" size={14} color={colors.secondary} />
            <Text style={[styles.walletText, { color: colors.secondary }]}>{fmtMoney(user?.walletCents ?? 0)}</Text>
          </View>
        </View>

        {/* Active Ride Banner */}
        {activeRide && (
          <View style={[styles.activeBanner, { backgroundColor: colors.card, borderColor: colors.primary, borderRadius: colors.radius + 4 }]}>
            <View style={styles.activeBannerTop}>
              <Text style={[styles.activeBannerTitle, { color: colors.primary }]}>Active Ride</Text>
              <StatusBadge status={activeRide.status} />
            </View>
            <Text style={[styles.activeBannerRoute, { color: colors.foreground }]}>{activeRide.pickup} → {activeRide.dropoff}</Text>
            {activeRide.driverName && (
              <Text style={[styles.activeBannerDriver, { color: colors.mutedForeground }]}>Driver: {activeRide.driverName}</Text>
            )}
            {activeRide.status === 'pending' && (
              <TouchableOpacity onPress={() => cancelRide(activeRide.id)} style={styles.cancelBtn}>
                <Text style={[styles.cancelText, { color: colors.destructive }]}>Cancel Ride</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Pending mine */}
        {!activeRide && pendingRides.filter(r => r.riderId === user?.id).length > 0 && (
          <View style={[styles.activeBanner, { backgroundColor: colors.accent, borderColor: colors.secondary, borderRadius: colors.radius + 4 }]}>
            <Text style={[styles.activeBannerTitle, { color: colors.secondary }]}>Looking for a driver…</Text>
            <Text style={[styles.activeBannerDriver, { color: colors.mutedForeground }]}>Your ride request is live. A driver will accept shortly.</Text>
          </View>
        )}

        {/* Booking Card */}
        {!activeRide && (
          <View style={[styles.bookCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius + 4 }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Book a Ride</Text>

            {/* Pickup */}
            <View style={[styles.locationRow, { borderColor: colors.border }]}>
              <View style={[styles.locationDot, { backgroundColor: colors.primary }]} />
              <TextInput
                value={pickup}
                onChangeText={setPickup}
                placeholder="Pickup location"
                placeholderTextColor={colors.mutedForeground}
                style={[styles.locationInput, { color: colors.foreground }]}
              />
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            {/* Dropoff */}
            <View style={[styles.locationRow, { borderColor: colors.border }]}>
              <View style={[styles.locationDotEnd, { borderColor: colors.destructive }]} />
              <TextInput
                value={dropoff}
                onChangeText={setDropoff}
                placeholder="Dropoff location"
                placeholderTextColor={colors.mutedForeground}
                style={[styles.locationInput, { color: colors.foreground }]}
              />
            </View>

            {/* Fare estimate */}
            {estimatedFare > 0 && (
              <View style={[styles.fareRow, { backgroundColor: colors.accent, borderRadius: colors.radius }]}>
                <Feather name="tag" size={14} color={colors.secondary} />
                <Text style={[styles.fareText, { color: colors.secondary }]}>Estimated fare: {fmtMoney(estimatedFare)}</Text>
              </View>
            )}

            {/* Payment method */}
            <Text style={[styles.paymentLabel, { color: colors.mutedForeground }]}>Payment method</Text>
            <View style={styles.paymentRow}>
              {PAYMENT_OPTIONS.map(opt => (
                <TouchableOpacity
                  key={opt.id}
                  onPress={() => setPayment(opt.id)}
                  style={[styles.paymentOpt, { backgroundColor: payment === opt.id ? colors.primary : colors.muted, borderRadius: colors.radius }]}
                >
                  <Feather name={opt.icon as any} size={14} color={payment === opt.id ? '#fff' : colors.mutedForeground} />
                  <Text style={[styles.paymentOptText, { color: payment === opt.id ? '#fff' : colors.mutedForeground }]}>{opt.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Button label="Request Ususu Ride" onPress={handleBook} loading={loading} size="lg" style={{ marginTop: 8 }} />
          </View>
        )}

        {/* Quick tips */}
        <View style={[styles.tipsCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius + 4 }]}>
          <Text style={[styles.tipsTitle, { color: colors.foreground }]}>Tips for a great ride</Text>
          {[
            { icon: 'map-pin', text: 'Be precise with your pickup location' },
            { icon: 'clock', text: 'Drivers arrive within 5–10 minutes' },
            { icon: 'shield', text: 'Always verify the driver before entering' },
          ].map((tip, i) => (
            <View key={i} style={styles.tipRow}>
              <Feather name={tip.icon as any} size={14} color={colors.primary} />
              <Text style={[styles.tipText, { color: colors.mutedForeground }]}>{tip.text}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: 20, marginBottom: 20 },
  greeting: { fontSize: 13 },
  name: { fontSize: 24, fontWeight: '700' as const },
  walletBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 7 },
  walletText: { fontSize: 13, fontWeight: '600' as const },
  activeBanner: { marginHorizontal: 20, marginBottom: 16, borderWidth: 1.5, padding: 16 },
  activeBannerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  activeBannerTitle: { fontSize: 14, fontWeight: '700' as const },
  activeBannerRoute: { fontSize: 15, fontWeight: '500' as const, marginBottom: 4 },
  activeBannerDriver: { fontSize: 13 },
  cancelBtn: { marginTop: 12 },
  cancelText: { fontSize: 13, fontWeight: '600' as const },
  bookCard: { marginHorizontal: 20, marginBottom: 16, borderWidth: 1, padding: 16 },
  sectionTitle: { fontSize: 17, fontWeight: '700' as const, marginBottom: 16 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  locationDot: { width: 10, height: 10, borderRadius: 5 },
  locationDotEnd: { width: 10, height: 10, borderRadius: 5, borderWidth: 2, backgroundColor: 'transparent' },
  locationInput: { flex: 1, fontSize: 15, paddingVertical: 10 },
  divider: { height: 1, marginLeft: 22, marginVertical: 2 },
  fareRow: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, marginTop: 12, marginBottom: 8 },
  fareText: { fontSize: 14, fontWeight: '600' as const },
  paymentLabel: { fontSize: 12, fontWeight: '500' as const, marginTop: 12, marginBottom: 8 },
  paymentRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  paymentOpt: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10 },
  paymentOptText: { fontSize: 12, fontWeight: '600' as const },
  tipsCard: { marginHorizontal: 20, borderWidth: 1, padding: 16, gap: 10 },
  tipsTitle: { fontSize: 14, fontWeight: '700' as const, marginBottom: 4 },
  tipRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tipText: { fontSize: 13, flex: 1 },
});
