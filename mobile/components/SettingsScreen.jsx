import React, { useState } from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { Avatar, Text, TextInput, List, Switch, Button, Divider, useTheme } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '@/constants/theme';

export default function SettingsScreen() {
    const theme = useTheme();

    // Profile State
    const [name, setName] = useState('Jane Doe');
    const [jobTitle, setJobTitle] = useState('Registered Nurse');
    const [specialty, setSpecialty] = useState('ICU / Critical Care');

    // Notifications State
    const [notify90, setNotify90] = useState(true);
    const [notify60, setNotify60] = useState(true);
    const [notify30, setNotify30] = useState(true);

    // Load settings on mount
    React.useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            const savedProfile = await AsyncStorage.getItem('userProfile');
            if (savedProfile) {
                const { name, jobTitle, specialty, notify90, notify60, notify30 } = JSON.parse(savedProfile);
                if (name) setName(name);
                if (jobTitle) setJobTitle(jobTitle);
                if (specialty) setSpecialty(specialty);
                setNotify90(notify90 ?? true);
                setNotify60(notify60 ?? true);
                setNotify30(notify30 ?? true);
            }
        } catch (e) {
            console.error('Failed to load profile settings');
        }
    };

    const saveSettings = async () => {
        try {
            const profile = { name, jobTitle, specialty, notify90, notify60, notify30 };
            await AsyncStorage.setItem('userProfile', JSON.stringify(profile));
            alert('Settings Saved!');
        } catch (e) {
            console.error('Failed to save profile settings');
            alert('Failed to save settings');
        }
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Avatar.Text
                    size={80}
                    label={name.split(' ').map((n) => n[0]).join('')}
                    style={{ backgroundColor: Colors.light.primary }}
                />
                <Text variant="headlineSmall" style={styles.name}>{name}</Text>
                <Text variant="bodyLarge" style={styles.title}>{jobTitle}</Text>
            </View>

            <Text variant="titleMedium" style={styles.sectionTitle}>Profile Details</Text>
            <View style={styles.form}>
                <TextInput
                    label="Full Name"
                    mode="outlined"
                    value={name}
                    onChangeText={setName}
                    style={styles.input}
                />
                <TextInput
                    label="Job Title"
                    mode="outlined"
                    value={jobTitle}
                    onChangeText={setJobTitle}
                    style={styles.input}
                />
                <TextInput
                    label="Specialty"
                    mode="outlined"
                    value={specialty}
                    onChangeText={setSpecialty}
                    style={styles.input}
                />
            </View>

            <Divider style={styles.divider} />

            <Text variant="titleMedium" style={styles.sectionTitle}>Smart Notifications</Text>
            <List.Section>
                <List.Item
                    title="90 Days Before Expiration"
                    right={() => <Switch value={notify90} onValueChange={() => setNotify90(!notify90)} color={Colors.light.primary} />}
                />
                <List.Item
                    title="60 Days Before Expiration"
                    right={() => <Switch value={notify60} onValueChange={() => setNotify60(!notify60)} color={Colors.light.primary} />}
                />
                <List.Item
                    title="30 Days Before Expiration"
                    right={() => <Switch value={notify30} onValueChange={() => setNotify30(!notify30)} color={Colors.light.primary} />}
                />
            </List.Section>

            <View style={styles.actions}>
                <Button mode="contained" onPress={saveSettings} style={{ backgroundColor: Colors.light.primary }}>
                    Save Changes
                </Button>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        alignItems: 'center',
        padding: 24,
        backgroundColor: '#f5f5f5',
    },
    name: {
        marginTop: 16,
        fontWeight: 'bold',
    },
    title: {
        color: '#666',
    },
    sectionTitle: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 8,
        color: Colors.light.primary,
        fontWeight: 'bold',
    },
    form: {
        padding: 16,
    },
    input: {
        marginBottom: 12,
    },
    divider: {
        marginVertical: 8,
    },
    actions: {
        padding: 16,
        marginBottom: 32,
    }
});
