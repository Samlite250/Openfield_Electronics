import { useLanguage } from '../context/LanguageContext';
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../services/supabase';
import WebLayoutWrapper from '../components/WebLayoutWrapper';

const guides = [
  { title: 'Set up a new smartphone', steps: ['Charge the phone and turn it on.', 'Choose your language and connect to Wi-Fi.', 'Sign in to your device account and follow the setup prompts.', 'Install system updates from Settings when available.'] },
  { title: 'Set up a laptop', steps: ['Connect the charger and start the laptop.', 'Choose your region and connect to Wi-Fi.', 'Complete the operating system setup.', 'Check Settings for available updates.'] },
  { title: 'Connect Bluetooth headphones', steps: ['Charge the headphones and put them in pairing mode using the manufacturer instructions.', 'Open Bluetooth settings on your device.', 'Select the headphones from the available devices list.', 'Play audio at a comfortable volume to confirm the connection.'] },
  { title: 'Care for your electronics', steps: ['Follow the manufacturer care instructions.', 'Keep devices dry and away from excessive heat.', 'Use a dry soft cloth for routine exterior cleaning.', 'Contact the store if a device needs repair.'] }
];
export default function LearningScreen({ navigation }) {
  const { t: translate } = useLanguage();
  const [open, setOpen] = useState(null);
  const [published, setPublished] = useState([]);
  useEffect(() => {
    let live = true;
    supabase.from('learning_guides').select('*').eq('published', true).order('created_at', { ascending: false }).then(({data}) => { if (live) setPublished(data || []); });
    return () => { live = false; };
  }, []);
  const allGuides = [...published, ...guides];
  return <WebLayoutWrapper navigation={navigation} childScroll showFooter={false} showTrustBadges={false}><SafeAreaView style={s.root}><ScrollView contentContainerStyle={s.content}>
    <TouchableOpacity onPress={() => navigation.goBack()}><Text style={s.link}>‹ Back</Text></TouchableOpacity>
    <Text style={s.title}>{translate('ui.phrases.learning_centre')}</Text><Text>{translate('ui.phrases.clear_practical_guides_to_help_you_set_up_use_and_care_for_your_electronics')}</Text>
    {allGuides.map((g, i) => <View key={g.title} style={s.card}>
      <TouchableOpacity onPress={() => setOpen(open === i ? null : i)}><Text style={s.heading}>{guides.includes(g) ? translate("ui.phrases." + g.title.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""), { defaultValue: g.title }) : g.title} {open === i ? '−' : '+'}</Text></TouchableOpacity>
      {open === i && g.steps.map((step, n) => <Text key={n}>{n + 1}. {guides.includes(g) ? translate("ui.phrases." + step.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""), { defaultValue: step }) : step}</Text>)}
      {open === i && /^https?:\/\//i.test(g.video_url || '') && <TouchableOpacity onPress={() => Linking.openURL(g.video_url).catch(() => {})}><Text style={s.link}>{translate('ui.phrases.watch_video')}</Text></TouchableOpacity>}
    </View>)}
    <TouchableOpacity onPress={() => navigation.navigate('Services', { type: 'Training' })}><Text style={s.link}>{translate('ui.phrases.request_training')}</Text></TouchableOpacity>
  </ScrollView></SafeAreaView></WebLayoutWrapper>;
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 18, gap: 14, width: '100%', maxWidth: 850, alignSelf: 'center' },
  title: { fontSize: 25, fontWeight: '800', color: '#172033' },
  heading: { fontSize: 18, fontWeight: '700' },
  card: { padding: 16, gap: 10, borderRadius: 12, backgroundColor: '#fff' },
  link: { color: '#1D4ED8', fontWeight: '700' }
});
