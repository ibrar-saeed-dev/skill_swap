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
