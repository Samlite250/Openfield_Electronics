import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Linking, useWindowDimensions } from 'react-native';
import { BookOpen, ChevronDown, ChevronUp, PlayCircle, GraduationCap, Smartphone, Laptop, Headphones, Wrench } from 'lucide-react-native';
import { FeatureHero, FeatureButton, featureStyles as f, blue, line, ink } from '../components/FeatureUI';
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
  const [open, setOpen] = useState(null);
  const { width } = useWindowDimensions();
  const wide = width >= 850;
  const [published, setPublished] = useState([]);
  useEffect(() => {
    let live = true;
    supabase.from('learning_guides').select('*').eq('published', true).order('created_at', { ascending: false }).then(({data}) => { if (live) setPublished(data || []); });
    return () => { live = false; };
  }, []);
  const allGuides = [...published, ...guides];
  const icons = [Smartphone, Laptop, Headphones, Wrench];
  return <WebLayoutWrapper navigation={navigation} childScroll showFooter={false} showTrustBadges={false}><SafeAreaView style={f.root} edges={['top']}><ScrollView contentContainerStyle={f.content}>
    <FeatureHero navigation={navigation} eyebrow="Practical education" title="Learning centre" description="Clear, practical guides to help you set up, use and care for your electronics." icon={BookOpen} />
    <View><Text style={f.heading}>Explore guides</Text><Text style={f.body}>Choose a guide to see its step-by-step instructions.</Text></View>
    <View style={wide && local.grid}>{allGuides.map((g, i) => {
      const Icon = icons[i % icons.length];
      const expanded = open === i;
      return <View key={g.id || g.title} style={[f.card,wide && local.gridItem]}>
        <TouchableOpacity accessibilityRole="button" accessibilityState={{expanded}} onPress={() => setOpen(expanded ? null : i)} style={local.guideHeader}>
          <View style={local.iconBox}><Icon size={23} color={blue} /></View>
          <View style={{flex:1,gap:4}}><Text style={local.category}>{g.category || 'Device essentials'}</Text><Text style={f.subheading}>{g.title}</Text><Text style={f.body}>{g.steps.length} steps</Text></View>
          {expanded ? <ChevronUp size={19} color={blue} /> : <ChevronDown size={19} color={blue} />}
        </TouchableOpacity>
        {expanded && <><View style={f.divider} />{g.steps.map((step,n) => <View key={n} style={local.stepRow}>
          <View style={local.number}><Text style={local.numberText}>{n + 1}</Text></View><Text style={[f.body,{flex:1}]}>{step}</Text>
        </View>)}
        {/^https?:\/\//i.test(g.video_url || '') && <TouchableOpacity accessibilityRole="link" onPress={() => Linking.openURL(g.video_url).catch(() => {})} style={local.video}><PlayCircle size={18} color={blue} /><Text style={f.link}>Watch video</Text></TouchableOpacity>}</>}
      </View>;
    })}</View>
    <View style={local.training}>
      <View style={local.iconBox}><GraduationCap size={24} color={blue} /></View>
      <View style={{flex:1,gap:4}}><Text style={f.subheading}>Need hands-on training?</Text><Text style={f.body}>Arrange a practical session with the service team.</Text></View>
      <FeatureButton secondary onPress={() => navigation.navigate('Services',{type:'Training'})}>Request training</FeatureButton>
    </View>
  </ScrollView></SafeAreaView></WebLayoutWrapper>;
}
const local = StyleSheet.create({
  grid:{flexDirection:'row',flexWrap:'wrap',gap:14,alignItems:'flex-start'},
  gridItem:{width:'48.8%',flexGrow:1},
  guideHeader:{flexDirection:'row',alignItems:'center',gap:12},
  iconBox:{width:46,height:46,borderRadius:13,backgroundColor:'#E8F1FF',alignItems:'center',justifyContent:'center'},
  category:{fontSize:11,fontWeight:'800',letterSpacing:0.8,textTransform:'uppercase',color:blue},
  stepRow:{flexDirection:'row',alignItems:'flex-start',gap:10},
  number:{width:26,height:26,borderRadius:13,backgroundColor:'#E8F1FF',alignItems:'center',justifyContent:'center'},
  numberText:{fontSize:12,fontWeight:'800',color:blue},
  video:{flexDirection:'row',alignItems:'center',gap:8,alignSelf:'flex-start'},
  training:{flexDirection:'row',alignItems:'center',flexWrap:'wrap',gap:14,padding:18,borderRadius:18,borderWidth:1,borderColor:line,backgroundColor:'#EAF2FF'}
});
