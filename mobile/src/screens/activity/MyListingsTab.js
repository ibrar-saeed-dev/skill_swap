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
import { getMyListings, closeListing } from '../../api/listings';
import { CURRENT_USER_ID } from '../../config/currentUser';
import { timeAgo } from '../../utils/time';

export default function MyListingsTab({ navigation }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchListings = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else if (listings.length === 0) setLoading(true);
      
      setError(null);
      const data = await getMyListings(CURRENT_USER_ID);
      setListings(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch your listings');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchListings();
    }, [])
  );

  const onRefresh = () => {
    fetchListings(true);
  };

  const handleCloseListing = (listingId) => {
    Alert.alert(
      "Close Listing?",
      "This cannot be undone in the current version.",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Close Listing", 
          style: "destructive",
          onPress: async () => {
            try {
              await closeListing(listingId, CURRENT_USER_ID);
              fetchListings(true);
            } catch (err) {
              Alert.alert("Error", err.response?.data?.error || err.message);
            }
          }
        }
      ]
    );
  };

  const renderItem = ({ item }) => {
    const isBarter = item.type === 'barter';

    let statusColor = '#E5E5EA'; // closed
    let statusTextColor = '#3A3A3C';
    if (item.status === 'open') {
      statusColor = '#E5F3FF'; // blue
      statusTextColor = '#007AFF';
    } else if (item.status === 'matched') {
      statusColor = '#E8F8F5'; // green
      statusTextColor = '#248A3D';
    }

    return (
      <TouchableOpacity 
        style={styles.card} 
        onPress={() => navigation.navigate('Browse', { screen: 'ListingDetail', params: { id: item._id } })}
        activeOpacity={0.8}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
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

        {item.status === 'open' && (
          <TouchableOpacity 
            style={styles.actionButtonOutline}
            onPress={() => handleCloseListing(item._id)}
          >
            <Text style={styles.actionButtonOutlineText}>Close Listing</Text>
          </TouchableOpacity>
        )}

        {item.status === 'matched' && (
          <TouchableOpacity 
            style={styles.actionButtonPrimary}
            onPress={() => navigation.navigate('ManageOffers', { listingId: item._id, type: item.type })}
          >
            <Text style={styles.actionButtonPrimaryText}>Manage Offers</Text>
          </TouchableOpacity>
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

  if (error && listings.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => fetchListings()}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={listings}
        keyExtractor={item => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>You haven't posted any listings yet.</Text>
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
    fontSize: 18,
    fontWeight: '700',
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
  actionButtonOutline: {
    borderWidth: 1,
    borderColor: '#FF3B30',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  actionButtonOutlineText: {
    color: '#FF3B30',
    fontWeight: '600',
    fontSize: 15,
  },
  actionButtonPrimary: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  actionButtonPrimaryText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 15,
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
