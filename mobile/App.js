import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import BrowseScreen from './src/screens/BrowseScreen';
import ListingDetailScreen from './src/screens/ListingDetailScreen';
import ManageOffersScreen from './src/screens/ManageOffersScreen';
import CreateOfferScreen from './src/screens/CreateOfferScreen';
import SelectListingTypeScreen from './src/screens/SelectListingTypeScreen';
import CreateListingScreen from './src/screens/CreateListingScreen';
import MyActivityScreen from './src/screens/MyActivityScreen';
import ChatsScreen from './src/screens/ChatsScreen';
import MatchChatScreen from './src/screens/MatchChatScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import InquiryChatScreen from './src/screens/InquiryChatScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function BrowseStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="BrowseListings" 
        component={BrowseScreen} 
        options={{ title: 'SkillSwap' }} 
      />
      <Stack.Screen 
        name="ListingDetail" 
        component={ListingDetailScreen} 
        options={{ title: 'Listing Details' }} 
      />
      <Stack.Screen 
        name="ManageOffers" 
        component={ManageOffersScreen} 
        options={{ title: 'Manage Offers' }} 
      />
      <Stack.Screen 
        name="CreateOffer" 
        component={CreateOfferScreen} 
        options={({ route }) => ({ 
          title: route.params?.listing?.type === 'barter' ? 'Make an Offer' : 'Request to Enroll' 
        })} 
      />
      <Stack.Screen 
        name="SelectListingType" 
        component={SelectListingTypeScreen} 
        options={{ title: 'Select Type' }} 
      />
      <Stack.Screen 
        name="CreateListing" 
        component={CreateListingScreen} 
        options={{ title: 'Create Listing' }} 
      />
      <Stack.Screen 
        name="InquiryChat" 
        component={InquiryChatScreen} 
      />
    </Stack.Navigator>
  );
}

function ChatsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="ChatsList" 
        component={ChatsScreen} 
        options={{ title: 'My Chats' }} 
      />
      <Stack.Screen 
        name="MatchChat" 
        component={MatchChatScreen} 
        options={{ title: 'Chat' }} 
      />
    </Stack.Navigator>
  );
}

function MyActivityStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="MyActivityTabs" 
        component={MyActivityScreen} 
        options={{ title: 'My Activity' }} 
      />
      <Stack.Screen 
        name="InquiryChat" 
        component={InquiryChatScreen} 
      />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;

            if (route.name === 'Browse') {
              iconName = focused ? 'home' : 'home-outline';
            } else if (route.name === 'My Activity') {
              iconName = focused ? 'list' : 'list-outline';
            } else if (route.name === 'Chats') {
              iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
            } else if (route.name === 'Profile') {
              iconName = focused ? 'person' : 'person-outline';
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#007AFF',
          tabBarInactiveTintColor: 'gray',
          headerShown: false, // We'll let the Stack show the header for Browse
        })}
      >
        <Tab.Screen name="Browse" component={BrowseStack} />
        <Tab.Screen name="My Activity" component={MyActivityStack} />
        <Tab.Screen name="Chats" component={ChatsStack} />
        <Tab.Screen name="Profile" component={ProfileScreen} options={{ headerShown: true }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
