import React, { useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  ActivityIndicator, 
  TouchableOpacity, 
  RefreshControl 
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getMyOffers } from '../../api/offers';
import { CURRENT_USER_ID } from '../../config/currentUser';
import { timeAgo } from '../../utils/time';

export default function MyOffersTab({ navigation }) {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchOffers = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else if (offers.length === 0) setLoading(true);
      
      setError(null);
      const data = await getMyOffers(CURRENT_USER_ID);
      setOffers(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch your offers');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchOffers();
    }, [])
  );

  const onRefresh = () => {
    fetchOffers(true);
  };

  const renderItem = ({ item }) => {
    const isBarter = item.listingId?.type === 'barter';
    
    let statusColor = '#FFF5E5'; // Pending (Yellow)
    let statusTextColor = '#FF9500';
    if (item.status === 'accepted') {
      statusColor = '#E8F8F5'; // Green
      statusTextColor = '#248A3D';
    } else if (item.status === 'rejected') {
      statusColor = '#FFE5E5'; // Red
      statusTextColor = '#D70015';
    }

    return (
      <TouchableOpacity 
        style={styles.card} 
        onPress={() => item.listingId && navigation.navigate('Browse', { screen: 'ListingDetail', params: { id: item.listingId._id } })}
        activeOpacity={0.8}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.title} numberOfLines={1}>
            {item.listingId?.title || 'Unknown Listing'}
          </Text>
          <View style={[styles.badge, isBarter ? styles.badgeBarter : styles.badgePaid]}>
            <Text style={styles.badgeText}>{isBarter ? 'Barter' : 'Paid'}</Text>
          </View>
        </View>

        <View style={styles.statusRow}>
          <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            <Text style={[styles.statusBadgeText, { color: statusTextColor }]}>
              {item.status.toUpperCase()}
            </Text>
          </View>
          <Text style={styles.timeText}>{timeAgo(item.createdAt)}</Text>
        </View>

        {isBarter && item.skillOffered && (
          <View style={styles.detailsContainer}>
            <Text style={styles.detailsLabel}>You offered:</Text>
            <Text style={styles.detailsValue}>
              {item.skillOffered.skillName} ({item.skillOffered.proficiencyLevel})
            </Text>
          </View>
        )}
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

  if (error && offers.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => fetchOffers()}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={offers}
        keyExtractor={item => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>You haven't made any offers yet.</Text>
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
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    flex: 1,
    marginRight: 12,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeBarter: {
    backgroundColor: '#E5F3FF',
  },
  badgePaid: {
    backgroundColor: '#E8F8F5',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333333',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  timeText: {
    fontSize: 12,
    color: '#8E8E93',
  },
  detailsContainer: {
    backgroundColor: '#F9F9F9',
    padding: 12,
    borderRadius: 8,
  },
  detailsLabel: {
    fontSize: 13,
    color: '#8E8E93',
    marginBottom: 4,
  },
  detailsValue: {
    fontSize: 14,
    color: '#3A3A3C',
    fontWeight: '500',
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
