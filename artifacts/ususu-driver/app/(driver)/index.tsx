import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Platform, Switch, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/context/AppContext';
import { useRides } from '@/context/RideContext';
import { Button } from '@/components/Button';

function fmtMoney(cents: number) { return `GMD ${(cents / 100).toFixed(0)}`; }

export default function DriverHomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useApp();
  const { isOnline, setOnline, pendingRides, activeRide, acceptRide, declineRide, startTrip, completeTrip, earnings } = useRides();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const btmPad = Platform.OS === 'web' ? 34 : insets.bottom + 80;

  function toggleOnline() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setOnline(!isOnline);
  }

  async function handleAccept(rideId: string) {
    if (!user) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await acceptRide(rideId, user.name);
  }

  async function handleDecline(rideId: string) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    await declineRide(rideId);
  }

  const nextRide = pendingRides[0];

  return (
    <View style={[styles.container, { backgroundColor: isOnline ? colors.foreground : colors.background }]}>
      <ScrollView contentContainerStyle={{ paddingTop: topPad + 16, paddingBottom: btmPad }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: isOnline ? 'rgba(255,255,255,0.6)' : colors.mutedForeground }]}>Welcome back</Text>
            <Text style={[styles.name, { color: isOnline ? colors.primaryForeground : colors.foreground }]}>{user?.name?.split(' ')[0] ?? 'Driver'}</Text>
          </View>
          <View style={[styles.earningsBadge, { backgroundColor: isOnline ? 'rgba(255,255,255,0.1)' : colors.accent, borderRadius: 99 }]}>
            <Feather name="dollar-sign" size={13} color={isOnline ? colors.secondary : colors.secondary} />
            <Text style={[styles.earningsText, { color: colors.secondary }]}>{fmtMoney(earnings.todayCents)} today</Text>
          </View>
        </View>

        {/* Online Toggle */}
        <View style={[styles.toggleCard, { backgroundColor: isOnline ? 'rgba(255,255,255,0.08)' : colors.card, borderColor: isOnline ? 'rgba(255,255,255,0.15)' : colors.border, borderRadius: colors.radius + 8 }]}>
          <View>
            <Text style={[styles.toggleTitle, { color: isOnline ? colors.primaryForeground : colors.foreground }]}>{isOnline ? 'You are Online' : 'You are Offline'}</Text>
            <Text style={[styles.toggleSub, { color: isOnline ? 'rgba(255,255,255,0.6)' : colors.mutedForeground }]}>{isOnline ? 'Receiving ride requests' : 'Go online to start earning'}</Text>
          </View>
          <Switch
            value={isOnline}
            onValueChange={toggleOnline}
            trackColor={{ false: colors.muted, true: colors.secondary }}
            thumbColor={colors.primaryForeground}
          />
        </View>

        {/* Active Trip */}
        {activeRide && (
          <View style={[styles.activeCard, { backgroundColor: colors.primary, borderRadius: colors.radius + 8 }]}>
            <Text style={[styles.activeTitle, { color: colors.primaryForeground }]}>
              {activeRide.status === 'accepted' ? '📍 Go to Pickup' : '🚗 Trip in Progress'}
            </Text>
            <View style={styles.routeRow}>
              <Feather name="map-pin" size={14} color="rgba(255,255,255,0.7)" />
              <Text style={[styles.routeText, { color: colors.primaryForeground }]}>{activeRide.pickup}</Text>
            </View>
            <View style={styles.routeRow}>
              <Feather name="flag" size={14} color={colors.secondary} />
              <Text style={[styles.routeText, { color: colors.primaryForeground }]}>{activeRide.dropoff}</Text>
            </View>
            <View style={[styles.fareRow2, { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: colors.radius }]}>
              <Text style={[styles.fareAmount, { color: colors.secondary }]}>{fmtMoney(activeRide.fareCents)}</Text>
              <Text style={[styles.farePayment, { color: 'rgba(255,255,255,0.7)' }]}>via {activeRide.paymentMethod}</Text>
            </View>
            {activeRide.status === 'accepted' && (
              <Button label="Start Trip" onPress={() => startTrip(activeRide.id)} style={{ marginTop: 12, backgroundColor: colors.secondary }} size="lg" />
            )}
            {activeRide.status === 'in_progress' && (
              <Button label="Complete Trip" onPress={() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); completeTrip(activeRide.id); }} style={{ marginTop: 12, backgroundColor: colors.secondary }} size="lg" />
            )}
          </View>
        )}

        {/* Incoming Request */}
        {!activeRide && isOnline && nextRide && (
          <View style={[styles.requestCard, { backgroundColor: colors.card, borderColor: colors.secondary, borderRadius: colors.radius + 8 }]}>
            <View style={[styles.requestBadge, { backgroundColor: colors.secondary, borderRadius: 99 }]}>
              <Text style={styles.requestBadgeText}>New Request</Text>
            </View>
            <View style={styles.routeRow}>
              <Feather name="map-pin" size={14} color={colors.primary} />
              <Text style={[styles.requestLocation, { color: colors.foreground }]}>{nextRide.pickup}</Text>
            </View>
            <View style={styles.routeRow}>
              <Feather name="flag" size={14} color={colors.destructive} />
              <Text style={[styles.requestLocation, { color: colors.foreground }]}>{nextRide.dropoff}</Text>
            </View>
            <View style={[styles.fareRow2, { backgroundColor: colors.accent, borderRadius: colors.radius }]}>
              <Text style={[styles.fareAmount, { color: colors.secondary }]}>{fmtMoney(nextRide.fareCents)}</Text>
              <Text style={[styles.farePayment, { color: colors.mutedForeground }]}>via {nextRide.paymentMethod}</Text>
            </View>
            <Text style={[styles.riderName, { color: colors.mutedForeground }]}>Rider: {nextRide.riderName}</Text>
            <View style={styles.actionRow}>
              <Button label="Decline" onPress={() => handleDecline(nextRide.id)} variant="ghost" style={{ flex: 1 }} />
              <Button label="Accept" onPress={() => handleAccept(nextRide.id)} style={{ flex: 1 }} />
            </View>
          </View>
        )}

        {/* Idle State */}
        {!activeRide && (!isOnline || !nextRide) && (
          <View style={[styles.idleCard, { backgroundColor: isOnline ? 'rgba(255,255,255,0.05)' : colors.muted, borderRadius: colors.radius + 8 }]}>
            <Feather name={isOnline ? 'radio' : 'moon'} size={36} color={isOnline ? colors.secondary : colors.mutedForeground} />
            <Text style={[styles.idleTitle, { color: isOnline ? colors.primaryForeground : colors.mutedForeground }]}>{isOnline ? 'Waiting for requests…' : 'Go online to earn'}</Text>
            <Text style={[styles.idleSub, { color: isOnline ? 'rgba(255,255,255,0.5)' : colors.mutedForeground }]}>{isOnline ? 'Requests will appear here automatically' : 'Toggle the switch above to start receiving rides'}</Text>
          </View>
        )}

        {/* Vehicle Info */}
        {user?.vehicleInfo && (
          <View style={[styles.vehicleCard, { backgroundColor: isOnline ? 'rgba(255,255,255,0.06)' : colors.card, borderColor: isOnline ? 'rgba(255,255,255,0.1)' : colors.border, borderRadius: colors.radius + 4 }]}>
            <Feather name="truck" size={16} color={isOnline ? 'rgba(255,255,255,0.5)' : colors.mutedForeground} />
            <Text style={[styles.vehicleText, { color: isOnline ? 'rgba(255,255,255,0.6)' : colors.mutedForeground }]}>{user.vehicleInfo}</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: 20, marginBottom: 20 },
  greeting: { fontSize: 13 },
  name: { fontSize: 24, fontWeight: '700' as const },
  earningsBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 7 },
  earningsText: { fontSize: 13, fontWeight: '600' as const },
  toggleCard: { marginHorizontal: 20, marginBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 18, borderWidth: 1 },
  toggleTitle: { fontSize: 17, fontWeight: '700' as const, marginBottom: 2 },
  toggleSub: { fontSize: 13 },
  activeCard: { marginHorizontal: 20, marginBottom: 16, padding: 18 },
  activeTitle: { fontSize: 15, fontWeight: '700' as const, marginBottom: 12 },
  routeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  routeText: { fontSize: 14, flex: 1 },
  fareRow2: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, marginTop: 8 },
  fareAmount: { fontSize: 18, fontWeight: '700' as const },
  farePayment: { fontSize: 13 },
  requestCard: { marginHorizontal: 20, marginBottom: 16, borderWidth: 1.5, padding: 18 },
  requestBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, marginBottom: 12 },
  requestBadgeText: { color: '#fff', fontSize: 11, fontWeight: '700' as const },
  requestLocation: { fontSize: 15, fontWeight: '500' as const, flex: 1 },
  riderName: { fontSize: 13, marginTop: 8, marginBottom: 12 },
  actionRow: { flexDirection: 'row', gap: 12 },
  idleCard: { marginHorizontal: 20, marginBottom: 16, alignItems: 'center', padding: 40, gap: 10 },
  idleTitle: { fontSize: 16, fontWeight: '600' as const },
  idleSub: { fontSize: 13, textAlign: 'center', maxWidth: 240 },
  vehicleCard: { marginHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderWidth: 1 },
  vehicleText: { fontSize: 13 },
});
