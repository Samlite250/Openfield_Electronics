import React from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet, useWindowDimensions, Platform } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';

export const ink = '#142742';
export const muted = '#53657B';
export const blue = '#1856C5';
export const line = '#DCE5EF';

export function FeatureHero({ navigation, eyebrow, title, description, icon: Icon }) {
  const { width } = useWindowDimensions();
  const wide = width >= 760;
  return <View style={styles.hero}>
    <TouchableOpacity accessibilityRole="button" onPress={() => navigation.goBack()} style={styles.back}>
      <ArrowLeft size={16} color="#C6D9FA" /><Text style={styles.backText}>Back</Text>
    </TouchableOpacity>
    <View style={styles.heroRow}>
      <View style={styles.heroCopy}>
        <View style={styles.eyebrowRow}><View style={styles.goldLine} /><Text style={styles.eyebrow}>{eyebrow}</Text></View>
        <Text accessibilityRole="header" style={[styles.title, wide && styles.titleWide]}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
      {wide && <View style={styles.art} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={styles.orbitOuter} /><View style={styles.orbitInner} />
        <View style={styles.artIcon}><Icon size={42} color="#DCEAFF" strokeWidth={1.5} /></View>
        <View style={styles.artDot} />
      </View>}
    </View>
  </View>;
}

export function FeatureTabs({ items, value, onChange }) {
  return <View style={styles.tabs}>{items.map(({label, icon: Icon}) => {
    const active = label === value;
    return <TouchableOpacity key={label} accessibilityRole="tab" accessibilityState={{selected:active}} onPress={() => onChange(label)} style={[styles.tab, active && styles.tabActive]}>
      {Icon && <Icon size={16} color={active ? blue : muted} />}<Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
    </TouchableOpacity>;
  })}</View>;
}

export function FeatureButton({ children, onPress, disabled, secondary = false, icon: Icon }) {
  return <TouchableOpacity accessibilityRole="button" accessibilityState={{disabled:!!disabled}} disabled={disabled} onPress={onPress} style={[styles.button, secondary && styles.secondary, disabled && {opacity:0.55}]}>
    {Icon && <Icon size={17} color={secondary ? blue : '#fff'} />}<Text style={[styles.buttonText, secondary && {color:blue}]}>{children}</Text>
  </TouchableOpacity>;
}

export function Field({ label, hint, multiline, ...props }) {
  return <View style={styles.field}><Text style={styles.label}>{label}</Text>
    <TextInput placeholderTextColor="#708198" multiline={multiline} style={[styles.input, multiline && styles.multiline]} {...props} />
    {!!hint && <Text style={styles.hint}>{hint}</Text>}
  </View>;
}

export function StatusPill({ children }) {
  const tone = children === 'Completed' ? ['#E2F5EA','#19633D'] : children === 'Cancelled' ? ['#FCE8E6','#96352D'] : children === 'Submitted' ? ['#FFF2D7','#80520B'] : ['#E6EFFF','#184DA9'];
  return <View style={[styles.pill,{backgroundColor:tone[0]}]}><View style={[styles.pillDot,{backgroundColor:tone[1]}]} /><Text style={[styles.pillText,{color:tone[1]}]}>{children}</Text></View>;
}

export const featureStyles = StyleSheet.create({
  root: { flex:1, backgroundColor:'#F3F6FA' },
  content: { width:'100%', maxWidth:1120, alignSelf:'center', padding:16, paddingBottom:40, gap:18 },
  card: { backgroundColor:'#fff', borderWidth:1, borderColor:line, borderRadius:18, padding:18, gap:14, ...Platform.select({web:{boxShadow:'0 3px 12px rgba(20,39,66,0.04)'},default:{}}) },
  heading: { fontSize:21, fontWeight:'800', color:ink, letterSpacing:-0.5 },
  subheading: { fontSize:16, fontWeight:'700', color:ink },
  body: { fontSize:14, color:muted, lineHeight:21 },
  label: { fontSize:12, fontWeight:'700', color:muted, letterSpacing:0.5 },
  row: { flexDirection:'row', flexWrap:'wrap', alignItems:'center', gap:10 },
  choice: { borderWidth:1, borderColor:line, borderRadius:12, paddingVertical:10, paddingHorizontal:14, backgroundColor:'#fff' },
  choiceActive: { borderColor:blue, backgroundColor:'#EAF1FF' },
  choiceText: { fontSize:14, color:muted, fontWeight:'600' },
  link: { color:blue, fontSize:14, fontWeight:'700' },
  divider: { height:1, backgroundColor:line },
  error: { color:'#9B312A', backgroundColor:'#FFF0EE', borderRadius:10, padding:12, lineHeight:20 },
  empty: { padding:24, alignItems:'center', gap:10, backgroundColor:'#fff', borderRadius:18, borderWidth:1, borderColor:line },
});

const styles = StyleSheet.create({
  hero: { backgroundColor:'#102C56', borderRadius:22, padding:22, overflow:'hidden', gap:14 },
  back: { flexDirection:'row', alignItems:'center', gap:7, alignSelf:'flex-start', paddingVertical:3 },
  backText: { color:'#C6D9FA', fontSize:13, fontWeight:'600' },
  heroRow: { flexDirection:'row', alignItems:'center', gap:16 },
  heroCopy: { flex:1, gap:8 },
  eyebrowRow: { flexDirection:'row', alignItems:'center', gap:9 },
  goldLine: { width:22, height:3, backgroundColor:'#F4BA42', borderRadius:2 },
  eyebrow: { color:'#F4C768', fontSize:11, letterSpacing:1.5, fontWeight:'800', textTransform:'uppercase' },
  title: { color:'#FFFFFF', fontSize:30, fontWeight:'800', letterSpacing:-1.1 },
  titleWide: { fontSize:40, letterSpacing:-1.6 },
  description: { color:'#D0DDF0', fontSize:15, lineHeight:23, maxWidth:610 },
  art: { width:150, height:122, justifyContent:'center', alignItems:'center' },
  orbitOuter: { position:'absolute', width:118, height:118, borderRadius:59, borderWidth:1, borderColor:'#46658D' },
  orbitInner: { position:'absolute', width:88, height:88, borderRadius:44, borderWidth:1, borderColor:'#6380A5' },
  artIcon: { width:62, height:62, borderRadius:18, alignItems:'center', justifyContent:'center', backgroundColor:'#244878' },
  artDot: { position:'absolute', right:23, top:22, width:9, height:9, borderRadius:5, backgroundColor:'#F4BA42' },
  tabs: { flexDirection:'row', flexWrap:'wrap', gap:5, backgroundColor:'#E5ECF5', borderRadius:14, padding:5, alignSelf:'flex-start' },
  tab: { flexDirection:'row', alignItems:'center', gap:7, paddingVertical:10, paddingHorizontal:13, borderRadius:10 },
  tabActive: { backgroundColor:'#fff', ...Platform.select({web:{boxShadow:'0 2px 6px rgba(20,39,66,0.10)'},default:{}}) },
  tabText: { color:muted, fontWeight:'600', fontSize:14 },
  tabTextActive: { color:blue, fontWeight:'800' },
  button: { flexDirection:'row', gap:8, alignItems:'center', justifyContent:'center', backgroundColor:blue, borderRadius:11, paddingVertical:12, paddingHorizontal:17, alignSelf:'flex-start' },
  secondary: { backgroundColor:'#EAF1FF', borderWidth:1, borderColor:'#C6D8F8' },
  buttonText: { color:'#fff', fontSize:14, fontWeight:'700' },
  field: { gap:6 },
  label: { color:ink, fontSize:14, fontWeight:'700' },
  input: { borderWidth:1, borderColor:line, borderRadius:11, backgroundColor:'#F8FAFD', paddingHorizontal:13, paddingVertical:12, color:ink, fontSize:15 },
  multiline: { minHeight:100, textAlignVertical:'top' },
  hint: { color:muted, fontSize:12, lineHeight:17 },
  pill: { flexDirection:'row', alignItems:'center', alignSelf:'flex-start', gap:6, paddingVertical:5, paddingHorizontal:10, borderRadius:20 },
  pillDot: { width:7, height:7, borderRadius:4 },
  pillText: { fontSize:12, fontWeight:'700' }
});
