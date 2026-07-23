import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Platform, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useApp, UserMode } from '@/context/AppContext';
import { Button } from '@/components/Button';

export default function RegisterScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { register } = useApp();
  const { mode } = useLocalSearchParams<{ mode: UserMode }>();
  const isDriver = mode === 'driver';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [vehicleInfo, setVehicleInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const btmPad = Platform.OS === 'web' ? 34 : insets.bottom;

  async function handleRegister() {
    if (!name.trim() || !phone.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Please fill in all required fields.');
      return;
    }
    if (isDriver && !vehicleInfo.trim()) {
      Alert.alert('Missing vehicle info', 'Please enter your vehicle details.');
      return;
    }
    setLoading(true);
    try {
      await register({ name: name.trim(), email: email.trim(), phone: phone.trim(), password, vehicleInfo: vehicleInfo.trim() || undefined, mode: mode ?? 'rider' });
      router.replace(isDriver ? '/(driver)' : '/(tabs)');
    } catch (e: any) {
      Alert.alert('Registration failed', e.message);
    } finally {
      setLoading(false);
    }
  }

  function Field({ label, value, onChange, placeholder, keyboardType, secure }: any) {
    return (
      <View>
        <Text style={[styles.label, { color: colors.mutedForeground }]}>{label}</Text>
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground}
          keyboardType={keyboardType ?? 'default'}
          secureTextEntry={!!secure}
          autoCapitalize={keyboardType === 'email-address' ? 'none' : 'words'}
          style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground, borderRadius: colors.radius }]}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={[styles.inner, { paddingTop: topPad + 20, paddingBottom: btmPad + 24 }]} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>

        <View style={[styles.modeBadge, { backgroundColor: isDriver ? colors.secondary : colors.primary, borderRadius: 99 }]}>
          <Feather name={isDriver ? 'truck' : 'map-pin'} size={13} color="#fff" />
          <Text style={styles.modeText}>{isDriver ? 'Driver' : 'Rider'} Registration</Text>
        </View>

        <Text style={[styles.heading, { color: colors.foreground }]}>Create account</Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>Join the Ususu community</Text>

        <View style={styles.fields}>
          <Field label="Full Name *" value={name} onChange={setName} placeholder="Fatou Jallow" />
          <Field label="Phone *" value={phone} onChange={setPhone} placeholder="+220 xxx xxxx" keyboardType="phone-pad" />
          <Field label="Email *" value={email} onChange={setEmail} placeholder="you@example.com" keyboardType="email-address" />
          <Field label="Password *" value={password} onChange={setPassword} placeholder="••••••••" secure />
          {isDriver && <Field label="Vehicle Info *" value={vehicleInfo} onChange={setVehicleInfo} placeholder="e.g. Blue Toyota Corolla — ABC 1234" />}
        </View>

        <Button label="Create Account" onPress={handleRegister} loading={loading} size="lg" style={{ marginTop: 8 }} />

        <View style={styles.loginRow}>
          <Text style={[styles.loginText, { color: colors.mutedForeground }]}>Already have an account? </Text>
          <TouchableOpacity onPress={() => router.replace({ pathname: '/(auth)/login', params: { mode } })}>
            <Text style={[styles.loginLink, { color: colors.primary }]}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { paddingHorizontal: 24 },
  back: { marginBottom: 24 },
  modeBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, marginBottom: 16 },
  modeText: { color: '#fff', fontSize: 12, fontWeight: '600' as const },
  heading: { fontSize: 30, fontWeight: '700' as const, marginBottom: 6 },
  sub: { fontSize: 15, marginBottom: 32 },
  fields: { gap: 16, marginBottom: 24 },
  label: { fontSize: 13, fontWeight: '500' as const, marginBottom: 6 },
  input: { borderWidth: 1, paddingHorizontal: 14, paddingVertical: 13, fontSize: 15 },
  loginRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  loginText: { fontSize: 14 },
  loginLink: { fontSize: 14, fontWeight: '600' as const },
});
