import React, { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, TouchableOpacity, StatusBar, RefreshControl, ScrollView, Alert } from 'react-native';
import { Text, ActivityIndicator, FAB, Searchbar } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { API_URL } from '../config';
import AddLicenseModal from './AddLicenseModal';
import { useAuth } from '../context/AuthContext';

// 1. UPDATE HEADER TO ACCEPT "onExport" PROP
const WalletHeader = ({ searchQuery, setSearchQuery, filterStatus, setFilterStatus, totalActive, onExport }) => (
    <View style={styles.staticHeader}>
        <View style={styles.topRow}>
            <View>
                <Text style={styles.headerTitle}>My Wallet</Text>
                <Text style={styles.headerSubtitle}>Total Active: {totalActive}</Text>
            </View>
            {/* SHARE BUTTON */}
            <TouchableOpacity style={styles.shareButton} onPress={onExport}>
                <Ionicons name="share-outline" size={24} color="#4776E6" />
            </TouchableOpacity>
        </View>

        <Searchbar
            placeholder="Search licenses..."
            onChangeText={setSearchQuery}
            value={searchQuery}
            style={styles.searchBar}
            inputStyle={{ color: '#FFF' }}
            iconColor="#888"
            placeholderTextColor="#666"
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipContainer}>
            {['All', 'Active', 'Expiring Soon', 'Expired'].map(status => (
                <TouchableOpacity
                    key={status}
                    onPress={() => setFilterStatus(status)}
                    style={[styles.chip, filterStatus === status && styles.chipActive]}
                >
                    <Text style={[styles.chipText, filterStatus === status && styles.chipTextActive]}>{status}</Text>
                </TouchableOpacity>
            ))}
        </ScrollView>
    </View>
);

export default function LicenseList() {
    const [licenses, setLicenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');

    const router = useRouter();
    const { userToken } = useAuth();

    const fetchLicenses = async () => {
        if (!userToken) return;
        try {
            const response = await fetch(`${API_URL}/api/licenses`, {
                headers: { 'Authorization': `Bearer ${userToken}` }
            });
            if (response.ok) setLicenses(await response.json());
        } catch (error) { console.log('Network error'); }
        finally { setLoading(false); setRefreshing(false); }
    };

    useEffect(() => { if (userToken) fetchLicenses(); }, [userToken]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchLicenses();
    }, [userToken]);

    // 2. THE EXPORT LOGIC
    const handleExport = async () => {
        if (!userToken) return;
        try {
            Alert.alert("Generating PDF", "Please wait...");

            const fileUri = FileSystem.documentDirectory + 'credentials.pdf';

            // Download with Auth Headers
            const downloadRes = await FileSystem.downloadAsync(
                `${API_URL}/api/export`,
                fileUri,
                {
                    headers: { 'Authorization': `Bearer ${userToken}` }
                }
            );

            if (downloadRes.status === 200) {
                // Open Share Sheet
                await Sharing.shareAsync(fileUri);
            } else {
                Alert.alert("Error", "Could not generate PDF. Server returned " + downloadRes.status);
            }
        } catch (error) {
            Alert.alert("Error", "Export failed: " + error.message);
        }
    };

    const filteredLicenses = licenses.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.provider.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = filterStatus === 'All' || item.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    const calculateDaysLeft = (dateString) => {
        const diff = new Date(dateString) - new Date();
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
    };

    const getCardGradient = (status) => {
        if (status === 'Expiring Soon') return ['#FF9966', '#FF5E62'];
        if (status === 'Expired') return ['#EB3349', '#F45C43'];
        return ['#4776E6', '#8E54E9'];
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* 3. PASS THE FUNCTION DOWN */}
            <WalletHeader
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                filterStatus={filterStatus}
                setFilterStatus={setFilterStatus}
                totalActive={licenses.filter(l => l.status === 'Active').length}
                onExport={handleExport}
            />

            <FlatList
                data={filteredLicenses}
                keyExtractor={item => item.id.toString()}
                contentContainerStyle={styles.listContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FFF" />}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        activeOpacity={0.9}
                        onPress={() => router.push({ pathname: '/license-detail', params: { license: JSON.stringify(item) } })}
                    >
                        <LinearGradient
                            colors={getCardGradient(item.status)}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.card}
                        >
                            <View style={styles.cardHeader}>
                                <Text style={styles.providerText}>{item.provider.toUpperCase()}</Text>
                                <Ionicons name="shield-checkmark" size={20} color="rgba(255,255,255,0.8)" />
                            </View>
                            <View style={styles.cardBody}>
                                <Text style={styles.licenseName} numberOfLines={2}>{item.name}</Text>
                            </View>
                            <View style={styles.cardFooter}>
                                <Text style={styles.value}>Expires: {item.expiration_date}</Text>
                                <View style={{ alignItems: 'flex-end' }}>
                                    <Text style={styles.daysLarge}>{calculateDaysLeft(item.expiration_date)}</Text>
                                    <Text style={styles.daysLabel}>Days Left</Text>
                                </View>
                            </View>
                        </LinearGradient>
                    </TouchableOpacity>
                )}
            />

            <FAB style={styles.fab} icon="plus" color="white" onPress={() => setModalVisible(true)} />

            <AddLicenseModal
                visible={modalVisible}
                onDismiss={() => setModalVisible(false)}
                onSave={() => { setModalVisible(false); onRefresh(); }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    staticHeader: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 10, backgroundColor: '#121212' },
    topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
    headerTitle: { fontSize: 34, fontWeight: 'bold', color: '#FFFFFF' },
    headerSubtitle: { fontSize: 16, color: '#888888', marginTop: 5, marginBottom: 20 },
    shareButton: { backgroundColor: '#1C1C1E', padding: 10, borderRadius: 50, marginBottom: 15 },
    searchBar: { backgroundColor: '#1C1C1E', borderRadius: 10, marginBottom: 15, elevation: 0 },
    chipContainer: { flexDirection: 'row', marginBottom: 10 },
    chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#1C1C1E', marginRight: 10, borderWidth: 1, borderColor: '#333' },
    chipActive: { backgroundColor: '#4776E6', borderColor: '#4776E6' },
    chipText: { color: '#888', fontWeight: '600' },
    chipTextActive: { color: '#FFF' },
    listContent: { paddingHorizontal: 20, paddingBottom: 100 },
    card: { borderRadius: 20, padding: 24, marginBottom: 20, height: 200, justifyContent: 'space-between', elevation: 10 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    providerText: { color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: '700', letterSpacing: 1 },
    cardBody: { justifyContent: 'center' },
    licenseName: { fontSize: 28, fontWeight: 'bold', color: '#FFF', width: '80%' },
    cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
    value: { color: '#FFF', fontSize: 16, fontWeight: '600' },
    daysLarge: { fontSize: 32, fontWeight: 'bold', color: '#FFF' },
    daysLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: -4 },
    fab: { position: 'absolute', margin: 20, right: 0, bottom: 110, backgroundColor: '#4776E6', borderRadius: 50, zIndex: 9999 },
});
