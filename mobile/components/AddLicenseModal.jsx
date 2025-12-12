import React, { useState } from 'react';
import { View, StyleSheet, Modal, TouchableOpacity, Image, Alert } from 'react-native';
import { Text, TextInput, Button, ActivityIndicator } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { API_URL } from '../config';

import { useAuth } from '../context/AuthContext';

export default function AddLicenseModal({ visible, onDismiss, onSave }) {
    const [name, setName] = useState('');
    const [provider, setProvider] = useState('');
    const [expiry, setExpiry] = useState('');
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(false);

    const { userToken } = useAuth();

    const pickImage = async () => {
        // No permissions request is necessary for launching the image library
        // For camera, we need permission
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            alert('Sorry, we need camera permissions to make this work!');
            return;
        }

        let result = await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.5, // Reduce quality for transport
            base64: true, // Request base64 directly
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    const handleSave = async () => {
        if (!name || !expiry) {
            Alert.alert('Missing Info', 'Please enter a name and expiration date.');
            return;
        }

        setLoading(true);
        try {
            let base64Image = null;
            if (image) {
                base64Image = await FileSystem.readAsStringAsync(image, { encoding: FileSystem.EncodingType.Base64 });
            }

            const response = await fetch(`${API_URL}/api/licenses`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${userToken}`,
                },
                body: JSON.stringify({
                    name,
                    provider,
                    expiration_date: expiry,
                    status: 'Active',
                    image_url: image, // storage in a real app would likely be different
                    image_data: base64Image,
                }),
            });

            if (response.ok) {
                // Reset form
                setName('');
                setProvider('');
                setExpiry('');
                setImage(null);
                onSave();
                onDismiss();
            } else {
                Alert.alert('Error', 'Failed to save license. Please check inputs.');
            }
        } catch (error) {
            Alert.alert('Network Error', 'Could not connect to server.');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.title}>New License</Text>
                    <TouchableOpacity onPress={onDismiss}>
                        <Ionicons name="close-circle" size={30} color="#666" />
                    </TouchableOpacity>
                </View>

                {/* Camera Section */}
                <TouchableOpacity style={styles.cameraBox} onPress={pickImage}>
                    {image ? (
                        <Image source={{ uri: image }} style={styles.previewImage} />
                    ) : (
                        <>
                            <Ionicons name="camera" size={40} color="#4776E6" />
                            <Text style={styles.cameraText}>Tap to Scan Card</Text>
                        </>
                    )}
                </TouchableOpacity>

                {/* Inputs */}
                <View style={styles.form}>
                    <Text style={styles.label}>LICENSE NAME</Text>
                    <TextInput
                        value={name} onChangeText={setName}
                        style={styles.input}
                        textColor="#FFF"
                        placeholder="e.g. ACLS"
                        placeholderTextColor="#666"
                        theme={{ colors: { onSurfaceVariant: '#666' } }}
                    />

                    <Text style={styles.label}>PROVIDER</Text>
                    <TextInput
                        value={provider} onChangeText={setProvider}
                        style={styles.input}
                        textColor="#FFF"
                        placeholder="e.g. AHA"
                        placeholderTextColor="#666"
                        theme={{ colors: { onSurfaceVariant: '#666' } }}
                    />

                    <Text style={styles.label}>EXPIRATION (YYYY-MM-DD)</Text>
                    <TextInput
                        value={expiry} onChangeText={setExpiry}
                        style={styles.input}
                        textColor="#FFF"
                        placeholder="2026-01-01"
                        placeholderTextColor="#666"
                        theme={{ colors: { onSurfaceVariant: '#666' } }}
                    />

                    <Button
                        mode="contained"
                        onPress={handleSave}
                        style={styles.saveButton}
                        loading={loading}
                        labelStyle={{ fontSize: 16, fontWeight: 'bold' }}
                    >
                        Save to Wallet
                    </Button>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212', padding: 24 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, marginTop: 10 },
    title: { fontSize: 28, fontWeight: 'bold', color: '#FFF' },
    cameraBox: {
        height: 200,
        backgroundColor: '#1C1C1E',
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 30,
        borderWidth: 2,
        borderColor: '#333',
        borderStyle: 'dashed'
    },
    previewImage: { width: '100%', height: '100%', borderRadius: 18 },
    cameraText: { color: '#4776E6', marginTop: 12, fontWeight: '600', fontSize: 16 },
    form: { gap: 20 },
    label: { color: '#888', fontSize: 12, fontWeight: '700', letterSpacing: 1, marginBottom: -10, marginLeft: 4 },
    input: { backgroundColor: '#1C1C1E', borderRadius: 12, height: 56, fontSize: 16 },
    saveButton: { marginTop: 10, backgroundColor: '#4776E6', borderRadius: 12, height: 56, justifyContent: 'center' }
});
