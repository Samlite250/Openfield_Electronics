import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Linking, useWindowDimensions } from 'react-native';
import { MapPin, Phone, MessageCircle, ChevronRight } from 'lucide-react-native';
import { supabase } from '../services/supabase';
import { getWebLayout } from '../utils/webLayout';
import { useLanguage } from '../context/LanguageContext';

export default function WebFooter({ navigation }) {
    const { width } = useWindowDimensions();
    const { gutter } = getWebLayout(width);
    const [hotline, setHotline] = useState('+250780112019');
    const [whatsapp, setWhatsapp] = useState('+250780112019');

    useEffect(() => {
        let isSubscribed = true;
        supabase
            .from('platform_settings')
            .select('key, value')
            .in('key', ['supportPhone', 'whatsappNumber'])
            .then(({ data }) => {
                if (isSubscribed && data) {
                    data.forEach(item => {
                        const val = typeof item.value === 'string' ? item.value.replace(/"/g, '') : item.value;
                        if (item.key === 'supportPhone' && val) setHotline(val);
                        if (item.key === 'whatsappNumber' && val) setWhatsapp(val);
                    });
                }
            });
        return () => { isSubscribed = false; };
    }, []);

    const handleWhatsApp = () => {
        let clean = whatsapp.replace(/[^\d+]/g, '');
        if (clean.startsWith('0')) clean = '+250' + clean.slice(1);
        Linking.openURL(`https://wa.me/${clean.replace('+', '')}?text=${encodeURIComponent('Hello Open Field Electronics, I need help.')}`);
    };

    return (
        <View style={styles.footerWrapper}>
            <View style={styles.accentBar} />
            <View style={[styles.footerInner, { paddingHorizontal: gutter }]}>
                <View style={styles.grid}>

                    {/* Brand */}
                    <View style={[styles.col, { flex: 1.5 }]}>
                        <View style={styles.brandRow}>
                            <Image source={require('../../assets/logo.png')} style={styles.logoImg} resizeMode="contain" />
                            <Text style={styles.brandTagline}>Tech & Electronics · Rwanda</Text>
                        </View>
                        <View style={styles.contactGroup}>
                            <View style={styles.contactRow}>
                                <MapPin size={12} color="#60A5FA" />
                                <Text style={styles.contactText}>Gisenyi Main Market & Kigali, Rwanda</Text>
                            </View>
                            <TouchableOpacity style={styles.contactRow} onPress={() => Linking.openURL(`tel:${hotline}`)}>
                                <Phone size={12} color="#60A5FA" />
                                <Text style={[styles.contactText, { color: '#93C5FD' }]}>{hotline}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.contactRow} onPress={handleWhatsApp}>
                                <MessageCircle size={12} color="#4ADE80" />
                                <Text style={[styles.contactText, { color: '#4ADE80' }]}>WhatsApp Us</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Quick Links */}
                    <View style={styles.col}>
                        <Text style={styles.colTitle}>Quick Links</Text>
                        {[
                            { label: 'Home', route: 'Home' },
                            { label: 'All Products', route: 'Search' },
                            { label: 'My Orders', route: 'Orders' },
                            { label: 'Wishlist', route: 'Wishlist' },
                        ].map((link, i) => (
                            <TouchableOpacity key={i} style={styles.linkRow} onPress={() => navigation?.navigate(link.route)}>
                                <ChevronRight size={11} color="#334155" />
                                <Text style={styles.linkText}>{link.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Support */}
                    <View style={styles.col}>
                        <Text style={styles.colTitle}>Support</Text>
                        {[
                            { label: 'Technical services', route: 'Services' },
                            { label: 'Learning centre', route: 'Learning' },
                            { label: 'Compare products', route: 'Compare' },
                            { label: 'Live Chat', route: 'ChatSupport' },
                            { label: 'Help & FAQs', route: 'HelpSupport' },
                        ].map((link, i) => (
                            <TouchableOpacity key={i} style={styles.linkRow} onPress={() => navigation?.navigate(link.route)}>
                                <ChevronRight size={11} color="#334155" />
                                <Text style={styles.linkText}>{link.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View style={styles.bottomBar}>
                    <Text style={styles.copyright}>© 2026 Open Field Electronics. All Rights Reserved.</Text>
                    <Text style={styles.rwandaText}>🇷🇼 Made in Rwanda</Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    footerWrapper: {
        width: '100%',
        backgroundColor: '#0B1120',
        marginTop: 32,
    },
    accentBar: { height: 2, width: '100%', backgroundColor: '#2563EB' },
    footerInner: {
        width: '100%',
        alignSelf: 'center',
        paddingHorizontal: 28,
        paddingTop: 24,
        paddingBottom: 16,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 32,
        paddingBottom: 18,
        borderBottomWidth: 1,
        borderBottomColor: '#1E293B',
    },
    col: { flex: 1, minWidth: 140, gap: 8 },

    brandRow: { flexDirection: 'column', alignItems: 'flex-start', gap: 6 },
    logoImg: { width: 120, height: 33 },
    brandTagline: { fontSize: 10, color: '#60A5FA', fontWeight: '600' },

    contactGroup: { gap: 6 },
    contactRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    contactText: { fontSize: 11, color: '#94A3B8', fontWeight: '500' },

    colTitle: { fontSize: 10, fontWeight: '800', color: '#475569', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 2 },
    linkRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    linkText: { fontSize: 12, color: '#64748B', fontWeight: '500' },

    bottomBar: {
        flexDirection: 'row', flexWrap: 'wrap',
        justifyContent: 'space-between', alignItems: 'center',
        paddingTop: 12, gap: 8,
    },
    copyright: { fontSize: 10, color: '#334155' },
    rwandaText: { fontSize: 10, color: '#475569', fontWeight: '600' },
});

export function CompactFooter({ navigation }) {
    const { t } = useLanguage();
    const { width } = useWindowDimensions();
    const narrow = width < 680;
    const groups = [
        { title: 'Explore', links: [
            { label: 'Home', route: 'Home' },
            { label: 'All products', route: 'Search' },
        ] },
        { title: 'Support', links: [
            { label: 'Technical services', route: 'Services' },
            { label: 'Help & support', route: 'HelpSupport' },
        ] },
    ];

    if (narrow) {
        return (
            <View style={compactStyles.footer}>
                <View style={compactStyles.mobileInner}>
                    <Text style={compactStyles.mobileBrand}>Open Field Electronics</Text>
                    <View style={compactStyles.mobileLinks}>
                        {groups[1].links.map(link => (
                            <TouchableOpacity key={link.route} accessibilityRole="link"
                                onPress={() => navigation?.navigate(link.route)} style={compactStyles.mobileLink}>
                                <Text style={compactStyles.mobileLinkText}>{t(link.route === 'Home' ? 'ui.footer.home' : link.route === 'Search' ? 'ui.footer.products' : link.route === 'Services' ? 'ui.footer.services' : 'ui.footer.help')}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                    <Text style={compactStyles.mobileCopyright}>© {new Date().getFullYear()} Open Field Electronics</Text>
                </View>
            </View>
        );
    }

    return (
        <View style={compactStyles.footer}>
            <View style={[compactStyles.container, { paddingHorizontal: narrow ? 20 : 32 }]}>
                <View style={[compactStyles.main, narrow && compactStyles.stacked]}>
                    <View style={[compactStyles.brandBlock, !narrow && compactStyles.desktopBrand]}>
                        <Text style={compactStyles.brand}>Open Field Electronics</Text>
                        <Text style={compactStyles.description}>{t('ui.footer.description')}</Text>
                    </View>
                    <View style={compactStyles.groups}>
                        {groups.map(group => (
                            <View key={group.title} style={compactStyles.group}>
                                <Text style={compactStyles.heading}>{t(group.title === 'Explore' ? 'ui.footer.explore' : 'ui.footer.support')}</Text>
                                {group.links.map(link => (
                                    <TouchableOpacity key={link.route} accessibilityRole="link"
                                        onPress={() => navigation?.navigate(link.route)} style={compactStyles.link}>
                                        <Text style={compactStyles.linkText}>{t(link.route === 'Home' ? 'ui.footer.home' : link.route === 'Search' ? 'ui.footer.products' : link.route === 'Services' ? 'ui.footer.services' : 'ui.footer.help')}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        ))}
                    </View>
                </View>
                <View style={compactStyles.bottom}>
                    <Text style={compactStyles.copyright}>© {new Date().getFullYear()} Open Field Electronics. {t('ui.footer.copyright')}</Text>
                </View>
            </View>
        </View>
    );
}

const compactStyles = StyleSheet.create({
    mobileInner: { paddingHorizontal: 16, paddingVertical: 10, gap: 2 },
    mobileBrand: { color: '#F8FAFC', fontSize: 14, fontWeight: '700' },
    mobileLinks: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
    mobileLink: { paddingVertical: 6 },
    mobileLinkText: { color: '#CBD5E1', fontSize: 12 },
    mobileCopyright: { color: '#94A3B8', fontSize: 11, lineHeight: 16 },
    footer: {
        width: '100%',
        marginTop: 'auto',
        backgroundColor: '#0B1120',
        borderTopWidth: 2,
        borderTopColor: '#2563EB',
    },
    container: {
        width: '100%',
        maxWidth: 1120,
        alignSelf: 'center',
        paddingTop: 28,
        paddingBottom: 18,
    },
    main: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 24,
        paddingBottom: 22,
    },
    stacked: { flexDirection: 'column', alignItems: 'stretch' },
    brandBlock: { gap: 5 },
    desktopBrand: { flex: 1 },
    brand: { color: '#F8FAFC', fontSize: 19, fontWeight: '700' },
    description: { color: '#94A3B8', fontSize: 13, lineHeight: 19 },
    groups: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, flexShrink: 1 },
    group: { flex: 1, minWidth: 100, gap: 3 },
    heading: { color: '#F8FAFC', fontSize: 14, fontWeight: '700', marginBottom: 4 },
    link: { paddingVertical: 6, alignSelf: 'flex-start' },
    linkText: { color: '#CBD5E1', fontSize: 14, lineHeight: 20 },
    bottom: { borderTopWidth: 1, borderTopColor: '#263449', paddingTop: 14 },
    copyright: { color: '#94A3B8', fontSize: 12, lineHeight: 18 },
});
