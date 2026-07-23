import React from 'react';
import { View, Text, FlatList, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/context/AppContext';
import { useRides } from '@/context/RideContext';
import { RideCard } from '@/components/RideCard';

export default function RiderTripsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useApp();
  const { myRides } = useRides();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const btmPad = Platform.OS === 'web' ? 34 : insets.bottom + 80;

  const rides = user ? myRides(user.id) : [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={rides}
        keyExtractor={r => r.id}
        renderItem={({ item }) => <RideCard ride={item} />}
        ListHeaderComponent={
          <View style={[styles.header, { paddingTop: topPad + 16 }]}>
            <Text style={[styles.title, { color: colors.foreground }]}>My Trips</Text>
            <Text style={[styles.sub, { color: colors.mutedForeground }]}>{rides.length} ride{rides.length !== 1 ? 's' : ''}</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="navigation" size={40} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No trips yet</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Book your first Ususu ride from the Ride tab</Text>
          </View>
        }
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: btmPad }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { marginBottom: 20 },
  title: { fontSize: 28, fontWeight: '700' as const },
  sub: { fontSize: 14, marginTop: 2 },
  empty: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '600' as const },
  emptyText: { fontSize: 14, textAlign: 'center', maxWidth: 240 },
});
