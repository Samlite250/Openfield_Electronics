import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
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
  return <Svg width={25} height={27} viewBox="0 0 48 48" accessibilityElementsHidden>
    <Path fill="#4285F4" d="M5 3.5L25.5 24 5 44.5c-1-.9-1.5-2-1.5-3.5V7c0-1.5.5-2.6 1.5-3.5Z" />
    <Path fill="#34A853" d="M5 3.5c1-.9 2.3-1 3.7-.2L34 17.7l-8.5 6.3L5 3.5Z" />
    <Path fill="#EA4335" d="M5 44.5 25.5 24l8.5 6.3L8.7 44.7c-1.4.8-2.7.7-3.7-.2Z" />
    <Path fill="#FBBC04" d="m25.5 24 8.5-6.3 9 5.1c1.8 1 1.8 1.4 0 2.4l-9 5.1-8.5-6.3Z" />
  </Svg>;
}

export default function StoreLinks() {
  return <View style={s.banner}>
    {stores.map(store => <TouchableOpacity key={store.kind} accessibilityRole="link"
      accessibilityLabel={store.name + ', download Android APK'} onPress={downloadApk} style={s.badge}>
      {store.kind === 'play' ? <GooglePlayMark /> : <Ionicons name="logo-apple" size={27} color="#FFFFFF" />}
      <Text style={s.name}>{store.name}</Text>
    </TouchableOpacity>)}
  </View>;
}
const s = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 28,
    paddingVertical: 24,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderColor: '#DCE3EC',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    minHeight: 46,
    minWidth: 140,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#344152',
    backgroundColor: '#142031',
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 22,
  },
});
