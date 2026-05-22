import React from 'react';
import { TouchableOpacity, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Import the screens
import HomeScreen from './screens/HomeScreen';
import LoginScreen from './screens/LoginScreen';
import DashboardScreen from './screens/DashboardScreen';
import ProfileScreen from './screens/ProfileScreen';

// Create a Stack Navigator instance
const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        {/* Define available screens and their display names */}
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ title: 'Welcome' }} 
        />
        <Stack.Screen 
          name="Login" 
          component={LoginScreen} 
          options={{ title: 'Sign In/Sign Up' }} 
        />
        <Stack.Screen 
          name="Dashboard" 
          component={DashboardScreen} 
          options={({ navigation }) => ({ 
            title: 'My Dashboard',
            headerTitleAlign: 'center',
            headerLeft: () => (
              <TouchableOpacity 
                style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FF8A65', justifyContent: 'center', alignItems: 'center', marginLeft: 10 }} 
                onPress={() => navigation.navigate('Profile')}
              >
                <Text style={{ color: '#fff', fontSize: 18, fontWeight: 'bold' }}>$</Text>
              </TouchableOpacity>
            ),
            // Optional: Prevent users from swiping back to the login screen
            headerBackVisible: false 
          })} 
        />
        <Stack.Screen 
          name="Profile" 
          component={ProfileScreen} 
          options={{ title: 'Savings' }} 
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
