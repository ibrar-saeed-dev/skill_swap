import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ActivityIndicator, 
  TouchableOpacity, 
  ScrollView, 
  Alert,
  Linking,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { getListingById } from '../api/listings';
import { startInquiry, getInquiryForListing } from '../api/inquiries';
import { timeAgo } from '../utils/time';
import { CURRENT_USER_ID } from '../config/currentUser';

export default function ListingDetailScreen({ route, navigation }) {
  const { id } = route.params || {};
  
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [existingInquiryThread, setExistingInquiryThread] = useState(null);

  const [modalVisible, setModalVisible] = useState(false);
  const [inquiryText, setInquiryText] = useState('');
  const [submittingInquiry, setSubmittingInquiry] = useState(false);

  const fetchListing = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getListingById(id);
      setListing(data);

      if (data && data.ownerId !== CURRENT_USER_ID && data.status === 'open') {
        const thread = await getInquiryForListing(id, CURRENT_USER_ID);
        setExistingInquiryThread(thread);
      }
    } catch (err) {
      setError(err.message || 'Failed to load listing details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchListing();
    }
  }, [id]);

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

  const renderActionButtons = () => {
    if (!listing) return null;

    const isOwner = listing.ownerId === CURRENT_USER_ID;
    const isBarter = listing.type === 'barter';

    if (isOwner) {
      const btnText = isBarter ? 'Manage Offers' : listing.type === 'job' ? 'Manage Applications' : 'Manage Requests';
      return (
        <TouchableOpacity 
          style={styles.primaryButton}
          onPress={() => navigation.navigate('ManageOffers', { id: listing._id, type: listing.type })}
        >
          <Text style={styles.primaryButtonText}>{btnText}</Text>
        </TouchableOpacity>
      );
    }

    if (listing.status === 'open') {
      const offerBtnText = isBarter ? 'Make an Offer' : listing.type === 'job' ? 'Apply' : 'Request to Enroll';
      return (
        <View style={styles.actionRow}>
          <TouchableOpacity 
            style={[styles.actionButton, styles.primaryButton]}
            onPress={() => navigation.navigate('CreateOffer', { listing })}
          >
            <Text style={styles.primaryButtonText}>{offerBtnText}</Text>
          </TouchableOpacity>
          {existingInquiryThread ? (
            <TouchableOpacity 
              style={[styles.actionButton, styles.secondaryButton]}
              onPress={() => navigation.navigate('InquiryChat', {
                threadId: existingInquiryThread._id,
                listingTitle: listing.title,
                otherParticipantId: listing.ownerId
              })}
            >
              <Text style={styles.secondaryButtonText}>See Queries</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity 
              style={[styles.actionButton, styles.secondaryButton]}
              onPress={() => setModalVisible(true)}
            >
              <Text style={styles.secondaryButtonText}>Ask a Question</Text>
            </TouchableOpacity>
          )}
        </View>
      );
    }

    // Not open, not owner
    return (
      <View style={styles.closedContainer}>
        <Text style={styles.closedText}>This listing is no longer accepting offers.</Text>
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

  if (error || !listing) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{error || 'Listing not found'}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchListing}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isBarter = listing.type === 'barter';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <View style={[styles.badge, isBarter ? styles.badgeBarter : listing.type === 'job' ? styles.badgeJob : styles.badgePaid]}>
          <Text style={styles.badgeText}>{isBarter ? 'Barter' : listing.type === 'job' ? 'Job' : 'Paid'}</Text>
        </View>
        <View style={[styles.statusBadge, listing.status === 'open' ? styles.statusOpen : styles.statusClosed]}>
          <Text style={[styles.statusText, listing.status === 'open' ? styles.statusTextOpen : styles.statusTextClosed]}>
            {listing.status.toUpperCase()}
          </Text>
        </View>
      </View>

      <Text style={styles.title}>{listing.title}</Text>
      <Text style={styles.timeText}>Posted {timeAgo(listing.createdAt)}</Text>
      
      <Text style={styles.description}>{listing.description}</Text>

      {listing.type !== 'job' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skill Offered</Text>
          <View style={styles.card}>
            <Text style={styles.detailLabel}>Name: <Text style={styles.detailValue}>{listing.skillOffered?.skillName}</Text></Text>
            <Text style={styles.detailLabel}>Experience: <Text style={styles.detailValue}>{listing.skillOffered?.yearsOfExperience} years</Text></Text>
            <Text style={styles.detailLabel}>Proficiency: <Text style={styles.detailValue}>{listing.skillOffered?.proficiencyLevel}</Text></Text>
            
            {listing.skillOffered?.experienceDetails ? (
              <Text style={styles.detailLabel}>Details: <Text style={styles.detailValue}>{listing.skillOffered.experienceDetails}</Text></Text>
            ) : null}

            {listing.skillOffered?.portfolioLinks && listing.skillOffered.portfolioLinks.length > 0 && (
              <View style={styles.linksContainer}>
                <Text style={styles.detailLabel}>Portfolio Links:</Text>
                {listing.skillOffered.portfolioLinks.map((link, index) => (
                  <TouchableOpacity key={index} onPress={() => handleOpenLink(link)}>
                    <Text style={styles.linkText}>{link}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{isBarter ? 'Seeking' : listing.type === 'job' ? 'Requirement & Terms' : 'Pricing & Details'}</Text>
        <View style={styles.card}>
          {isBarter ? (
            <>
              <Text style={styles.detailLabel}>Wants: <Text style={styles.detailValue}>{listing.skillWanted?.skillName}</Text></Text>
              {listing.skillWanted?.notes ? (
                <Text style={styles.detailLabel}>Notes: <Text style={styles.detailValue}>{listing.skillWanted.notes}</Text></Text>
              ) : null}
            </>
          ) : listing.type === 'job' ? (
            <>
              <Text style={styles.detailLabel}>Skill Needed: <Text style={styles.detailValue}>{listing.skillNeeded?.skillName}</Text></Text>
              {listing.skillNeeded?.experienceLevel && (
                <Text style={styles.detailLabel}>Experience Level: <Text style={styles.detailValue}>{listing.skillNeeded.experienceLevel}</Text></Text>
              )}
              {listing.skillNeeded?.notes ? (
                <Text style={styles.detailLabel}>Notes: <Text style={styles.detailValue}>{listing.skillNeeded.notes}</Text></Text>
              ) : null}
              <View style={{ height: 1, backgroundColor: '#E5E5EA', marginVertical: 12 }} />
              <Text style={styles.detailLabel}>Budget: <Text style={styles.detailValue}>${listing.budget}</Text></Text>
              <Text style={styles.detailLabel}>Positions: <Text style={styles.detailValue}>{listing.positionsFilled} of {listing.positionsAvailable} filled</Text></Text>
            </>
          ) : (
            <>
              <Text style={styles.detailLabel}>Price: <Text style={styles.detailValue}>${listing.price}</Text></Text>
              <Text style={styles.detailLabel}>Duration: <Text style={styles.detailValue}>{listing.duration}</Text></Text>
              {listing.syllabus ? (
                <Text style={styles.detailLabel}>Syllabus: <Text style={styles.detailValue}>{listing.syllabus}</Text></Text>
              ) : null}
            </>
          )}
        </View>
      </View>

      <View style={styles.footer}>
        {renderActionButtons()}
      </View>

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView 
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Ask a Question</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="What would you like to ask?"
              value={inquiryText}
              onChangeText={setInquiryText}
              multiline
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.modalButtonCancel} 
                onPress={() => {
                  setModalVisible(false);
                  setInquiryText('');
                }}
                disabled={submittingInquiry}
              >
                <Text style={styles.modalButtonCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.modalButtonSend} 
                onPress={async () => {
                  if (!inquiryText.trim()) return;
                  setSubmittingInquiry(true);
                  try {
                    const { thread } = await startInquiry(listing._id, CURRENT_USER_ID, inquiryText.trim());
                    setModalVisible(false);
                    setInquiryText('');
                    const navParams = {
                      threadId: thread._id,
                      listingTitle: listing.title,
                      otherParticipantId: listing.ownerId
                    };
                    navigation.navigate('InquiryChat', navParams);
                  } catch (err) {
                    Alert.alert('Error', err.response?.data?.error || err.message);
                  } finally {
                    setSubmittingInquiry(false);
                  }
                }}
                disabled={!inquiryText.trim() || submittingInquiry}
              >
                {submittingInquiry ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.modalButtonSendText}>Send</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  content: {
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  badgeBarter: {
    backgroundColor: '#E5F3FF',
  },
  badgePaid: {
    backgroundColor: '#E8F8F5',
  },
  badgeJob: {
    backgroundColor: '#FDEBD0',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333333',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusOpen: {
    backgroundColor: '#E8F8F5', // light green
  },
  statusClosed: {
    backgroundColor: '#FDECEE', // light red
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  statusTextOpen: {
    color: '#34C759',
  },
  statusTextClosed: {
    color: '#FF3B30',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  timeText: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: '#3A3A3C',
    lineHeight: 24,
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  detailLabel: {
    fontSize: 15,
    color: '#8E8E93',
    marginBottom: 6,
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
    marginTop: 4,
  },
  footer: {
    marginTop: 16,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: '#007AFF',
    marginRight: 8,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#E5E5EA',
    marginLeft: 8,
  },
  secondaryButtonText: {
    color: '#1C1C1E',
    fontSize: 16,
    fontWeight: '600',
  },
  closedContainer: {
    backgroundColor: '#F2F2F7',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  closedText: {
    fontSize: 15,
    color: '#8E8E93',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    minHeight: 250,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
    color: '#1C1C1E',
  },
  modalInput: {
    backgroundColor: '#F2F2F7',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButtonCancel: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#E5E5EA',
    marginRight: 8,
  },
  modalButtonCancelText: {
    color: '#1C1C1E',
    fontWeight: '600',
    fontSize: 16,
  },
  modalButtonSend: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#007AFF',
    marginLeft: 8,
  },
  modalButtonSendText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  }
});
