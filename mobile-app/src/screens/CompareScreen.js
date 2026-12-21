import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../services/supabase';
import WebLayoutWrapper from '../components/WebLayoutWrapper';

const fields = [
  ['Price', p => p.price == null ? null : 'RWF ' + Number(p.price).toLocaleString()],
  ['Brand', p => p.brand], ['Model', p => p.model],
  ['Storage', p => p.storage_options?.join(', ')], ['Colors', p => p.colors?.join(', ')],
  ['Warranty', p => p.warranty], ['Dimensions', p => p.dimensions],
  ['Weight', p => p.weight ? p.weight + ' g' : null], ['Stock', p => p.stock],

];

export default function CompareScreen({ navigation, route }) {
  const [selected, setSelected] = useState(route.params?.product ? [route.params.product] : []);
  const specFields = [...new Set(selected.flatMap(p => Object.keys(p.specifications || {})))].map(k => [k, p => p.specifications?.[k] == null ? null : String(p.specifications[k])]);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      let q = supabase.from('products').select('*').eq('is_active', true).limit(20);
      if (query.trim()) q = q.ilike('name', '%' + query.trim() + '%');
      const { data, error: err } = await q;
      if (live) { setResults(data || []); setError(err?.message || ''); setLoading(false); }
    }, 300);
    return () => { live = false; clearTimeout(timer); };
  }, [query]);
  return <WebLayoutWrapper navigation={navigation} childScroll showFooter={false} showTrustBadges={false}><SafeAreaView style={s.root}>
    <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      <TouchableOpacity onPress={() => navigation.goBack()}><Text style={s.link}>‹ Back</Text></TouchableOpacity>
      <Text style={s.title}>Compare products</Text><Text>Select up to three products to compare their details.</Text>
      {!!selected.length && <ScrollView horizontal showsHorizontalScrollIndicator>
        <View>
          <View style={s.tableRow}><Text style={s.label}>Product</Text>{selected.map(p => <View key={p.id} style={s.cell}>
            <Text style={s.heading}>{p.name}</Text>
            <TouchableOpacity onPress={() => setSelected(selected.filter(x => x.id !== p.id))}><Text style={s.link}>Remove</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('ProductDetails', { product: p })}><Text style={s.link}>View product</Text></TouchableOpacity>
          </View>)}</View>
          {[...fields, ...specFields].map(([label, get]) => <View key={label} style={s.tableRow}>
            <Text style={s.label}>{label}</Text>{selected.map(p => <Text key={p.id} style={s.cell}>{get(p) ?? '—'}</Text>)}
          </View>)}
        </View>
      </ScrollView>}
      {selected.length < 3 && <>
        <TextInput style={s.input} value={query} onChangeText={setQuery} placeholder="Search products to add" />
        {loading && <ActivityIndicator />}{!!error && <Text>{error}</Text>}
        {results.filter(p => !selected.some(x => x.id === p.id)).map(p => <TouchableOpacity key={p.id} style={s.card} onPress={() => setSelected([...selected, p])}>
          <Text style={s.link}>+ {p.name}</Text><Text>RWF {Number(p.price).toLocaleString()}</Text>
        </TouchableOpacity>)}
      </>}
    </ScrollView>
  </SafeAreaView></WebLayoutWrapper>;
}
const s = StyleSheet.create({
  tableRow: { flexDirection: 'row', borderBottomWidth: 1, borderColor: '#CBD5E1', backgroundColor: '#fff' },
  label: { width: 100, padding: 10, fontWeight: '700' },
  cell: { width: 170, padding: 10, gap: 6 },
  root: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 18, gap: 12, width: '100%', maxWidth: 850, alignSelf: 'center' },
  title: { fontSize: 25, fontWeight: '800', color: '#172033' },
  heading: { fontSize: 18, fontWeight: '700' },
  card: { padding: 15, gap: 7, borderRadius: 12, backgroundColor: '#fff' },
  input: { padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#CBD5E1', backgroundColor: '#fff' },
  link: { color: '#1D4ED8', fontWeight: '700' }
});
