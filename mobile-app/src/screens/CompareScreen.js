import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Image } from 'react-native';
import { Columns3, Plus, X, Package, Search } from 'lucide-react-native';
import { FeatureHero, Field, featureStyles as f, blue, line, ink } from '../components/FeatureUI';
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
  const available = results.filter(p => !selected.some(x => x.id === p.id));
  return <WebLayoutWrapper navigation={navigation} childScroll showFooter={false} showTrustBadges={false}><SafeAreaView style={f.root} edges={['top']}>
    <ScrollView contentContainerStyle={f.content} keyboardShouldPersistTaps="handled">
      <FeatureHero navigation={navigation} eyebrow="Product selection" title="Compare products" description="Review prices, specifications and warranty details side by side. Add up to three products." icon={Columns3} />
      <View style={local.sectionHead}><View><Text style={f.heading}>Comparison board</Text><Text style={f.body}>{selected.length} of 3 products selected</Text></View></View>
      {!!selected.length && <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={local.boardWrap}>
        <View style={local.board}>
          <View style={local.tableRow}>
            <View style={local.labelCell}><Text style={f.label}>PRODUCT</Text></View>
            {selected.map(p => <View key={p.id} style={local.productCell}>
              {p.images?.[0] ? <Image source={{uri:p.images[0]}} style={local.image} resizeMode="contain" /> : <View style={local.image}><Package size={28} color={blue} /></View>}
              <Text style={f.subheading} numberOfLines={3}>{p.name}</Text>
              <TouchableOpacity onPress={() => navigation.navigate('ProductDetails',{product:p})}><Text style={f.link}>View product</Text></TouchableOpacity>
              <TouchableOpacity accessibilityRole="button" accessibilityLabel={'Remove ' + p.name} onPress={() => setSelected(selected.filter(x => x.id !== p.id))} style={local.remove}><X size={14} color="#8C3941" /><Text style={local.removeText}>Remove</Text></TouchableOpacity>
            </View>)}
          </View>
          {[...fields, ...specFields].map(([label, get],i) => <View key={label + i} style={[local.tableRow,i % 2 === 0 && local.alt]}>
            <View style={local.labelCell}><Text style={local.labelText}>{label}</Text></View>
            {selected.map(p => <View key={p.id} style={local.valueCell}><Text style={local.valueText}>{get(p) ?? '—'}</Text></View>)}
          </View>)}
        </View>
      </ScrollView>}
      {!selected.length && <View style={f.empty}><Columns3 size={32} color={blue} /><Text style={f.subheading}>Your comparison board is empty</Text><Text style={f.body}>Choose a product below to get started.</Text></View>}
      {selected.length < 3 && <View style={f.card}>
        <View style={local.sectionHead}><Search size={20} color={blue} /><Text style={f.heading}>Find a product</Text></View>
        <Field label="Search catalogue" placeholder="Search by product name" value={query} onChangeText={setQuery} />
        {loading && <ActivityIndicator color={blue} />}{!!error && <Text style={f.error}>{error}</Text>}
        {!loading && !error && !available.length && <Text style={f.body}>No matching products found.</Text>}
        {available.map(p => <TouchableOpacity key={p.id} accessibilityRole="button" onPress={() => setSelected([...selected,p])} style={local.result}>
          {p.images?.[0] ? <Image source={{uri:p.images[0]}} style={local.thumb} resizeMode="contain" /> : <View style={local.thumb}><Package size={20} color={blue} /></View>}
          <View style={{flex:1,gap:3}}><Text style={f.subheading}>{p.name}</Text><Text style={f.body}>RWF {Number(p.price).toLocaleString()}</Text></View>
          <View style={local.add}><Plus size={17} color={blue} /><Text style={f.link}>Add</Text></View>
        </TouchableOpacity>)}
      </View>}
    </ScrollView>
  </SafeAreaView></WebLayoutWrapper>;
}
const local = StyleSheet.create({
  sectionHead:{flexDirection:'row',alignItems:'center',gap:10},
  boardWrap:{paddingBottom:4},
  board:{backgroundColor:'#fff',borderWidth:1,borderColor:line,borderRadius:18,overflow:'hidden'},
  tableRow:{flexDirection:'row',borderBottomWidth:1,borderColor:line},
  labelCell:{width:112,padding:13,justifyContent:'center',backgroundColor:'#EDF3FA'},
  labelText:{fontSize:13,fontWeight:'700',color:ink},
  productCell:{width:175,padding:12,gap:8,borderLeftWidth:1,borderColor:line},
  image:{height:100,width:'100%',backgroundColor:'#F3F7FC',borderRadius:12,alignItems:'center',justifyContent:'center'},
  valueCell:{width:175,padding:13,borderLeftWidth:1,borderColor:line},
  valueText:{fontSize:14,color:ink,lineHeight:20},
  alt:{backgroundColor:'#F8FAFD'},
  remove:{flexDirection:'row',alignItems:'center',gap:4},
  removeText:{color:'#8C3941',fontSize:12,fontWeight:'600'},
  result:{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:10,borderBottomWidth:1,borderColor:line},
  thumb:{width:54,height:54,borderRadius:10,backgroundColor:'#F0F5FB',alignItems:'center',justifyContent:'center'},
  add:{flexDirection:'row',alignItems:'center',gap:4,padding:8,backgroundColor:'#EAF1FF',borderRadius:9}
});
