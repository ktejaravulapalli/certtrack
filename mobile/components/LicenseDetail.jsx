import React, { useState } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Card, Button, useTheme, IconButton } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export default function LicenseDetail() {
    const theme = useTheme();
    const [imageUri, setImageUri] = useState(null);

    const pickImage = async () => {
        // No permissions request is necessary for launching the image library
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
        });

        if (!result.canceled) {
            setImageUri(result.assets[0].uri);
        }
    };

    const exportPdf = async () => {
        try {
            const html = `
          <html>
            <head>
              <style>
                 body { font-family: Helvetica; padding: 20px; }
                 h1 { color: #1A237E; }
                 img { max-width: 100%; border-radius: 8px; margin-top: 20px; }
              </style>
            </head>
            <body>
              <h1>License Detail</h1>
              <p><strong>Status:</strong> Active</p>
              <p><strong>Verified by:</strong> CertTrack</p>
              ${imageUri ? `<img src="${imageUri}" />` : '<p>No photo attached</p>'}
            </body>
          </html>
        `;

            const { uri } = await Print.printToFileAsync({ html });
            await Sharing.shareAsync(uri);
        } catch (error) {
            Alert.alert('Error', 'Could not export PDF');
            console.error(error);
        }
    };

    return (
        <View style={styles.container}>
            <Card style={styles.card}>
                <Card.Title title="License Details" subtitle="CertTrack Verification" />
                <Card.Content>
                    <Text style={{ marginBottom: 10 }}>View your license information below.</Text>
                </Card.Content>
            </Card>

            <TouchableOpacity onPress={pickImage} style={styles.photoPlaceholder}>
                {imageUri ? (
                    <Image source={{ uri: imageUri }} style={styles.uploadedImage} />
                ) : (
                    <>
                        <IconButton icon="camera" size={32} iconColor="#888" />
                        <Text style={{ color: '#888' }}>Tap to Upload Photo</Text>
                    </>
                )}
            </TouchableOpacity>

            <Button
                mode="contained"
                onPress={exportPdf}
                style={styles.button}
                icon="export"
            >
                Export PDF
            </Button>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#fff',
    },
    card: {
        marginBottom: 20,
        elevation: 4,
    },
    photoPlaceholder: {
        height: 200,
        backgroundColor: '#f5f5f5',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderStyle: 'dashed',
        overflow: 'hidden',
    },
    uploadedImage: {
        width: '100%',
        height: '100%',
    },
    button: {
        marginTop: 10,
        backgroundColor: '#1A237E',
    }
});
