import { Platform } from 'react-native';

// 1. YOUR LOCAL IP (For Development)
const LOCAL_URL = 'http://192.168.254.27:8000';

// 2. YOUR CLOUD URL (For Production - Add this later!)
// Example: 'https://certtrack-api.onrender.com'
const CLOUD_URL = '';

// 3. TOGGLE THIS TO SWITCH ENVIRONMENTS
const USE_CLOUD = false;

const getApiUrl = () => {
    if (Platform.OS === 'web') {
        // Web can usually just use relative paths or explicit cloud if deployed
        return USE_CLOUD && CLOUD_URL ? CLOUD_URL : 'http://localhost:8000';
    }

    // If Cloud is enabled and URL is set, use it.
    if (USE_CLOUD && CLOUD_URL) {
        return CLOUD_URL;
    }

    // Otherwise use Local IP
    return LOCAL_URL;
};

export const API_URL = getApiUrl();
