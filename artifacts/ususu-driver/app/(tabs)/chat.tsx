import React, { useState } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, Platform, KeyboardAvoidingView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/context/AppContext';
import { useRides } from '@/context/RideContext';

interface Message {
  id: string;
  text: string;
  fromSupport: boolean;
  time: string;
}

const SUPPORT_RESPONSES = [
  "Thanks for reaching out! A support agent will be with you shortly.",
  "We're here to help. Could you provide more details?",
  "Your concern has been noted. We typically respond within 30 minutes.",
  "Thank you for your patience. Our team is looking into this.",
];

function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useApp();
  const { activeRide } = useRides();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const btmPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const [messages, setMessages] = useState<Message[]>([
    { id: '0', text: activeRide ? `Hi ${user?.name?.split(' ')[0] ?? 'there'}! Your driver is on the way. Need anything?` : `Hi ${user?.name?.split(' ')[0] ?? 'there'}! How can we help you today?`, fromSupport: true, time: new Date().toISOString() },
  ]);
  const [input, setInput] = useState('');

  function send() {
    if (!input.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const userMsg: Message = { id: Date.now().toString(), text: input.trim(), fromSupport: false, time: new Date().toISOString() };
    setInput('');
    const reply: Message = { id: Date.now().toString() + 'r', text: SUPPORT_RESPONSES[Math.floor(Math.random() * SUPPORT_RESPONSES.length)], fromSupport: true, time: new Date(Date.now() + 1500).toISOString() };
    setMessages(prev => [reply, userMsg, ...prev]);
  }

  return (
    <KeyboardAvoidingView style={[styles.container, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={0}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12, borderBottomColor: colors.border, backgroundColor: colors.card }]}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Feather name="headphones" size={18} color={colors.primaryForeground} />
        </View>
        <View>
          <Text style={[styles.headerName, { color: colors.foreground }]}>{activeRide ? 'Your Driver' : 'Ususu Support'}</Text>
          <Text style={[styles.headerStatus, { color: colors.primary }]}>● Online</Text>
        </View>
      </View>

      {/* Messages (inverted FlatList) */}
      <FlatList
        data={messages}
        keyExtractor={m => m.id}
        inverted
        renderItem={({ item }) => (
          <View style={[styles.msgRow, item.fromSupport ? styles.msgLeft : styles.msgRight]}>
            <View style={[styles.bubble, item.fromSupport ? { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 } : { backgroundColor: colors.primary }]}>
              <Text style={[styles.bubbleText, { color: item.fromSupport ? colors.foreground : colors.primaryForeground }]}>{item.text}</Text>
            </View>
            <Text style={[styles.time, { color: colors.mutedForeground, alignSelf: item.fromSupport ? 'flex-start' : 'flex-end' }]}>{fmtTime(item.time)}</Text>
          </View>
        )}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12 }}
      />

      {/* Input */}
      <View style={[styles.inputRow, { borderTopColor: colors.border, backgroundColor: colors.card, paddingBottom: btmPad + 8 }]}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Type a message…"
          placeholderTextColor={colors.mutedForeground}
          style={[styles.textInput, { backgroundColor: colors.muted, color: colors.foreground, borderRadius: 99 }]}
          returnKeyType="send"
          onSubmitEditing={send}
        />
        <TouchableOpacity onPress={send} style={[styles.sendBtn, { backgroundColor: colors.primary, borderRadius: 99 }]}>
          <Feather name="send" size={18} color={colors.primaryForeground} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingBottom: 14, borderBottomWidth: 1 },
  avatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  headerName: { fontSize: 16, fontWeight: '600' as const },
  headerStatus: { fontSize: 12 },
  msgRow: { marginBottom: 8, maxWidth: '80%' },
  msgLeft: { alignSelf: 'flex-start' },
  msgRight: { alignSelf: 'flex-end' },
  bubble: { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10 },
  bubbleText: { fontSize: 15, lineHeight: 20 },
  time: { fontSize: 10, marginTop: 3, marginHorizontal: 4 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingTop: 10, borderTopWidth: 1 },
  textInput: { flex: 1, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15 },
  sendBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
