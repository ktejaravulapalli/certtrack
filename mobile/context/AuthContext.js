import React, { createContext, useState, useEffect, useContext } from 'react';
import * as SecureStore from 'expo-secure-store';
import { API_URL } from '../config';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [userToken, setUserToken] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const login = async (email, password) => {
        try {
            const formData = new URLSearchParams();
            formData.append('username', email); // OAuth2 expects 'username'
            formData.append('password', password);

            const url = `${API_URL}/api/login`;
            console.log(`[Auth] Logging in to: ${url}`);

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: formData.toString(),
            });

            const data = await response.json();

            if (response.ok) {
                console.log('[Auth] Login successful');
                setUserToken(data.access_token);
                await SecureStore.setItemAsync('userToken', data.access_token);
                return { success: true };
            } else {
                console.log('[Auth] Login failed:', data);
                return { success: false, error: data.detail || 'Login failed' };
            }
        } catch (error) {
            console.error('[Auth] Login network error:', error);
            return { success: false, error: `Network error: ${error.message}` };
        }
    };

    const signup = async (email, password) => {
        try {
            const url = `${API_URL}/api/signup`;
            console.log(`[Auth] Signing up at: ${url}`);

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });

            if (response.ok) {
                console.log('[Auth] Signup successful, logging in...');
                // Auto-login after signup
                return await login(email, password);
            } else {
                const data = await response.json();
                console.log('[Auth] Signup failed:', data);
                return { success: false, error: data.detail || 'Signup failed' };
            }
        } catch (error) {
            console.error('[Auth] Signup network error:', error);
            return { success: false, error: `Network error: ${error.message}` };
        }
    };

    const logout = async () => {
        setUserToken(null);
        await SecureStore.deleteItemAsync('userToken');
    };

    const isLoggedIn = async () => {
        try {
            let token = await SecureStore.getItemAsync('userToken');
            setUserToken(token);
        } catch (e) {
            console.log('Restoring token failed');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        isLoggedIn();
    }, []);

    return (
        <AuthContext.Provider value={{ login, signup, logout, userToken, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
