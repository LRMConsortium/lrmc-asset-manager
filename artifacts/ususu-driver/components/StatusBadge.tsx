import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { RideStatus } from '@/context/RideContext';

const LABELS: Record<RideStatus, string> = {
  pending: 'Pending',
  accepted: 'Driver Assigned',
  in_progress: 'En Route',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export function StatusBadge({ status }: { status: RideStatus }) {
  const colors = useColors();

  const bg = {
    pending: colors.accent,
    accepted: '#D1FAE5',
    in_progress: '#DBEAFE',
    completed: colors.muted,
    cancelled: '#FEE2E2',
  }[status];

  const fg = {
    pending: colors.secondary,
    accepted: '#065F46',
    in_progress: '#1E40AF',
    completed: colors.mutedForeground,
    cancelled: colors.destructive,
  }[status];

  return (
    <View style={[styles.badge, { backgroundColor: bg, borderRadius: 99 }]}>
      <Text style={[styles.text, { color: fg }]}>{LABELS[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 11,
    fontWeight: '600' as const,
    letterSpacing: 0.3,
  },
});
