import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert, ActivityIndicator, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from "../api";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    setIsLoading(true);
    try {
      // Replace '/login' with your backend's actual endpoint
      const response = await api.post('/login', {
        email,
        password
      });
      
      // Save the access token locally
      await AsyncStorage.setItem('userToken', response.data.access_token);
      console.log("Login Successful! Token saved locally.");

      // Assuming success, navigate to the Dashboard
      navigation.navigate('Dashboard');
    } catch (error) {
      if (error.message === 'Network Error') {
        Alert.alert("Network Error", "Unable to reach the server. Check your API_BASE_URL and ensure your backend is running on 0.0.0.0.");
      } else {
        Alert.alert("Login Failed", error.response?.data?.detail || "Check your credentials or server connection.");
      }
      console.error("Login Error:", error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async () => {
    setIsLoading(true);
    try {
      await api.post('/users', {
        email,
        password
      });
      Alert.alert("Sign Up Successful", "You can now log in with these credentials.");
    } catch (error) {
      if (error.message === 'Network Error') {
        Alert.alert("Network Error", "Unable to reach the server. Check your API_BASE_URL and ensure your backend is running on 0.0.0.0.");
      } else {
        Alert.alert("Sign Up Failed", error.response?.data?.detail || "Could not create user. Please try again.");
      }
      console.error("Sign Up Error:", error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.card}>
        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>Enter your credentials to continue</Text>
        
        <TextInput 
          style={styles.input} 
          placeholder="Email address" 
          placeholderTextColor="#8A8A8A"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput 
          style={styles.input} 
          placeholder="Password" 
          placeholderTextColor="#8A8A8A"
          secureTextEntry 
          value={password}
          onChangeText={setPassword}
        />
        
        {isLoading ? (
          <ActivityIndicator size="large" color="#6C3FA4" style={{ marginVertical: 20 }} />
        ) : (
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.primaryButton} onPress={handleLogin} activeOpacity={0.8}>
              <Text style={styles.primaryButtonText}>Log In</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryButton} onPress={handleSignUp} activeOpacity={0.8}>
              <Text style={styles.secondaryButtonText}>Create Account</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#F8F8FB' },
  card: { 
    backgroundColor: '#ffffff', 
    padding: 24, 
    borderRadius: 24, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 8 }, 
    shadowOpacity: 0.05, 
    shadowRadius: 16, 
    elevation: 4 
  },
  title: { fontSize: 26, fontWeight: '700', marginBottom: 8, textAlign: 'center', color: '#1A1A1A' },
  subtitle: { fontSize: 15, textAlign: 'center', marginBottom: 32, color: '#8A8A8A' },
  input: { 
    borderWidth: 1, 
    borderColor: '#F0F0F0', 
    backgroundColor: '#F8F8FB', 
    borderRadius: 16, 
    padding: 16, 
    marginBottom: 16, 
    fontSize: 16, 
    color: '#1A1A1A' 
  },
  buttonContainer: { marginTop: 12 },
  primaryButton: { 
    backgroundColor: '#6C3FA4', 
    paddingVertical: 16, 
    borderRadius: 16, 
    alignItems: 'center', 
    marginBottom: 12, 
    shadowColor: '#6C3FA4', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.3, 
    shadowRadius: 6, 
    elevation: 4 
  },
  primaryButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  secondaryButton: { 
    backgroundColor: '#FF8A6515', // very transparent soft orange
    paddingVertical: 16, 
    borderRadius: 16, 
    alignItems: 'center' 
  },
  secondaryButtonText: { color: '#FF8A65', fontSize: 16, fontWeight: '600' }
});
