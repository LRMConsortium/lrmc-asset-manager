import React from 'react';
import { View, Text, FlatList, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useRides } from '@/context/RideContext';
import { RideCard } from '@/components/RideCard';

export default function DriverTripsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { rides } = useRides();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const btmPad = Platform.OS === 'web' ? 34 : insets.bottom + 80;

  const completed = rides.filter(r => r.status === 'completed').slice().reverse();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={completed}
        keyExtractor={r => String(r.id)}
        renderItem={({ item }) => <RideCard ride={item} />}
        ListHeaderComponent={
          <View style={[styles.header, { paddingTop: topPad + 16 }]}>
            <Text style={[styles.title, { color: colors.foreground }]}>Completed Trips</Text>
            <Text style={[styles.sub, { color: colors.mutedForeground }]}>{completed.length} trip{completed.length !== 1 ? 's' : ''} total</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="clock" size={40} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No completed trips</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Your trip history will appear here after you complete rides</Text>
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
