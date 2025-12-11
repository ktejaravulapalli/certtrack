import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Modal, Portal, Text, TextInput, Button, useTheme } from 'react-native-paper';
import { Colors } from '@/constants/theme';

export default function AddLicenseModal({ visible, onDismiss, onSave }) {
    const theme = useTheme();
    const [name, setName] = useState('');
    const [provider, setProvider] = useState('');
    const [expirationDate, setExpirationDate] = useState('');

    const handleSave = () => {
        onSave({ name, provider, expiration_date: expirationDate });
        // Reset fields
        setName('');
        setProvider('');
        setExpirationDate('');
        onDismiss();
    };

    return (
        <Portal>
            <Modal visible={visible} onDismiss={onDismiss} contentContainerStyle={styles.containerStyle}>
                <Text variant="headlineSmall" style={styles.title}>Add New License</Text>

                <TextInput
                    label="License Name"
                    placeholder="e.g. ACLS"
                    mode="outlined"
                    value={name}
                    onChangeText={setName}
                    style={styles.input}
                />

                <TextInput
                    label="Provider"
                    placeholder="e.g. AHA"
                    mode="outlined"
                    value={provider}
                    onChangeText={setProvider}
                    style={styles.input}
                />

                <TextInput
                    label="Expiration Date"
                    placeholder="YYYY-MM-DD"
                    mode="outlined"
                    value={expirationDate}
                    onChangeText={setExpirationDate}
                    style={styles.input}
                />

                <Button
                    mode="contained"
                    onPress={handleSave}
                    style={[styles.button, { backgroundColor: Colors.light.primary }]}
                >
                    Save License
                </Button>
            </Modal>
        </Portal>
    );
}

const styles = StyleSheet.create({
    containerStyle: {
        backgroundColor: 'white',
        padding: 20,
        margin: 20,
        borderRadius: 8,
    },
    title: {
        marginBottom: 20,
        textAlign: 'center',
        fontWeight: 'bold',
    },
    input: {
        marginBottom: 15,
    },
    button: {
        marginTop: 10,
        paddingVertical: 4,
    },
});
