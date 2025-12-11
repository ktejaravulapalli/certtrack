import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View, Alert } from 'react-native';
import { Card, Text, ProgressBar, Chip, useTheme, FAB, Portal } from 'react-native-paper';
import { useRouter } from 'expo-router';
import AddLicenseModal from './AddLicenseModal';
import { API_URL } from '../config';

export default function LicenseList() {
    const theme = useTheme();
    const router = useRouter();
    const [licenses, setLicenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);

    useEffect(() => {
        fetchLicenses();
    }, []);

    const fetchLicenses = async () => {
        try {
            const response = await fetch(`${API_URL}/api/licenses`);
            if (response.ok) {
                const data = await response.json();
                setLicenses(data);
            } else {
                console.error('Failed to fetch licenses');
                loadMockData();
            }
        } catch (error) {
            console.error('Error fetching licenses:', error);
            loadMockData();
        } finally {
            setLoading(false);
        }
    };

    const loadMockData = () => {
        setLicenses([
            { id: 1, name: 'ACLS', provider: 'AHA', expiration_date: '2025-12-01', status: 'ACTIVE', days_remaining: 360 },
            { id: 2, name: 'BLS', provider: 'Red Cross', expiration_date: '2024-01-15', status: 'EXPIRING SOON', days_remaining: 20 },
            { id: 3, name: 'State License', provider: 'Medical Board', expiration_date: '2030-01-01', status: 'ACTIVE', days_remaining: 1500 },
        ]);
    };

    const handleSaveLicense = async (newLicense) => {
        // Basic validation logic could go here
        if (!newLicense.name) return;

        // Estimate status/days_remaining for immediate UI update (optimistic or fallback)
        const expiration = new Date(newLicense.expiration_date);
        const today = new Date();
        const timeDiff = expiration.getTime() - today.getTime();
        const daysRemaining = Math.ceil(timeDiff / (1000 * 3600 * 24));

        // Default status logic
        let status = 'ACTIVE';
        if (daysRemaining < 0) status = 'EXPIRED';
        else if (daysRemaining < 30) status = 'EXPIRING SOON';

        const licenseToSave = {
            ...newLicense,
            status, // Backend typically calculates this, but we need it for mock fallback
        };

        try {
            const response = await fetch(`${API_URL}/api/licenses`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(licenseToSave),
            });

            if (response.ok) {
                const savedLicense = await response.json();
                setLicenses((prev) => [...prev, savedLicense]);
            } else {
                throw new Error('Network response was not ok');
            }
        } catch (error) {
            console.log("Network failed, using mock save");
            Alert.alert("Mock Save Successful");

            // Fallback: Add to local list with a random ID
            const mockSavedLicense = {
                ...licenseToSave,
                id: Math.floor(Math.random() * 10000),
                days_remaining: daysRemaining,
            };
            setLicenses((prev) => [...prev, mockSavedLicense]);
        }
    };

    const renderItem = ({ item }) => {
        const isExpiring = item.days_remaining < 30;
        const progress = Math.min(Math.max(item.days_remaining / 365, 0), 1);

        const chipColor = isExpiring ? '#FFD700' : '#4CAF50';
        const progressColor = isExpiring ? '#FFD700' : theme.colors.primary;

        return (
            <Card style={styles.card} onPress={() => router.push({ pathname: '/license-detail', params: item })}>
                <Card.Title
                    title={item.name}
                    subtitle={item.provider}
                    right={(props) => (
                        <Chip
                            style={{ backgroundColor: chipColor, marginRight: 16 }}
                            textStyle={{ color: '#fff', fontWeight: 'bold' }}
                        >
                            {item.status}
                        </Chip>
                    )}
                />
                <Card.Content>
                    <Text variant="bodyMedium" style={{ marginBottom: 4 }}>
                        Expires: {new Date(item.expiration_date).toLocaleDateString()}
                    </Text>
                    <ProgressBar progress={progress} color={progressColor} style={styles.progressBar} />
                    <Text variant="labelSmall" style={{ textAlign: 'right', marginTop: 4 }}>
                        {item.days_remaining} days remaining
                    </Text>
                </Card.Content>
            </Card>
        );
    };

    return (
        <View style={styles.container}>
            <FlatList
                data={licenses}
                renderItem={renderItem}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContent}
                refreshing={loading}
                onRefresh={fetchLicenses}
            />

            <FAB
                icon="plus"
                style={styles.fab}
                onPress={() => setModalVisible(true)}
                color="white"
            />

            <AddLicenseModal
                visible={modalVisible}
                onDismiss={() => setModalVisible(false)}
                onSave={handleSaveLicense}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    listContent: {
        padding: 16,
        paddingBottom: 80, // Space for FAB
    },
    card: {
        marginBottom: 16,
        elevation: 4,
    },
    progressBar: {
        height: 8,
        borderRadius: 4,
    },
    fab: {
        position: 'absolute',
        margin: 16,
        right: 0,
        bottom: 0,
        backgroundColor: '#1A237E', // Navy Blue
    },
});
