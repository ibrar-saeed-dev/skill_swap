#!/bin/bash
cd /home/ibrar/Documents/skill_exchange/skillswap/backend
echo "Installing backend dependencies..."
npm install express mongoose dotenv cors
npm install -D nodemon

cd /home/ibrar/Documents/skill_exchange/skillswap
echo "Creating Expo app..."
npx -y create-expo-app@latest mobile --template blank
cd mobile
echo "Installing mobile dependencies..."
npm install @react-navigation/native @react-navigation/native-stack react-native-screens react-native-safe-area-context axios

echo "Creating mobile folder structure and files..."
mkdir -p src/screens src/navigation src/api src/components

cat << 'EOF' > src/api/client.js
import axios from 'axios';

// Note: Change to your computer's local IP address when testing on a physical phone
// e.g., "http://192.168.1.x:5000/api"
const API_BASE_URL = "http://localhost:5000/api";

const client = axios.create({
  baseURL: API_BASE_URL,
});

export default client;
EOF

cat << 'EOF' > src/screens/HomeScreen.js
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import client from '../api/client';

export default function HomeScreen() {
  const [message, setMessage] = useState('Connecting to backend...');
  const [error, setError] = useState(null);

  useEffect(() => {
    client.get('/health')
      .then(response => {
        setMessage(response.data.message);
      })
      .catch(err => {
        setError(err.message);
      });
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>SkillSwap Feature - Connected</Text>
      {error ? (
        <Text style={styles.error}>Connection Error: {error}</Text>
      ) : (
        <Text style={styles.message}>Backend says: {message}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  message: {
    fontSize: 16,
    color: 'green',
  },
  error: {
    fontSize: 16,
    color: 'red',
  }
});
EOF

cat << 'EOF' > App.js
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './src/screens/HomeScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'SkillSwap' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
EOF

echo "Setup complete! Please start the backend and mobile app to verify."
