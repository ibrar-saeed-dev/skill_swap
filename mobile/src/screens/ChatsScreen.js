import React, { useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  ActivityIndicator, 
  TouchableOpacity, 
  RefreshControl,
  SafeAreaView
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getMyMatches } from '../api/matches';
import { CURRENT_USER_ID } from '../config/currentUser';
import { timeAgo } from '../utils/time';

export default function ChatsScreen({ navigation }) {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchMatches = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else if (matches.length === 0) setLoading(true);
      
      setError(null);
      const data = await getMyMatches(CURRENT_USER_ID);
      setMatches(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch active chats');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchMatches();
    }, [])
  );

  const onRefresh = () => {
    fetchMatches(true);
  };

  const renderItem = ({ item }) => {
    // Find the OTHER participant
    const otherParticipantId = item.participants.find(p => p !== CURRENT_USER_ID) || 'Unknown User';
    
    // Safely extract listing data populated by the backend
    const listingTitle = item.listingId?.title || 'Listing';
    const isBarter = item.listingId?.type === 'barter';

    return (
      <TouchableOpacity 
        style={styles.card} 
        onPress={() => navigation.navigate('MatchChat', { matchId: item._id, otherParticipantId })}
        activeOpacity={0.8}
      >
        <View style={styles.cardHeader}>
          {/* Note: In the future, this should display a real user name and avatar once User Profiles exist */}
          <Text style={styles.userIdText}>{otherParticipantId}</Text>
          <Text style={styles.timeText}>{timeAgo(item.createdAt)}</Text>
        </View>

        <View style={styles.listingRow}>
          <Text style={styles.listingTitle} numberOfLines={1}>{listingTitle}</Text>
          {item.listingId?.type ? (
            <View style={[styles.badge, isBarter ? styles.badgeBarter : styles.badgePaid]}>
              <Text style={styles.badgeText}>{isBarter ? 'Barter' : 'Paid'}</Text>
            </View>
          ) : null}
        </View>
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

  if (error && matches.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => fetchMatches()}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={matches}
        keyExtractor={item => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No active chats yet — accept or make an offer to start one!</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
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
  userIdText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  timeText: {
    fontSize: 12,
    color: '#8E8E93',
  },
  listingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  listingTitle: {
    flex: 1,
    fontSize: 14,
    color: '#3A3A3C',
    marginRight: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeBarter: {
    backgroundColor: '#E5F3FF', // Light Blue
  },
  badgePaid: {
    backgroundColor: '#E8F8F5', // Light Green
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333333',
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
    lineHeight: 24,
  }
});
