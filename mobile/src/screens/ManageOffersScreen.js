import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  ActivityIndicator, 
  TouchableOpacity, 
  Alert,
  Linking
} from 'react-native';
import { getOffersForListing, acceptOffer, rejectOffer } from '../api/offers';
import { getListingById } from '../api/listings';
import { CURRENT_USER_ID } from '../config/currentUser';
import { timeAgo } from '../utils/time';

export default function ManageOffersScreen({ route }) {
  const { id: listingId, type: listingType } = route.params || {};

  const [offers, setOffers] = useState([]);
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchOffers = async (isPostAction = false) => {
    try {
      if (!isPostAction) setLoading(true);
      setError(null);
      const [offersData, listingData] = await Promise.all([
        getOffersForListing(listingId),
        getListingById(listingId)
      ]);
      
      // If this was an accept action on a barter listing, check if we just closed it
      if (isPostAction && listingType === 'barter') {
        const hasAccepted = offersData.some(o => o.status === 'accepted');
        const previouslyHadAccepted = offers.some(o => o.status === 'accepted');
        if (hasAccepted && !previouslyHadAccepted) {
          Alert.alert("Match Created!", "This listing is now closed — a match has been created.");
        }
      }

      setOffers(offersData);
      setListing(listingData);
    } catch (err) {
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (listingId) {
      fetchOffers();
    }
  }, [listingId]);

  const handleOpenLink = async (url) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert("Error", "Don't know how to open this URL");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const executeAction = async (actionFn, offerId, successMessage) => {
    if (actionLoading) return;
    try {
      setActionLoading(true);
      await actionFn(offerId, CURRENT_USER_ID);
      Alert.alert("Success", successMessage);
      await fetchOffers(true); // Re-fetch list to see auto-rejections
    } catch (err) {
      const serverError = err.response?.data?.error || err.message || 'An unexpected error occurred';
      Alert.alert("Error", serverError);
    } finally {
      setActionLoading(false);
    }
  };

  const confirmAccept = (offerId) => {
    const message = listingType === 'barter' 
      ? "Accept this offer? Other pending offers on this listing will be automatically rejected."
      : listingType === 'job' 
      ? "Accept this application? They will be added to the filled positions."
      : "Accept this enrollment request?";

    Alert.alert("Confirm Accept", message, [
      { text: "Cancel", style: "cancel" },
      { 
        text: "Accept", 
        style: "default",
        onPress: () => executeAction(acceptOffer, offerId, "Offer accepted successfully!")
      }
    ]);
  };

  const confirmReject = (offerId) => {
    Alert.alert("Confirm Reject", "Reject this offer?", [
      { text: "Cancel", style: "cancel" },
      { 
        text: "Reject", 
        style: "destructive",
        onPress: () => executeAction(rejectOffer, offerId, "Offer rejected.")
      }
    ]);
  };

  const renderOfferDetails = (offer) => {
    if (listingType === 'barter') {
      const skill = offer.skillOffered;
      if (!skill) return null;
      return (
        <View style={styles.detailsContainer}>
          <Text style={styles.detailLabel}>Offering: <Text style={styles.detailValue}>{skill.skillName}</Text></Text>
          <Text style={styles.detailLabel}>Experience: <Text style={styles.detailValue}>{skill.yearsOfExperience} years</Text></Text>
          <Text style={styles.detailLabel}>Proficiency: <Text style={styles.detailValue}>{skill.proficiencyLevel}</Text></Text>
          {skill.experienceDetails ? (
            <Text style={styles.detailLabel}>Details: <Text style={styles.detailValue}>{skill.experienceDetails}</Text></Text>
          ) : null}
          
          {skill.portfolioLinks && skill.portfolioLinks.length > 0 && (
            <View style={styles.linksContainer}>
              <Text style={styles.detailLabel}>Portfolio Links:</Text>
              {skill.portfolioLinks.map((link, index) => (
                <TouchableOpacity key={index} onPress={() => handleOpenLink(link)}>
                  <Text style={styles.linkText}>{link}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      );
    } else if (listingType === 'job') {
      return (
        <View style={styles.detailsContainer}>
          {offer.proposedRate != null && (
            <Text style={styles.detailLabel}>Proposed Rate: <Text style={styles.detailValue}>${offer.proposedRate}</Text></Text>
          )}
          <Text style={styles.detailLabel}>Message:</Text>
          <Text style={styles.detailValue}>{offer.message || "No cover letter provided"}</Text>
        </View>
      );
    } else {
      // Paid
      return (
        <View style={styles.detailsContainer}>
          <Text style={styles.detailLabel}>Message:</Text>
          <Text style={styles.detailValue}>{offer.message || "No message provided"}</Text>
        </View>
      );
    }
  };

  const renderItem = ({ item }) => {
    const isPending = item.status === 'pending';
    let statusStyle = styles.statusPending;
    let statusTextStyle = styles.statusTextPending;

    if (item.status === 'accepted') {
      statusStyle = styles.statusAccepted;
      statusTextStyle = styles.statusTextAccepted;
    } else if (item.status === 'rejected') {
      statusStyle = styles.statusRejected;
      statusTextStyle = styles.statusTextRejected;
    }

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.userIdText}>From: {item.fromUserId}</Text>
          <View style={[styles.statusBadge, statusStyle]}>
            <Text style={[styles.statusText, statusTextStyle]}>{item.status.toUpperCase()}</Text>
          </View>
        </View>

        {renderOfferDetails(item)}
        
        <Text style={styles.timeText}>{timeAgo(item.createdAt)}</Text>

        {isPending && (
          <View style={styles.actionRow}>
            <TouchableOpacity 
              style={[styles.actionButton, styles.rejectButton]} 
              onPress={() => confirmReject(item._id)}
              disabled={actionLoading}
            >
              <Text style={styles.rejectButtonText}>Reject</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.actionButton, styles.acceptButton]} 
              onPress={() => confirmAccept(item._id)}
              disabled={actionLoading}
            >
              <Text style={styles.acceptButtonText}>Accept</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (error) {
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
        ListHeaderComponent={
          listingType === 'job' && listing ? (
            <View style={styles.jobHeaderContainer}>
              <Text style={styles.jobHeaderText}>
                {listing.positionsFilled} of {listing.positionsAvailable} positions filled
              </Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {listingType === 'barter' ? "No offers yet." : listingType === 'job' ? "No applications yet." : "No enrollment requests yet."}
            </Text>
          </View>
        }
      />
      {actionLoading && (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color="#FFFFFF" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  listContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#F2F2F7',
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
    marginBottom: 12,
  },
  userIdText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusPending: {
    backgroundColor: '#FFF5E5', // light orange/yellow
  },
  statusAccepted: {
    backgroundColor: '#E8F8F5', // light green
  },
  statusRejected: {
    backgroundColor: '#FDECEE', // light red
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  statusTextPending: {
    color: '#FF9500',
  },
  statusTextAccepted: {
    color: '#34C759',
  },
  statusTextRejected: {
    color: '#FF3B30',
  },
  detailsContainer: {
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 15,
    color: '#8E8E93',
    marginBottom: 4,
    fontWeight: '500',
  },
  detailValue: {
    color: '#1C1C1E',
    fontWeight: '400',
  },
  linksContainer: {
    marginTop: 8,
  },
  linkText: {
    fontSize: 15,
    color: '#007AFF',
    textDecorationLine: 'underline',
    marginTop: 2,
  },
  timeText: {
    fontSize: 12,
    color: '#C7C7CC',
    textAlign: 'right',
    marginBottom: 12,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
    paddingTop: 12,
  },
  actionButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginLeft: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rejectButton: {
    backgroundColor: '#FDECEE',
  },
  rejectButtonText: {
    color: '#FF3B30',
    fontWeight: '600',
    fontSize: 15,
  },
  acceptButton: {
    backgroundColor: '#007AFF',
  },
  acceptButtonText: {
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
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  jobHeaderContainer: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: 1,
    borderColor: '#E8F8F5'
  },
  jobHeaderText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#34C759'
  }
});
