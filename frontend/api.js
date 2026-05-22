import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Replace with your actual backend URL. Use your local machine's IP address 
// (e.g., 192.168.1.x) if testing on a physical device, or 10.0.2.2 for Android emulator.
const API_BASE_URL = 'http://192.168.1.12:8000'; // Uvicorn usually runs on port 8000

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000, // 5 seconds timeout so the app doesn't hang if the IP is wrong
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to inject the token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
