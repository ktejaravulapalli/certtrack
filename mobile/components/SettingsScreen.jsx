import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { Text, Avatar, Divider } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext'; // Import Auth

export default function SettingsScreen() {
    const [notifications, setNotifications] = useState(true);
    const [darkMode, setDarkMode] = useState(true);

    const { logout } = useAuth(); // Get Logout function

    const handlePress = (title, action) => {
        if (action) {
            action();
        } else {
            Alert.alert(title, "This feature is coming in the next update!");
        }
    };

    const renderSettingItem = (icon, title, subtitle, isToggle = false, value = false, onToggle = null, onPressAction = null) => {
        const Wrapper = isToggle ? View : TouchableOpacity;

        return (
            <Wrapper
                style={styles.settingRow}
                onPress={() => !isToggle && handlePress(title, onPressAction)}
            >
                <View style={[styles.iconBox, { backgroundColor: '#2C2C2E' }]}>
                    <Ionicons name={icon} size={20} color="#4776E6" />
                </View>
                <View style={styles.settingText}>
                    <Text style={styles.settingTitle}>{title}</Text>
                    {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
                </View>
                {isToggle ? (
                    <Switch
                        value={value}
                        onValueChange={onToggle}
                        trackColor={{ false: "#767577", true: "#4776E6" }}
                    />
                ) : (
                    <Ionicons name="chevron-forward" size={20} color="#666" />
                )}
            </Wrapper>
        );
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Profile</Text>
            </View>

            {/* User Profile Card */}
            <View style={styles.profileCard}>
                <Avatar.Text size={64} label="DR" style={{ backgroundColor: '#4776E6' }} />
                <View style={styles.profileInfo}>
                    <Text style={styles.userName}>My Account</Text>
                    <Text style={styles.userRole}>Physician</Text>
                </View>
                <TouchableOpacity style={styles.editButton} onPress={() => Alert.alert("Edit", "Edit Profile coming soon!")}>
                    <Text style={styles.editButtonText}>Edit</Text>
                </TouchableOpacity>
            </View>

            {/* Settings Sections */}
            <View style={styles.sectionContainer}>
                <Text style={styles.sectionHeader}>PREFERENCES</Text>
                <View style={styles.sectionBody}>
                    {renderSettingItem('notifications', 'Push Notifications', 'Alerts for expiring licenses', true, notifications, setNotifications)}
                    <Divider style={styles.divider} />
                    {renderSettingItem('moon', 'Dark Mode', 'Always on', true, darkMode, setDarkMode)}
                </View>
            </View>

            <View style={styles.sectionContainer}>
                <Text style={styles.sectionHeader}>ACCOUNT</Text>
                <View style={styles.sectionBody}>
                    {renderSettingItem('lock-closed', 'Privacy & Security', 'Manage data access')}
                    <Divider style={styles.divider} />
                    {renderSettingItem('mail', 'Contact Support', 'Get help with the app')}
                    <Divider style={styles.divider} />
                    {/* WIRED UP LOGOUT BUTTON */}
                    {renderSettingItem('log-out', 'Log Out', 'Sign out of your wallet', false, false, null, logout)}
                </View>
            </View>

            <Text style={styles.versionText}>Version 1.0.0 (Build 24)</Text>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 10 },
    headerTitle: { fontSize: 34, fontWeight: 'bold', color: '#FFFFFF' },
    profileCard: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#1C1C1E', marginHorizontal: 20, marginTop: 20, padding: 20, borderRadius: 16,
    },
    profileInfo: { flex: 1, marginLeft: 16 },
    userName: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
    userRole: { color: '#888', fontSize: 14 },
    editButton: { backgroundColor: '#2C2C2E', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
    editButtonText: { color: '#FFF', fontSize: 12, fontWeight: '600' },
    sectionContainer: { marginTop: 30, paddingHorizontal: 20 },
    sectionHeader: { color: '#666', fontSize: 13, fontWeight: '700', marginBottom: 10, paddingLeft: 10 },
    sectionBody: { backgroundColor: '#1C1C1E', borderRadius: 16, overflow: 'hidden' },
    settingRow: { flexDirection: 'row', alignItems: 'center', padding: 16 },
    iconBox: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
    settingText: { flex: 1 },
    settingTitle: { color: '#FFF', fontSize: 16 },
    settingSubtitle: { color: '#666', fontSize: 12, marginTop: 2 },
    divider: { backgroundColor: '#2C2C2E', height: 1, marginLeft: 64 },
    versionText: { textAlign: 'center', color: '#444', marginTop: 40, marginBottom: 40, fontSize: 12 }
});
