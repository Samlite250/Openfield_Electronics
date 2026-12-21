import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, useWindowDimensions } from 'react-native';
import { Wrench, ClipboardList, Package, Plus, RefreshCw, CalendarDays, UserRound, ShieldCheck, BookOpen, Check, CircleHelp } from 'lucide-react-native';
import { FeatureHero, FeatureTabs, FeatureButton, Field, StatusPill, featureStyles as f, blue, muted, line } from '../components/FeatureUI';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../services/supabase';
import WebLayoutWrapper from '../components/WebLayoutWrapper';

const types = ['Installation', 'Configuration', 'Repair', 'Maintenance', 'Training', 'Warranty claim'];

export default function ServicesScreen({ navigation, route }) {
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const wide = width >= 850;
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

  const tabs = [{label:'My requests',icon:ClipboardList},{label:'Request',icon:Plus},{label:'My devices',icon:Package}];
  const progress = ['Submitted','Assigned','Scheduled','In progress','Completed'];
  return <WebLayoutWrapper navigation={navigation} childScroll showFooter={false} showTrustBadges={false}>
    <SafeAreaView style={f.root} edges={['top']}>
      <ScrollView contentContainerStyle={f.content} keyboardShouldPersistTaps="handled">
        <FeatureHero navigation={navigation} eyebrow="After-sales care" title="Technical services" description="Request expert assistance, follow your service progress and keep your device records in one place." icon={Wrench} />
        {!user ? <View style={f.card}>
          <Text style={f.heading}>Your service workspace</Text><Text style={f.body}>Sign in to request assistance and view your devices.</Text>
          <FeatureButton onPress={() => navigation.navigate('Login', { returnTo: 'Services' })}>Sign in</FeatureButton>
        </View> : <>
          <View style={f.row}>
            <FeatureTabs items={tabs} value={tab} onChange={t => { setTab(t); setError(''); }} />
            <TouchableOpacity accessibilityRole="button" onPress={load} style={local.refresh}><RefreshCw size={15} color={blue} /><Text style={f.link}>Refresh</Text></TouchableOpacity>
          </View>
          {!!error && <Text accessibilityRole="alert" style={f.error}>{error}</Text>}
          {loading && <ActivityIndicator color={blue} />}
          {tab === 'Request' && <View style={f.card}>
            <Text style={f.heading}>Request a service</Text>
            <Text style={f.body}>Tell us what your device needs. The team can then arrange the next step.</Text>
            <Text style={f.label}>SERVICE TYPE</Text>
            <View style={f.row}>{types.map(t => <TouchableOpacity key={t} accessibilityRole="button" accessibilityState={{selected:type === t}} onPress={() => setType(t)} style={[f.choice, type === t && f.choiceActive]}><Text style={[f.choiceText, type === t && {color:blue}]}>{t}</Text></TouchableOpacity>)}</View>
            <View style={f.divider} />
            <Field label="Device or product" placeholder="e.g. Samsung Galaxy phone" value={device} onChangeText={setDevice} />
            <Field label="What do you need?" placeholder="Describe the assistance you need" value={description} onChangeText={setDescription} multiline />
            <Field label="Preferred date" hint="Optional · YYYY-MM-DD" placeholder="2026-12-30" value={date} onChangeText={setDate} />
            <FeatureButton icon={Plus} disabled={busy} onPress={submit}>{busy ? 'Submitting…' : 'Submit request'}</FeatureButton>
          </View>}
          {tab === 'My requests' && <>
            <View style={local.sectionHead}><View><Text style={f.heading}>Service history</Text><Text style={f.body}>Track appointments and updates from the team.</Text></View>
              <FeatureButton icon={Plus} onPress={() => setTab('Request')}>New request</FeatureButton>
            </View>
            {!loading && !requests.length && <View style={f.empty}><CircleHelp size={34} color={blue} /><Text style={f.subheading}>No requests yet</Text><Text style={f.body}>Your submitted requests will appear here.</Text></View>}
            <View style={wide && local.grid}>{requests.map(r => <View key={r.id} style={[f.card, wide && local.gridItem]}>
              <View style={local.sectionHead}><View style={local.iconBox}><Wrench size={20} color={blue} /></View><StatusPill>{r.status}</StatusPill></View>
              <View><Text style={f.subheading}>{r.service_type}</Text><Text style={f.heading}>{r.device_name}</Text></View>
              <Text style={f.body}>{r.description}</Text>
              <View style={f.divider} />
              {r.status !== 'Cancelled' && <View style={local.progress}>{progress.map((step, index) => {
                const reached = index <= progress.indexOf(r.status);
                return <View key={step} style={local.step}><View style={[local.stepDot,reached && {backgroundColor:blue}]}>{reached && <Check size={10} color="#fff" />}</View><Text style={[local.stepText,reached && {color:blue}]}>{step}</Text></View>;
              })}</View>}
              <View style={local.meta}><CalendarDays size={15} color={muted} /><Text style={f.body}>Submitted {new Date(r.created_at).toLocaleDateString()}</Text></View>
              {!!r.technicians?.name && <View style={local.meta}><UserRound size={15} color={muted} /><Text style={f.body}>{r.technicians.name}</Text></View>}
              {!!r.appointment_date && <Text style={f.body}>Appointment · {r.appointment_date}</Text>}
              {r.quote_amount != null && <Text style={f.subheading}>Estimated cost · RWF {Number(r.quote_amount).toLocaleString()}</Text>}
              {r.status === 'Completed' && (r.rating ? <Text style={f.body}>Your rating · {r.rating}/5</Text> : <>
                <Text style={f.subheading}>Rate your experience</Text>
                <View style={f.row}>{[1,2,3,4,5].map(n => <TouchableOpacity key={n} accessibilityRole="button" onPress={() => setRating({...rating,[r.id]:n})} style={[f.choice,rating[r.id] === n && f.choiceActive]}><Text style={f.choiceText}>{n}</Text></TouchableOpacity>)}</View>
                <Field label="Feedback" placeholder="Optional comments" value={feedback[r.id] || ''} onChangeText={v => setFeedback({...feedback,[r.id]:v})} />
                <FeatureButton disabled={busy} onPress={() => saveFeedback(r.id)}>Save feedback</FeatureButton>
              </>)}
            </View>)}</View>
          </>}
          {tab === 'My devices' && <>
            <View><Text style={f.heading}>Purchased devices</Text><Text style={f.body}>Review your delivered purchases and available warranty details.</Text></View>
            {!loading && !devices.length && <View style={f.empty}><Package size={34} color={blue} /><Text style={f.subheading}>No delivered devices yet</Text><Text style={f.body}>Delivered purchases will appear here.</Text></View>}
            <View style={wide && local.grid}>{devices.map(d => <View key={d.id} style={[f.card,wide && local.gridItem]}>
              <View style={local.iconBox}><Package size={20} color={blue} /></View>
              <Text style={f.heading}>{d.product_name}</Text>
              <Text style={f.body}>Purchased {new Date(d.purchased).toLocaleDateString()} · Qty {d.quantity}</Text>
              <View style={f.divider} />
              <View style={local.meta}><ShieldCheck size={18} color={blue} /><Text style={f.subheading}>Warranty coverage</Text></View>
              <Text style={f.body}>{d.products?.warranty || 'Contact the store for coverage details.'}</Text>
              {d.products?.warranty_months > 0 && <Text style={f.body}>Estimated end: {(() => { const end = new Date(d.purchased); end.setMonth(end.getMonth() + Number(d.products.warranty_months)); return end.toLocaleDateString(); })()} · Confirm with the store</Text>}
              <FeatureButton secondary icon={ShieldCheck} onPress={() => { setDevice(d.product_name); setLink({device:d.product_name,orderId:d.order_id,productId:d.product_id}); setType('Warranty claim'); setTab('Request'); setError(''); }}>Request warranty support</FeatureButton>
            </View>)}</View>
          </>}
          <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('Learning')} style={local.learn}><BookOpen size={19} color={blue} /><Text style={f.link}>Explore the learning centre</Text></TouchableOpacity>
        </>}
      </ScrollView>
    </SafeAreaView>
  </WebLayoutWrapper>;
}

const local = StyleSheet.create({
  sectionHead: {flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12},
  refresh: {flexDirection:'row',alignItems:'center',gap:6,padding:10},
  grid: {flexDirection:'row',flexWrap:'wrap',gap:14},
  gridItem: {width:'48.8%',flexGrow:1},
  iconBox: {width:42,height:42,borderRadius:12,backgroundColor:'#EAF1FF',alignItems:'center',justifyContent:'center'},
  meta: {flexDirection:'row',alignItems:'center',gap:8},
  progress: {flexDirection:'row',flexWrap:'wrap',gap:10},
  step: {flexDirection:'row',alignItems:'center',gap:5},
  stepDot: {width:15,height:15,borderRadius:8,borderWidth:1,borderColor:line,alignItems:'center',justifyContent:'center'},
  stepText: {fontSize:11,fontWeight:'700',color:muted},
  learn: {flexDirection:'row',alignItems:'center',gap:10,padding:14,backgroundColor:'#EAF1FF',borderRadius:14}
});
