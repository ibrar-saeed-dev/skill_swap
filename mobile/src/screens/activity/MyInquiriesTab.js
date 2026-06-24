import React, { useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  ActivityIndicator, 
  TouchableOpacity, 
  RefreshControl,
  Alert
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getMyInquiries } from '../../api/inquiries';
import { CURRENT_USER_ID } from '../../config/currentUser';
import { timeAgo } from '../../utils/time';

export default function MyInquiriesTab({ navigation }) {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchInquiries = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else if (inquiries.length === 0) setLoading(true);
      
      setError(null);
      const data = await getMyInquiries(CURRENT_USER_ID);
      setInquiries(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch your inquiries');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchInquiries();
    }, [])
  );

  const onRefresh = () => {
    fetchInquiries(true);
  };

  const handlePress = (item) => {
    // The current user might be the asker OR the listing owner.
    // Determine the other party's ID for potential avatar fetching in the future.
    const otherParticipantId = CURRENT_USER_ID === item.askerId ? item.listingOwnerId : item.askerId;
    
    navigation.navigate('InquiryChat', {
      threadId: item._id,
      listingTitle: item.listingId?.title,
      otherParticipantId
    });
  };

  const renderItem = ({ item }) => {
    // The backend GET /api/inquiries/mine/:userId populates listingId
    const listingTitle = item.listingId?.title || 'Unknown Listing';
    // Fallback if no lastMessage is populated
    const lastMessageText = item.lastMessage?.text || 'Inquiry sent';

    return (
      <TouchableOpacity 
        style={styles.card} 
        onPress={() => handlePress(item)}
        activeOpacity={0.8}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.title} numberOfLines={1}>{listingTitle}</Text>
          <Text style={styles.timeText}>{timeAgo(item.createdAt)}</Text>
        </View>

        <Text style={styles.messageText} numberOfLines={2}>
          {lastMessageText}
        </Text>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (error && inquiries.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => fetchInquiries()}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={inquiries}
        keyExtractor={item => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>You haven't sent or received any inquiries yet.</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#F2F2F7',
  },
  listContainer: {
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1C1C1E',
    flex: 1,
    marginRight: 12,
  },
  timeText: {
    fontSize: 12,
    color: '#8E8E93',
  },
  messageText: {
    fontSize: 14,
    color: '#3A3A3C',
    lineHeight: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
  }
});
