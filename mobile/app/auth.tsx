import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { Text, TextInput, Button, ActivityIndicator, HelperText } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

export default function AuthScreen() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const { login, signup } = useAuth();

    const handleSubmit = async () => {
        setLoading(true);
        setError('');

        let result;
        if (isLogin) {
            result = await login(email, password);
        } else {
            result = await signup(email, password);
        }

        if (!result.success) {
            setError(result.error);
        }
        setLoading(false);
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            <View style={styles.header}>
                <Ionicons name="shield-checkmark" size={80} color="#4776E6" />
                <Text style={styles.title}>CertTrack Wallet</Text>
                <Text style={styles.subtitle}>Secure • Organized • Compliant</Text>
            </View>

            <View style={styles.form}>
                <Text style={styles.formTitle}>{isLogin ? 'Welcome Back' : 'Create Account'}</Text>

                <TextInput
                    label="Email"
                    value={email}
                    onChangeText={setEmail}
                    mode="outlined"
                    style={styles.input}
                    theme={{ colors: { primary: '#4776E6', background: '#1C1C1E', text: '#FFF', onSurface: '#FFF' } }}
                    textColor="#FFF"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    left={<TextInput.Icon icon="email" color="#666" />}
                />

                <TextInput
                    label="Password"
                    value={password}
                    onChangeText={setPassword}
                    mode="outlined"
                    secureTextEntry
                    style={styles.input}
                    theme={{ colors: { primary: '#4776E6', background: '#1C1C1E', text: '#FFF', onSurface: '#FFF' } }}
                    textColor="#FFF"
                    left={<TextInput.Icon icon="lock" color="#666" />}
                />

                {error ? <HelperText type="error" visible={!!error}>{error}</HelperText> : null}

                <Button
                    mode="contained"
                    onPress={handleSubmit}
                    loading={loading}
                    style={styles.button}
                    contentStyle={{ height: 50 }}
                >
                    {isLogin ? 'Enter Wallet' : 'Create Wallet'}
                </Button>

                <TouchableOpacity onPress={() => { setIsLogin(!isLogin); setError(''); }} style={styles.toggleContainer}>
                    <Text style={styles.toggleText}>
                        {isLogin ? "Don't have an account? " : "Already have an account? "}
                        <Text style={styles.toggleHighlight}>{isLogin ? 'Sign Up' : 'Log In'}</Text>
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#121212',
        justifyContent: 'center',
        padding: 20,
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#FFF',
        marginTop: 10,
    },
    subtitle: {
        fontSize: 14,
        color: '#888',
        marginTop: 5,
        letterSpacing: 1,
    },
    form: {
        backgroundColor: '#1C1C1E',
        padding: 20,
        borderRadius: 20,
        elevation: 5,
    },
    formTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFF',
        marginBottom: 20,
        textAlign: 'center',
    },
    input: {
        marginBottom: 15,
        backgroundColor: '#1C1C1E',
    },
    button: {
        backgroundColor: '#4776E6',
        marginTop: 10,
        borderRadius: 10,
    },
    toggleContainer: {
        marginTop: 20,
        alignItems: 'center',
    },
    toggleText: {
        color: '#888',
    },
    toggleHighlight: {
        color: '#4776E6',
        fontWeight: 'bold',
    },
});
