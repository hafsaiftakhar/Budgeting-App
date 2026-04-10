import { Platform } from 'react-native';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Get dynamic base URL based on platform & debugger host
 */
const getBaseURL = () => {
   
    const debuggerHost =
        Constants.expoGoConfig?.debuggerHost || // SDK 52+
        Constants.manifest?.debuggerHost ||     // Old fallback
        Constants.expoConfig?.hostUri || '';

    

    let machineIP = 'localhost'; // fallback
    if (typeof debuggerHost === 'string' && debuggerHost.includes(':')) {
        machineIP = debuggerHost.split(':')[0];
    }
    

    let baseURL;
    if (Platform.OS === 'web') {
        baseURL = 'http://localhost:3033';
    } else if (Platform.OS === 'ios') {
        baseURL = `http://${machineIP}:3033`;
    } else if (Platform.OS === 'android') {
        if (machineIP === '10.0.2.2') {
            baseURL = 'http://10.0.2.2:3033';
        } else {
            baseURL = `http://${machineIP}:3033`;
        }
    } else {
        baseURL = `http://${machineIP}:3033`;
    }

   
    return baseURL;
};

// API configuration
export const API_CONFIG = {
    BASE_URL: getBaseURL(),
    TIMEOUT: 10000,
    HEADERS: {
        'Content-Type': 'application/json',
    },
};

/**
 * User ID & token storage management
 */
export const UserIDManager = {
    getCurrentUserID: async () => {
        console.log('📦 Fetching current user ID...');
        try {
            const userId = await AsyncStorage.getItem('user_id');
            console.log('✅ Current user ID:', userId);
            return userId ? parseInt(userId) : null;
        } catch (error) {
            console.error('❌ Error getting user ID:', error);
            return null;
        }
    },
    setCurrentUserID: async (userId) => {
        console.log('💾 Saving user ID:', userId);
        try {
            await AsyncStorage.setItem('user_id', String(userId));
            return true;
        } catch (error) {
            console.error('❌ Error setting user ID:', error);
            return false;
        }
    },
    clearCurrentUserID: async () => {
        console.log('🗑 Clearing current user ID...');
        try {
            await AsyncStorage.removeItem('user_id');
            return true;
        } catch (error) {
            console.error('❌ Error clearing user ID:', error);
            return false;
        }
    },
    getToken: async () => {
        console.log('📦 Fetching token...');
        try {
            const token = await AsyncStorage.getItem('token');
            console.log('✅ Token fetched:', token);
            return token;
        } catch (error) {
            console.error('❌ Error getting token:', error);
            return null;
        }
    },
    setToken: async (token) => {
        console.log('💾 Saving token:', token);
        try {
            await AsyncStorage.setItem('token', token);
            return true;
        } catch (error) {
            console.error('❌ Error setting token:', error);
            return false;
        }
    },
    clearUserData: async () => {
        console.log('🗑 Clearing all user data...');
        try {
            await AsyncStorage.multiRemove([
                'user_id',
                'token',
                'first_name',
                'last_name',
                'isLoggedIn',
            ]);
            return true;
        } catch (error) {
            console.error('❌ Error clearing user data:', error);
            return false;
        }
    },
    isLoggedIn: async () => {
        console.log('🔍 Checking if user is logged in...');
        try {
            const isLoggedIn = await AsyncStorage.getItem('isLoggedIn');
            const token = await AsyncStorage.getItem('token');
            const status = isLoggedIn === 'true' && token !== null;
            console.log('✅ Login status:', status);
            return status;
        } catch (error) {
            console.error('❌ Error checking login status:', error);
            return false;
        }
    },
};

/**
 * API request with authentication
 */
export const apiRequest = async (endpoint, options = {}) => {
    console.log(`🌍 API Request: ${endpoint}`, options);
    try {
        const token = await UserIDManager.getToken();
        const url = `${API_CONFIG.BASE_URL}${endpoint}`;
        console.log('📡 Full request URL:', url);

        const config = {
            ...API_CONFIG.HEADERS,
            ...options.headers,
            timeout: API_CONFIG.TIMEOUT,
        };

        if (token) {
            config.Authorization = `Bearer ${token}`;
        }
        console.log('📦 Request headers:', config);

        const response = await fetch(url, {
            ...options,
            headers: config,
        });

        console.log('📥 Raw response status:', response.status);

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('❌ API Error Data:', errorData);
            throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('✅ API Response Data:', data);
        return data;
    } catch (error) {
        console.error('❌ API request error:', error);
        throw error;
    }
};

// Axios configuration (optional)
export const axiosConfig = {
    baseURL: API_CONFIG.BASE_URL,
    timeout: API_CONFIG.TIMEOUT,
    headers: API_CONFIG.HEADERS,
};

export default {
    API_CONFIG,
    UserIDManager,
    apiRequest,
    axiosConfig,
};
