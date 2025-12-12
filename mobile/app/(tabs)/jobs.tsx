import React, { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, TouchableOpacity, StatusBar, RefreshControl, Image } from 'react-native';
import { Text, ActivityIndicator, Button, Chip } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../../config';
import { useAuth } from '../../context/AuthContext';

// REALISTIC MOCK DATA
const MOCK_JOBS = [
    {
        id: 1,
        title: 'ICU Registered Nurse',
        hospital: 'Metro General',
        pay: 95,
        requirements: ['ACLS', 'BLS'],
        type: 'Night Shift'
    },
    {
        id: 2,
        title: 'Emergency Room RN',
        hospital: 'City Memorial',
        pay: 115,
        requirements: ['ACLS', 'PALS', 'BLS'],
        type: 'Travel Contract'
    },
    {
        id: 3,
        title: 'Telemetry Nurse',
        hospital: 'Westside Clinic',
        pay: 82,
        requirements: ['BLS'],
        type: 'Per Diem'
    },
    {
        id: 4,
        title: 'Pediatric ICU',
        hospital: 'Childrens Hospital',
        pay: 125,
        requirements: ['PALS', 'NRP'],
        type: 'Specialist'
    }
];

export default function JobsScreen() {
    const [myLicenses, setMyLicenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const { userToken } = useAuth();

    // Fetch the User's "Inventory"
    const fetchMyLicenses = async () => {
        if (!userToken) return;
        try {
            const response = await fetch(`${API_URL}/api/licenses`, {
                headers: { 'Authorization': `Bearer ${userToken}` }
            });
            if (response.ok) {
                const data = await response.json();
                // Normalize names for easier matching (e.g., "ACLS Certification" -> "ACLS")
                setMyLicenses(data.map(L => L.name.toUpperCase()));
            }
        } catch (e) { console.log(e); }
        finally { setLoading(false); setRefreshing(false); }
    };

    useEffect(() => { fetchMyLicenses(); }, [userToken]);
    const onRefresh = useCallback(() => { setRefreshing(true); fetchMyLicenses(); }, []);

    // The Brain: Check if User Qualifies
    const checkMatch = (requirements) => {
        // Basic fuzzy matching: Check if user's license name INCLUDES the requirement
        const missing = requirements.filter(req =>
            !myLicenses.some(userLic => userLic.includes(req.toUpperCase()))
        );
        return missing;
    };

    const renderJob = ({ item }) => {
        const missingReqs = checkMatch(item.requirements);
        const isMatch = missingReqs.length === 0;

        return (
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <View>
                        <Text style={styles.jobTitle}>{item.title}</Text>
                        <Text style={styles.hospital}>{item.hospital}</Text>
                    </View>
                    <View style={styles.payBadge}>
                        <Text style={styles.payText}>${item.pay}/hr</Text>
                    </View>
                </View>

                <View style={styles.reqRow}>
                    {item.requirements.map(req => (
                        <View key={req} style={styles.reqChip}>
                            <Text style={styles.reqText}>{req}</Text>
                        </View>
                    ))}
                </View>

                <View style={styles.divider} />

                <View style={styles.footer}>
                    {isMatch ? (
                        <View style={styles.matchBadge}>
                            <Ionicons name="checkmark-circle" size={18} color="#4CAF50" />
                            <Text style={styles.matchText}>Perfect Match</Text>
                        </View>
                    ) : (
                        <View style={styles.missingBadge}>
                            <Ionicons name="warning" size={18} color="#FF5E62" />
                            <Text style={styles.missingText}>Missing: {missingReqs.join(', ')}</Text>
                        </View>
                    )}

                    <TouchableOpacity style={[styles.applyButton, !isMatch && styles.disabledButton]}>
                        <Text style={styles.applyText}>{isMatch ? 'Quick Apply' : 'View Details'}</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    if (loading) return <View style={styles.center}><ActivityIndicator color="#4776E6" /></View>;

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Opportunities</Text>
                <Text style={styles.headerSubtitle}>Based on your wallet credentials</Text>
            </View>

            <FlatList
                data={MOCK_JOBS}
                renderItem={renderJob}
                keyExtractor={item => item.id.toString()}
                contentContainerStyle={styles.listContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FFF" />}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#121212' },
    header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
    headerTitle: { fontSize: 34, fontWeight: 'bold', color: '#FFFFFF' },
    headerSubtitle: { fontSize: 14, color: '#888', marginTop: 5 },
    listContent: { paddingHorizontal: 20, paddingBottom: 100 },

    card: { backgroundColor: '#1C1C1E', borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: '#333' },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 15 },
    jobTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
    hospital: { fontSize: 14, color: '#888', marginTop: 4 },
    payBadge: { backgroundColor: 'rgba(76, 175, 80, 0.2)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
    payText: { color: '#4CAF50', fontWeight: 'bold' },

    reqRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 15 },
    reqChip: { backgroundColor: '#2C2C2E', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
    reqText: { color: '#BBB', fontSize: 12, fontWeight: '600' },

    divider: { height: 1, backgroundColor: '#333', marginBottom: 15 },

    footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    matchBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    matchText: { color: '#4CAF50', fontWeight: 'bold', fontSize: 14 },
    missingBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    missingText: { color: '#FF5E62', fontWeight: 'bold', fontSize: 12, maxWidth: 150 },

    applyButton: { backgroundColor: '#4776E6', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
    disabledButton: { backgroundColor: '#333' },
    applyText: { color: '#FFF', fontWeight: '600', fontSize: 13 },
});
