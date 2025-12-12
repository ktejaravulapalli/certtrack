import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import { Text, Button } from 'react-native-paper';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Calendar from 'expo-calendar';
import { API_URL } from '../config';

export default function LicenseDetail() {
    const { license } = useLocalSearchParams();
    const router = useRouter();

    // Parse the stringified object passed from the list
    const item = license ? JSON.parse(license) : null;

    if (!item) return <View style={styles.container}><Text>No Data</Text></View>;

    const getGradient = (status) => {
        if (status === 'Expiring Soon') return ['#FF9966', '#FF5E62'];
        if (status === 'Expired') return ['#EB3349', '#F45C43'];
        return ['#4776E6', '#8E54E9'];
    };

    // THIS WAS MISSING
    const getStatusColor = (status) => {
        if (status === 'Expiring Soon') return '#FF9966';
        if (status === 'Expired') return '#EB3349';
        return '#4CAF50';
    };

    async function getDefaultCalendarSource() {
        const defaultCalendar = await Calendar.getDefaultCalendarAsync();
        return defaultCalendar.source;
    }

    const handleAddToCalendar = async () => {
        try {
            const { status } = await Calendar.requestCalendarPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission needed', 'Calendar permission is required to save reminders.');
                return;
            }

            // Get or create a calendar
            let defaultCalendarSource;
            let calendarId;

            if (Platform.OS === 'ios') {
                const defaultCalendar = await Calendar.getDefaultCalendarAsync();
                calendarId = defaultCalendar.id;
            } else {
                // Android logic
                // Find a calendar or create one (simplified for MVP: trying to find existing writable calendar)
                const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
                const writableCalendar = calendars.find(c => c.accessLevel === Calendar.CalendarAccessLevel.OWNER || c.accessLevel === Calendar.CalendarAccessLevel.CONTRIBUTOR);

                if (writableCalendar) {
                    calendarId = writableCalendar.id;
                } else {
                    Alert.alert('Error', 'No writable calendar found on device.');
                    return;
                }
            }

            if (calendarId) {
                const expirationDate = new Date(item.expiration_date);
                // Create All Day Event
                await Calendar.createEventAsync(calendarId, {
                    title: `Renew ${item.name}`,
                    startDate: expirationDate,
                    endDate: expirationDate,
                    allDay: true,
                    location: 'Online',
                    notes: 'License expiring soon. Check CertTrack.',
                    timeZone: 'GMT',
                    alarms: [{ relativeOffset: -20160 }] // 14 days before
                });
                Alert.alert('Success', `Reminder set for ${item.expiration_date}`);
            }
        } catch (e) {
            Alert.alert('Error', 'Failed to save event.');
            console.log(e);
        }
    };

    const handleDelete = () => {
        Alert.alert(
            "Delete License",
            "Are you sure you want to delete this license? This action cannot be undone.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            const response = await fetch(`${API_URL}/api/licenses/${item.id}`, {
                                method: 'DELETE',
                                headers: {
                                    'Authorization': `Bearer ${userToken}`,
                                }
                            });
                            if (response.ok) {
                                router.back();
                            } else {
                                Alert.alert("Error", "Failed to delete license.");
                            }
                        } catch (error) {
                            console.error(error);
                            Alert.alert("Error", "Network error.");
                        }
                    }
                }
            ]
        );
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Details</Text>
            </View>

            {/* Hero Card */}
            <View style={styles.cardContainer}>
                {item.image_data ? (
                    <View style={styles.card}>
                        <Image
                            source={{ uri: `data:image/jpeg;base64,${item.image_data}` }}
                            style={StyleSheet.absoluteFillObject}
                        />
                        <View style={styles.overlay} />
                        <View style={styles.cardContent}>
                            <Text style={styles.licenseName}>{item.name}</Text>
                            <Text style={styles.expiry}>Expires: {item.expiration_date}</Text>
                        </View>
                    </View>
                ) : (
                    <LinearGradient
                        colors={getGradient(item.status)}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.card}
                    >
                        <View style={styles.cardTop}>
                            <Text style={styles.provider}>{item.provider.toUpperCase()}</Text>
                            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                                <Ionicons name="shield-checkmark" size={16} color="#FFF" />
                            </View>
                        </View>
                        <Text style={styles.licenseName}>{item.name}</Text>
                        <Text style={styles.expiry}>Expires: {item.expiration_date}</Text>
                    </LinearGradient>
                )}
            </View>

            {/* Statistics Row */}
            <View style={styles.statsRow}>
                <View style={styles.statBox}>
                    <Ionicons name="cash-outline" size={20} color="#4776E6" />
                    <Text style={styles.statValue}>${item.cost || 0}</Text>
                    <Text style={styles.statLabel}>Cost</Text>
                </View>
                <View style={styles.statBox}>
                    <Ionicons name="school-outline" size={20} color="#FF9966" />
                    <Text style={styles.statValue}>{item.cme_earned || 0}/{item.cme_required || 30}</Text>
                    <Text style={styles.statLabel}>CME Credits</Text>
                </View>
                <View style={styles.statBox}>
                    <Ionicons name="pulse-outline" size={20} color="#4CAF50" />
                    <Text style={styles.statValue}>{item.status}</Text>
                    <Text style={styles.statLabel}>Status</Text>
                </View>
            </View>

            {/* Action Area */}
            <View style={styles.actionSection}>
                <Text style={styles.sectionTitle}>Actions</Text>

                <TouchableOpacity style={styles.actionRow} onPress={handleAddToCalendar}>
                    <View style={[styles.iconBox, { backgroundColor: '#1E2D3D' }]}>
                        <Ionicons name="calendar" size={22} color="#4776E6" />
                    </View>
                    <View style={styles.actionText}>
                        <Text style={styles.actionTitle}>Add to Calendar</Text>
                        <Text style={styles.actionSubtitle}>Set expiration reminder</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#666" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionRow}>
                    <View style={[styles.iconBox, { backgroundColor: '#2D1E25' }]}>
                        <Ionicons name="share-social" size={22} color="#FF5E62" />
                    </View>
                    <View style={styles.actionText}>
                        <Text style={styles.actionTitle}>Share / Export</Text>
                        <Text style={styles.actionSubtitle}>Send PDF to employer</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#666" />
                </TouchableOpacity>
            </View>

            {/* Delete Button */}
            <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
                <Ionicons name="trash-outline" size={20} color="#FF3B30" />
                <Text style={styles.deleteText}>Delete License</Text>
            </TouchableOpacity>

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    header: { flexDirection: 'row', alignItems: 'center', padding: 20, paddingTop: 60 },
    backButton: { marginRight: 20 },
    headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
    cardContainer: { paddingHorizontal: 20, alignItems: 'center' },
    card: {
        width: '100%',
        height: 220,
        borderRadius: 20,
        padding: 24,
        justifyContent: 'space-between',
        overflow: 'hidden'
    },
    overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
    cardContent: { justifyContent: 'flex-end', flex: 1 },
    cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    provider: { color: 'rgba(255,255,255,0.7)', fontWeight: '700', letterSpacing: 1 },
    statusBadge: { padding: 5, borderRadius: 50 },
    licenseName: { fontSize: 32, fontWeight: 'bold', color: '#FFF' },
    expiry: { fontSize: 16, color: 'rgba(255,255,255,0.9)', fontWeight: '600' },

    statsRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, marginTop: 10 },
    statBox: { backgroundColor: '#1C1C1E', width: '31%', padding: 15, borderRadius: 12, alignItems: 'center' },
    statValue: { color: '#FFF', fontWeight: 'bold', fontSize: 16, marginTop: 8 },
    statLabel: { color: '#666', fontSize: 10, marginTop: 2 },

    actionSection: { padding: 20 },
    sectionTitle: { color: '#888', fontSize: 14, fontWeight: '700', marginBottom: 15, textTransform: 'uppercase' },
    actionRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, backgroundColor: '#1C1C1E', padding: 16, borderRadius: 16 },
    iconBox: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
    actionText: { flex: 1 },
    actionTitle: { color: '#FFF', fontSize: 16, fontWeight: '600' },
    actionSubtitle: { color: '#666', fontSize: 13, marginTop: 2 },

    deleteButton: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 20, marginBottom: 40 },
    deleteText: { color: '#FF3B30', fontSize: 16, fontWeight: '600', marginLeft: 8 }
});
