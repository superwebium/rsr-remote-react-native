import React, { useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { fr as t } from './strings';

function Action({ label, onPress, primary = false }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => [styles.action, primary && styles.primary, pressed && styles.pressed]}>
      <Text style={[styles.actionText, primary && styles.primaryText]}>{label}</Text>
    </Pressable>
  );
}

function Screen() {
  const [intent, setIntent] = useState('dynamic');
  const [settings, setSettings] = useState(false);
  const [message, setMessage] = useState('');
  const simulate = (label) => setMessage(t.simulated + label);
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View><Text style={styles.title}>{t.name}</Text><Text style={styles.muted}>{t.preview}</Text></View>
          <Pressable accessibilityRole="button" onPress={() => setSettings(!settings)} style={styles.smallButton}>
            <Text style={styles.actionText}>{settings ? t.back : t.settings}</Text>
          </Pressable>
        </View>
        <View style={styles.status}><View style={styles.dot} /><Text style={styles.muted}>{t.disconnected}</Text></View>
        {settings ? (
          <View style={styles.section}>
            <Text style={styles.label}>{t.connection}</Text>
            <Text style={styles.muted}>{t.pairing}</Text>
            <Text style={styles.muted}>{t.updates}</Text>
            <Text style={styles.muted}>{t.previewNotice}</Text>
          </View>
        ) : (
          <>
            <View style={styles.section}>
              <Text style={styles.label}>{t.intent}</Text>
              <View style={styles.options}>
                {['frozen', 'dynamic', 'artistic'].map((key) => (
                  <Pressable key={key} accessibilityRole="radio" accessibilityState={{ checked: intent === key }}
                    onPress={() => setIntent(key)} style={[styles.option, intent === key && styles.selected]}>
                    <Text style={[styles.optionText, intent === key && styles.primaryText]}>{t[key]}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <View style={styles.section}>
              <Action label={t.quick} onPress={() => simulate(t.quick)} />
              <Action label={t.advanced} onPress={() => simulate(t.advanced)} />
              <Action label={t.burst} primary onPress={() => simulate(t.burst)} />
              <Text style={styles.muted}>{t.timer}</Text>
              <Text accessibilityLiveRegion="polite" style={styles.notice}>{message || t.demo}</Text>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><Screen /></SafeAreaProvider>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#101319' },
  content: { padding: 22, gap: 24, flexGrow: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { color: '#f5f7fa', fontSize: 32, fontWeight: '800' },
  muted: { color: '#aeb6c6', fontSize: 14, lineHeight: 22 },
  status: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#aeb6c6' },
  section: { gap: 14 },
  label: { color: '#f5f7fa', fontSize: 17, fontWeight: '600' },
  options: { flexDirection: 'row', gap: 6 },
  option: { flex: 1, paddingVertical: 15, borderRadius: 12, backgroundColor: '#242b36', alignItems: 'center' },
  selected: { backgroundColor: '#9ce3d6' },
  optionText: { color: '#f5f7fa', fontSize: 14, fontWeight: '600' },
  action: { padding: 20, borderRadius: 16, backgroundColor: '#242b36', minHeight: 72, justifyContent: 'center', alignItems: 'center' },
  smallButton: { backgroundColor: '#242b36', borderRadius: 12, padding: 12 },
  actionText: { color: '#f5f7fa', fontSize: 16, fontWeight: '700', textAlign: 'center' },
  primary: { backgroundColor: '#9ce3d6', minHeight: 84 },
  primaryText: { color: '#101319' },
  pressed: { opacity: 0.75 },
  notice: { color: '#9ce3d6', fontSize: 14, lineHeight: 21 },
});
