import React from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';

import MyListingsTab from './activity/MyListingsTab';
import MyOffersTab from './activity/MyOffersTab';
import MyInquiriesTab from './activity/MyInquiriesTab';

const Tab = createMaterialTopTabNavigator();

export default function MyActivityScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: '#007AFF',
          tabBarInactiveTintColor: '#8E8E93',
          tabBarIndicatorStyle: { backgroundColor: '#007AFF' },
          tabBarLabelStyle: { fontSize: 13, fontWeight: '600' },
          tabBarStyle: { backgroundColor: '#FFFFFF' },
        }}
      >
        <Tab.Screen name="My Listings" component={MyListingsTab} />
        <Tab.Screen name="My Offers" component={MyOffersTab} />
        <Tab.Screen name="My Inquiries" component={MyInquiriesTab} />
      </Tab.Navigator>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  }
});
