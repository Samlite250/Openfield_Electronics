import { useLanguage } from '../context/LanguageContext';
import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../services/supabase';
import WebLayoutWrapper from '../components/WebLayoutWrapper';

const types = ['Installation', 'Configuration', 'Repair', 'Maintenance', 'Training', 'Warranty claim'];

export default function ServicesScreen({ navigation, route }) {
  const { t: translate } = useLanguage();
  const { user } = useAuth();
  const initial = route.params || {};
  const [tab, setTab] = useState((initial.device || initial.type) ? 'Request' : 'My requests');
  const [type, setType] = useState(initial.type || types[0]);
  const [device, setDevice] = useState(initial.device || '');
  const [link, setLink] = useState(initial);
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [requests, setRequests] = useState([]);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [rating, setRating] = useState({});
  const [feedback, setFeedback] = useState({});

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    const cacheKey = '@OpenFieldElectronics_services_' + user.id;
    let cached = null;
    try {
      const raw = await AsyncStorage.getItem(cacheKey);
      if (raw) {
        cached = JSON.parse(raw);
        setRequests(cached.requests || []);
        setDevices(cached.devices || []);
      }
    } catch {}
    try {
      const [r, o] = await Promise.all([
        supabase.from('service_requests').select('id,device_name,service_type,description,status,created_at,appointment_date,quote_amount,rating,feedback,technicians(name, specialty)').eq('user_id', user.id).order('created_at', { ascending: false }),
        supabase.from('orders').select('id, delivered_at, created_at, order_items(id, product_id, product_name, quantity, products(*))').eq('user_id', user.id).eq('status', 'delivered').order('created_at', { ascending: false })
      ]);
      if (r.error) throw r.error;
      if (o.error) throw o.error;
      const nextRequests = r.data || [];
      const nextDevices = (o.data || []).flatMap(order => (order.order_items || []).map(item => ({ ...item, order_id: order.id, purchased: order.delivered_at || order.created_at })));
      setRequests(nextRequests); setDevices(nextDevices);
      AsyncStorage.setItem(cacheKey, JSON.stringify({ requests: nextRequests, devices: nextDevices })).catch(() => {});
    } catch (e) { setError(cached ? 'Showing saved records. Refresh when connected for the latest updates.' : (e.message || 'Could not load service records.')); }
    finally { setLoading(false); }
  }, [user]);
  useEffect(() => { load(); }, [load]);

  async function submit() {
    if (!device.trim() || !description.trim()) { setError('Enter a device name and describe the service needed.'); return; }
    if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date)) {
      setError('Enter a valid preferred date as YYYY-MM-DD.'); return;
    }
    setBusy(true);
    const linked = link.device === device ? link : {};
    const { error: failure } = await supabase.from('service_requests').insert({
      user_id: user.id, device_name: device.trim(), service_type: type, description: description.trim(),
      preferred_date: date || null, order_id: linked.orderId || null, product_id: linked.productId || null
    });
    setBusy(false);
    if (failure) { setError(failure.message); return; }
    setDevice(''); setLink({}); setDescription(''); setDate(''); setTab('My requests'); navigation.setParams({ device: undefined, orderId: undefined, productId: undefined }); load();
  }

  async function saveFeedback(id) {
    if (!rating[id]) { setError('Choose a rating first.'); return; }
    setBusy(true);
    const { error: failure } = await supabase.from('service_requests').update({ rating: rating[id], feedback: feedback[id] || null }).eq('id', id).eq('user_id', user.id);
    setBusy(false);
    if (failure) { setError(failure.message); return; }
    load();
  }

  return <WebLayoutWrapper navigation={navigation} childScroll showFooter={false} showTrustBadges={false}>
    <SafeAreaView style={s.root}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Text style={s.link}>‹ Back</Text></TouchableOpacity>
        <Text style={s.title}>{translate('ui.phrases.technical_services')}</Text>
      </View>
      {!user ? <View style={s.card}><Text>Sign in to request and track services.</Text><TouchableOpacity style={s.button} onPress={() => navigation.navigate('Login', { returnTo: 'Services' })}><Text style={s.white}>Sign in</Text></TouchableOpacity></View> :
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <View style={s.row}>{['My requests', 'Request', 'My devices'].map(t => <TouchableOpacity key={t} onPress={() => { setTab(t); setError(''); }} style={[s.chip, tab === t && s.selected]}><Text style={tab === t && s.white}>{translate('ui.phrases.' + t.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''), { defaultValue: t })}</Text></TouchableOpacity>)}</View>
        {!!error && <Text style={s.error}>{error}</Text>}
        <TouchableOpacity onPress={load}><Text style={s.link}>Refresh records</Text></TouchableOpacity>
        {loading && <ActivityIndicator />}
        {tab === 'Request' && <View style={s.card}>
          <Text style={s.heading}>{translate('ui.phrases.request_a_service')}</Text>
          <Text>{translate('ui.phrases.service_type')}</Text>
          <View style={s.row}>{types.map(t => <TouchableOpacity key={t} onPress={() => setType(t)} style={[s.chip, type === t && s.selected]}><Text style={type === t && s.white}>{translate('ui.phrases.' + t.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''), { defaultValue: t })}</Text></TouchableOpacity>)}</View>
          <TextInput style={s.input} placeholder={translate('ui.phrases.device_or_product')} value={device} onChangeText={setDevice} />
          <TextInput style={[s.input, s.multiline]} placeholder={translate('ui.phrases.describe_the_assistance_you_need')} value={description} onChangeText={setDescription} multiline />
          <TextInput style={s.input} placeholder={translate('ui.phrases.preferred_date')} value={date} onChangeText={setDate} />
          <TouchableOpacity style={s.button} disabled={busy} onPress={submit}><Text style={s.white}>{busy ? translate('ui.phrases.submitting') : translate('ui.phrases.submit_request')}</Text></TouchableOpacity>
        </View>}
        {tab === 'My requests' && <>
          {!loading && !requests.length && <Text>{translate('ui.phrases.no_requests_yet')}</Text>}
          <TouchableOpacity style={s.button} onPress={() => setTab('Request')}><Text style={s.white}>{translate('ui.phrases.new_request')}</Text></TouchableOpacity>
          {requests.map(r => <View key={r.id} style={s.card}>
            <Text style={s.heading}>{r.service_type} · {r.device_name}</Text>
            <Text style={s.link}>{translate('ui.phrases.' + (r.status || '').toLowerCase().replace(/ /g, '_'), { defaultValue: r.status })}</Text>
            {r.status !== 'Cancelled' && <Text>{['Submitted','Assigned','Scheduled','In progress','Completed'].map((step, index, steps) => (index <= steps.indexOf(r.status) ? '● ' : '○ ') + step).join('  ›  ')}</Text>}
            <Text>{r.description}</Text>
            <Text>Submitted {new Date(r.created_at).toLocaleDateString()}</Text>
            {!!r.technicians?.name && <Text>Technician: {r.technicians.name}</Text>}
            {!!r.appointment_date && <Text>Appointment: {r.appointment_date}</Text>}
            {r.quote_amount != null && <Text>Estimated cost: {r.quote_amount} RWF</Text>}
            {r.status === 'Completed' && (r.rating ? <Text>Rating: {r.rating}/5</Text> : <>
              <Text>{translate('ui.phrases.rate_your_experience')}</Text>
              <View style={s.row}>{[1,2,3,4,5].map(n => <TouchableOpacity key={n} style={[s.chip, rating[r.id] === n && s.selected]} onPress={() => setRating({ ...rating, [r.id]: n })}><Text style={rating[r.id] === n && s.white}>{n}</Text></TouchableOpacity>)}</View>
              <TextInput style={s.input} placeholder={translate('ui.phrases.optional_comments')} value={feedback[r.id] || ''} onChangeText={v => setFeedback({ ...feedback, [r.id]: v })} />
              <TouchableOpacity style={s.button} disabled={busy} onPress={() => saveFeedback(r.id)}><Text style={s.white}>{translate('ui.phrases.save_feedback')}</Text></TouchableOpacity>
            </>)}
          </View>)}
        </>}
        {tab === 'My devices' && <>
          {!loading && !devices.length && <Text>{translate('ui.phrases.no_delivered_devices_yet')}</Text>}
          {devices.map(d => <View key={d.id} style={s.card}>
            <Text style={s.heading}>{d.product_name}</Text>
            <Text>Purchased {new Date(d.purchased).toLocaleDateString()} · Qty {d.quantity}</Text>
            <Text>Catalog warranty: {d.products?.warranty || 'Contact the store for coverage details'}</Text>
            {d.products?.warranty_months > 0 && <Text>Estimated warranty end: {(() => { const end = new Date(d.purchased); end.setMonth(end.getMonth() + Number(d.products.warranty_months)); return end.toLocaleDateString(); })()} (confirm coverage with the store)</Text>}
            <TouchableOpacity style={s.button} onPress={() => { setDevice(d.product_name); setLink({device: d.product_name, orderId: d.order_id, productId: d.product_id}); setType('Warranty claim'); setTab('Request'); setError(''); }}><Text style={s.white}>{translate('ui.phrases.warranty_claim')}</Text></TouchableOpacity>
          </View>)}
        </>}
        <TouchableOpacity onPress={() => navigation.navigate('Learning')}><Text style={s.link}>{translate('ui.phrases.explore_guides')}</Text></TouchableOpacity>
      </ScrollView>}
    </SafeAreaView>
  </WebLayoutWrapper>;
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { padding: 16, gap: 8, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: '800', color: '#172033' },
  heading: { fontSize: 18, fontWeight: '700', color: '#172033' },
  content: { padding: 16, gap: 14, alignSelf: 'center', width: '100%', maxWidth: 850 },
  card: { padding: 16, gap: 12, backgroundColor: '#fff', borderRadius: 14, margin: 4 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingVertical: 9, paddingHorizontal: 13, borderRadius: 18, backgroundColor: '#E2E8F0' },
  selected: { backgroundColor: '#2563EB' },
  input: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 10, padding: 12, backgroundColor: '#fff', color: '#172033' },
  multiline: { minHeight: 90, textAlignVertical: 'top' },
  button: { padding: 13, borderRadius: 10, backgroundColor: '#2563EB', alignItems: 'center' },
  white: { color: '#fff', fontWeight: '700' },
  link: { color: '#1D4ED8', fontWeight: '700' },
  error: { color: '#B91C1C' }
});
