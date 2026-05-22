import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';

export default function HomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Image 
          source={require('../assets/hero.png')} // Replace with your actual image file name
          style={styles.heroImage}
        />
        <Text style={styles.title}>Smart Finance</Text>
        <Text style={styles.subtitle}>Track expenses and grow your savings with our premium fintech experience.</Text>
      </View>
      
      <TouchableOpacity 
        style={styles.primaryButton}
        onPress={() => navigation.navigate('Login')}
        activeOpacity={0.8}
      >
        <Text style={styles.primaryButtonText}>Get Started</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    justifyContent: 'space-between', 
    padding: 24, 
    backgroundColor: '#F8F8FB' 
  },
  contentContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  heroImage: {
    width: '100%',
    height: 280,
    resizeMode: 'contain', // Ensures the image scales correctly without cropping
    marginBottom: 40,
  },
  title: { fontSize: 32, fontWeight: '700', color: '#1A1A1A', marginBottom: 16, textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#8A8A8A', textAlign: 'center', lineHeight: 24, paddingHorizontal: 20 },
  primaryButton: { backgroundColor: '#6C3FA4', paddingVertical: 18, borderRadius: 20, alignItems: 'center', marginBottom: 40, shadowColor: '#6C3FA4', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 6 },
  primaryButtonText: { color: '#ffffff', fontSize: 18, fontWeight: '600' }
});
