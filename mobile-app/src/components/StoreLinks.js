import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

const APK_URL = '/downloads/OpenFieldElectronics-v6.apk';
const stores = [
  { name: 'Google Play', kind: 'play' },
  { name: 'App Store', kind: 'apple' }
];

function downloadApk() {
  const link = document.createElement('a');
  link.href = APK_URL;
  link.download = 'OpenFieldElectronics-v6.apk';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function GooglePlayMark() {
  return <Svg width={31} height={34} viewBox="0 0 48 48" accessibilityElementsHidden>
    <Path fill="#4285F4" d="M5 3.5L25.5 24 5 44.5c-1-.9-1.5-2-1.5-3.5V7c0-1.5.5-2.6 1.5-3.5Z" />
    <Path fill="#34A853" d="M5 3.5c1-.9 2.3-1 3.7-.2L34 17.7l-8.5 6.3L5 3.5Z" />
    <Path fill="#EA4335" d="M5 44.5 25.5 24l8.5 6.3L8.7 44.7c-1.4.8-2.7.7-3.7-.2Z" />
    <Path fill="#FBBC04" d="m25.5 24 8.5-6.3 9 5.1c1.8 1 1.8 1.4 0 2.4l-9 5.1-8.5-6.3Z" />
  </Svg>;
}

export default function StoreLinks() {
  const { width } = useWindowDimensions();
  const narrow = width < 560;
  return <View style={[s.banner, narrow && s.bannerNarrow]}>
    <View style={s.copy}><Text style={s.title}>Open Field Electronics on mobile</Text>
      <Text style={s.subtitle}>Both buttons download the Android APK. iPhone and iPad cannot install APK files.</Text></View>
    <View style={[s.links, narrow && s.linksNarrow]}>{stores.map(store => <TouchableOpacity key={store.kind} accessibilityRole="link"
      accessibilityLabel={store.name + ' button, download Android APK'} onPress={downloadApk} style={[s.badge, narrow && s.badgeNarrow]}>
      {store.kind === 'play' ? <GooglePlayMark /> : <Ionicons name="logo-apple" size={32} color="#FFFFFF" />}
      <View><Text style={s.caption}>Download Android APK</Text><Text style={s.name}>{store.name}</Text></View>
    </TouchableOpacity>)}</View>
  </View>;
}
const s = StyleSheet.create({
  banner:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:14,marginBottom:16,padding:16,borderRadius:16,backgroundColor:'#EFF6FF',borderWidth:1,borderColor:'#C8DAF5'},
  bannerNarrow:{flexDirection:'column',alignItems:'stretch',marginHorizontal:12},
  copy:{flex:1,minWidth:160,gap:3},
  title:{fontSize:17,fontWeight:'800',color:'#18365E'},
  subtitle:{fontSize:13,color:'#4B6079'},
  links:{flexDirection:'row',flexWrap:'wrap',gap:9},
  linksNarrow:{width:'100%'},
  badgeNarrow:{flexGrow:1,minWidth:125},
  badge:{flexDirection:'row',alignItems:'center',gap:10,backgroundColor:'#101820',borderWidth:1,borderColor:'#344351',borderRadius:10,paddingHorizontal:13,paddingVertical:8,minWidth:150},
  caption:{fontSize:10,fontWeight:'600',color:'#D9E3EE'},
  name:{fontSize:17,fontWeight:'700',color:'#FFFFFF',lineHeight:21}
});
