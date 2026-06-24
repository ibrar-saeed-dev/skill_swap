import React, { useEffect, useState, useCallback, useRef } from 'react';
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
import { getListings } from '../api/listings';
import { timeAgo } from '../utils/time';
import { Ionicons } from '@expo/vector-icons';

export default function BrowseScreen({ navigation, route }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  
  const [activeFilter, setActiveFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const isFetchingRef = useRef(false);

  const fetchListings = async (isRefresh = false, currentFilter = activeFilter) => {
    if (isFetchingRef.current) return;
    
    try {
      isFetchingRef.current = true;
      if (!isRefresh) setIsFetchingMore(true);
      if (isRefresh) {
        setPage(1);
        setHasMore(true);
      }
      const fetchPage = isRefresh ? 1 : page;
      if (!hasMore && !isRefresh) return;
      
      const res = await getListings({ 
        type: currentFilter, 
        page: fetchPage, 
        limit: 10 
      });
      
      const newData = res.data || res; // depending on pagination response structure
      
      if (isRefresh) {
        setListings(newData);
      } else {
        // Prevent adding duplicates by checking IDs
        setListings(prev => {
          const newIds = new Set(newData.map(item => item._id));
          const filteredPrev = prev.filter(item => !newIds.has(item._id));
          return [...filteredPrev, ...newData];
        });
      }
      
      if (newData.length < 10) {
        setHasMore(false);
      } else {
        setPage(fetchPage + 1);
      }
      
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to fetch listings');
    } finally {
      setLoading(false);
      setRefreshing(false);
      setIsFetchingMore(false);
      isFetchingRef.current = false;
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchListings(true);
  }, [activeFilter]);

  useEffect(() => {
    if (route.params?.refreshTimestamp) {
      fetchListings(true);
    }
  }, [route.params?.refreshTimestamp]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchListings(true);
  }, [activeFilter]);

  const handleFilterChange = (filter) => {
    if (activeFilter === filter) return;
    setActiveFilter(filter);
  };

  const renderFilterChip = (filter) => {
    const isActive = activeFilter === filter;
    return (
      <TouchableOpacity 
        style={[styles.chip, isActive && styles.chipActive]} 
        onPress={() => handleFilterChange(filter)}
      >
        <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{filter}</Text>
      </TouchableOpacity>
    );
  };

  const renderItem = ({ item }) => {
    const isBarter = item.type === 'barter';
    const isJob = item.type === 'job';
    return (
      <TouchableOpacity 
        style={styles.card} 
        onPress={() => navigation.navigate('ListingDetail', { id: item._id })}
        activeOpacity={0.8}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
          <View style={[styles.badge, isBarter ? styles.badgeBarter : isJob ? styles.badgeJob : styles.badgePaid]}>
            <Text style={styles.badgeText}>{isBarter ? 'Barter' : isJob ? 'Job' : 'Paid'}</Text>
          </View>
        </View>

        <View style={styles.skillsContainer}>
          {isJob ? (
            <>
              <Text style={styles.skillLabel}>Needs: <Text style={styles.skillValue}>{item.skillNeeded?.skillName} {item.skillNeeded?.experienceLevel ? `(${item.skillNeeded.experienceLevel})` : ''}</Text></Text>
              <Text style={styles.skillLabel}>Budget: <Text style={styles.skillValue}>${item.budget}</Text></Text>
              <Text style={styles.skillLabel}>Positions: <Text style={styles.skillValue}>{item.positionsFilled} of {item.positionsAvailable} filled</Text></Text>
            </>
          ) : (
            <>
              <Text style={styles.skillLabel}>Offers: <Text style={styles.skillValue}>{item.skillOffered?.skillName} ({item.skillOffered?.proficiencyLevel})</Text></Text>
              {isBarter ? (
                <Text style={styles.skillLabel}>Wants: <Text style={styles.skillValue}>{item.skillWanted?.skillName}</Text></Text>
              ) : (
                <Text style={styles.skillLabel}>Price: <Text style={styles.skillValue}>${item.price} • {item.duration}</Text></Text>
              )}
            </>
          )}
        </View>

        <Text style={styles.timeText}>{timeAgo(item.createdAt)}</Text>
      </TouchableOpacity>
    );
  };

  if (loading && page === 1 && !refreshing) {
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
        <TouchableOpacity style={styles.retryButton} onPress={() => fetchListings(true)}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.filterContainer}>
        {renderFilterChip('All')}
        {renderFilterChip('Barter')}
        {renderFilterChip('Paid')}
        {renderFilterChip('Job')}
      </View>

      <FlatList
        data={listings}
        keyExtractor={item => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        onEndReached={() => fetchListings(false)}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No listings yet — be the first to post one!</Text>
            </View>
          ) : null
        }
        ListFooterComponent={
          hasMore && listings.length > 0 ? (
            <ActivityIndicator size="small" color="#007AFF" style={styles.footerLoader} />
          ) : null
        }
      />
      <TouchableOpacity 
        style={styles.fab} 
        onPress={() => navigation.navigate('SelectListingType')}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={32} color="#FFFFFF" />
      </TouchableOpacity>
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
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#F2F2F7',
    marginRight: 8,
  },
  chipActive: {
    backgroundColor: '#007AFF',
  },
  chipText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#FFFFFF',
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
    backgroundColor: '#E5F3FF', // Light Blue
  },
  badgePaid: {
    backgroundColor: '#E8F8F5', // Light Green
  },
  badgeJob: {
    backgroundColor: '#FDEBD0', // Light Orange
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333333',
  },
  skillsContainer: {
    marginBottom: 12,
  },
  skillLabel: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 4,
  },
  skillValue: {
    color: '#1C1C1E',
    fontWeight: '500',
  },
  timeText: {
    fontSize: 12,
    color: '#C7C7CC',
    textAlign: 'right',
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
  },
  footerLoader: {
    marginVertical: 16,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  }
});
