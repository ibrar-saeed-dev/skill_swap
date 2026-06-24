import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';

export default function SelectListingTypeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>What would you like to post?</Text>

      <TouchableOpacity 
        style={styles.card} 
        onPress={() => navigation.navigate('CreateListing', { type: 'barter' })}
        activeOpacity={0.8}
      >
        <Text style={styles.cardTitle}>Skill Exchange (Barter)</Text>
        <Text style={styles.cardDescription}>Trade your skill for one you want to learn.</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.card} 
        onPress={() => navigation.navigate('CreateListing', { type: 'paid' })}
        activeOpacity={0.8}
      >
        <Text style={styles.cardTitle}>Paid Teaching</Text>
        <Text style={styles.cardDescription}>Teach a skill and set your price.</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.card} 
        onPress={() => navigation.navigate('CreateListing', { type: 'job' })}
        activeOpacity={0.8}
      >
        <Text style={styles.cardTitle}>Hire Someone (Job)</Text>
        <Text style={styles.cardDescription}>Post a need and let people apply.</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
    padding: 20,
    justifyContent: 'center',
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 32,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#007AFF',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 16,
    color: '#3A3A3C',
    lineHeight: 22,
  }
});
