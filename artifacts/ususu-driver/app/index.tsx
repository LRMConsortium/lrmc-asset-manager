import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/context/AppContext';

export default function OnboardingScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, mode, isLoading } = useApp();

  useEffect(() => {
    if (!isLoading && user && mode) {
      if (mode === 'driver') router.replace('/(driver)');
      else router.replace('/(tabs)');
    }
  }, [isLoading, user, mode]);

  if (isLoading) return null;

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  function choose(m: 'rider' | 'driver') {
    router.push({ pathname: '/(auth)/login', params: { mode: m } });
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.primary, paddingTop: topPad + 20, paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom + 20 }]}>
      {/* Brand */}
      <View style={styles.brand}>
        <View style={[styles.logoCircle, { backgroundColor: colors.secondary }]}>
          <Feather name="navigation" size={28} color={colors.primary} />
        </View>
        <Text style={[styles.appName, { color: colors.primaryForeground }]}>Ususu</Text>
        <Text style={[styles.tagline, { color: 'rgba(255,255,255,0.7)' }]}>Community Rideshare</Text>
      </View>

      {/* Cards */}
      <View style={styles.cards}>
        <TouchableOpacity style={[styles.card, { backgroundColor: colors.primaryForeground, borderRadius: colors.radius + 8 }]} activeOpacity={0.85} onPress={() => choose('rider')}>
          <View style={[styles.cardIcon, { backgroundColor: colors.accent }]}>
            <Feather name="map-pin" size={26} color={colors.secondary} />
          </View>
          <View style={styles.cardText}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>I'm a Rider</Text>
            <Text style={[styles.cardDesc, { color: colors.mutedForeground }]}>Book a ride across the community</Text>
          </View>
          <Feather name="chevron-right" size={20} color={colors.mutedForeground} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.card, { backgroundColor: colors.secondary, borderRadius: colors.radius + 8 }]} activeOpacity={0.85} onPress={() => choose('driver')}>
          <View style={[styles.cardIcon, { backgroundColor: 'rgba(0,0,0,0.15)' }]}>
            <Feather name="truck" size={26} color={colors.primaryForeground} />
          </View>
          <View style={styles.cardText}>
            <Text style={[styles.cardTitle, { color: colors.primaryForeground }]}>I'm a Driver</Text>
            <Text style={[styles.cardDesc, { color: 'rgba(255,255,255,0.75)' }]}>Earn with every trip you complete</Text>
          </View>
          <Feather name="chevron-right" size={20} color="rgba(255,255,255,0.75)" />
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <Text style={[styles.footer, { color: 'rgba(255,255,255,0.5)' }]}>Powered by LRMC Consortium</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
  },
  brand: {
    alignItems: 'center',
    gap: 10,
    paddingTop: 40,
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  appName: {
    fontSize: 42,
    fontWeight: '700' as const,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 16,
    letterSpacing: 0.5,
  },
  cards: {
    gap: 16,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 16,
  },
  cardIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    marginBottom: 2,
  },
  cardDesc: {
    fontSize: 13,
    lineHeight: 18,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    marginBottom: 8,
  },
});
