import React from 'react';
import { View, FlatList, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { Text, Button } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function JobsScreen() {
    const mockJobs = [
        { id: 1, title: 'Anesthesiologist', hospital: 'General Hospital', location: 'New York, NY', pay: '$250/hr', type: 'Locum' },
        { id: 2, title: 'CRNA - Surgery Center', hospital: 'Metro Surgery', location: 'Brooklyn, NY', pay: '$185/hr', type: 'Per Diem' },
        { id: 3, title: 'ICU Physician', hospital: 'City Medical', location: 'Queens, NY', pay: '$220/hr', type: 'Shift' },
        { id: 4, title: 'Pain Management', hospital: 'Private Practice', location: 'Manhattan, NY', pay: '$300/hr', type: 'Contract' },
    ];

    const renderJob = ({ item }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <View>
                    <Text style={styles.jobTitle}>{item.title}</Text>
                    <Text style={styles.hospital}>{item.hospital}</Text>
                </View>
                <Text style={styles.payRate}>{item.pay}</Text>
            </View>

            <View style={styles.cardBody}>
                <View style={styles.locationRow}>
                    <Ionicons name="location-outline" size={16} color="#888" />
                    <Text style={styles.location}>{item.location}</Text>
                </View>
                <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.type.toUpperCase()}</Text>
                </View>
            </View>

            <TouchableOpacity style={styles.applyButton}>
                <Text style={styles.applyButtonText}>Apply Now</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Opportunities</Text>
                <Text style={styles.headerSubtitle}>Recommended shifts for you</Text>
            </View>
            <FlatList
                data={mockJobs}
                renderItem={renderJob}
                keyExtractor={item => item.id.toString()}
                contentContainerStyle={styles.listContent}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
    headerTitle: { fontSize: 34, fontWeight: 'bold', color: '#FFFFFF' },
    headerSubtitle: { fontSize: 16, color: '#888888', marginTop: 5 },
    listContent: { paddingHorizontal: 20, paddingBottom: 100 },
    card: {
        backgroundColor: '#1C1C1E',
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    jobTitle: { fontSize: 18, fontWeight: 'bold', color: '#FFF', marginBottom: 4 },
    hospital: { fontSize: 14, color: '#AAA' },
    payRate: { fontSize: 18, fontWeight: 'bold', color: '#4CAF50' }, // Green for Pay

    cardBody: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, marginBottom: 16 },
    locationRow: { flexDirection: 'row', alignItems: 'center' },
    location: { fontSize: 14, color: '#888', marginLeft: 4 },
    badge: { backgroundColor: '#2C2C2E', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
    badgeText: { color: '#CCC', fontSize: 10, fontWeight: '700' },

    applyButton: { backgroundColor: '#4776E6', borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
    applyButtonText: { color: '#FFF', fontSize: 16, fontWeight: '600' }
});
