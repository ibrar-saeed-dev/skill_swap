import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { createOffer } from '../api/offers';
import { CURRENT_USER_ID } from '../config/currentUser';

const PROFICIENCY_LEVELS = ['beginner', 'intermediate', 'advanced', 'expert'];

export default function CreateOfferScreen({ route, navigation }) {
  const { listing } = route.params;
  const isBarter = listing.type === 'barter';
  const isJob = listing.type === 'job';

  // Barter Form State
  const [skillName, setSkillName] = useState('');
  const [yearsOfExperience, setYearsOfExperience] = useState('');
  const [proficiencyLevel, setProficiencyLevel] = useState('');
  const [experienceDetails, setExperienceDetails] = useState('');
  const [portfolioLinks, setPortfolioLinks] = useState(['']);

  // Paid/Job Form State
  const [message, setMessage] = useState('');
  const [proposedRate, setProposedRate] = useState('');

  // UI State
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleAddLink = () => {
    setPortfolioLinks([...portfolioLinks, '']);
  };

  const handleLinkChange = (text, index) => {
    const newLinks = [...portfolioLinks];
    newLinks[index] = text;
    setPortfolioLinks(newLinks);
  };

  const isFormValid = () => {
    if (isBarter) {
      if (!skillName.trim()) return false;
      if (!proficiencyLevel) return false;
      
      const years = parseInt(yearsOfExperience, 10);
      if (isNaN(years) || years < 0) return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!isFormValid()) return;

    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        listingId: listing._id,
        fromUserId: CURRENT_USER_ID
      };

      if (isBarter) {
        payload.skillOffered = {
          skillName: skillName.trim(),
          yearsOfExperience: parseInt(yearsOfExperience, 10),
          proficiencyLevel,
          experienceDetails: experienceDetails.trim(),
          portfolioLinks: portfolioLinks.filter(link => link.trim() !== '')
        };
      } else {
        payload.message = message.trim();
        if (isJob && proposedRate.trim() !== '') {
          payload.proposedRate = parseFloat(proposedRate);
        }
      }

      await createOffer(payload);
      
      Alert.alert(
        isBarter ? "Offer sent!" : isJob ? "Application sent!" : "Request sent!",
        `Your ${isBarter ? 'offer' : isJob ? 'application' : 'enrollment request'} has been sent to the owner.`,
        [{ text: "OK", onPress: () => navigation.goBack() }]
      );
    } catch (err) {
      const serverError = err.response?.data?.error || err.message || 'An unexpected error occurred';
      setError(serverError);
    } finally {
      setSubmitting(false);
    }
  };

  const renderProficiencyChips = () => (
    <View style={styles.chipContainer}>
      {PROFICIENCY_LEVELS.map((level) => {
        const isActive = proficiencyLevel === level;
        return (
          <TouchableOpacity 
            key={level}
            style={[styles.chip, isActive && styles.chipActive]}
            onPress={() => setProficiencyLevel(level)}
          >
            <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
              {level.charAt(0).toUpperCase() + level.slice(1)}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={80}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        
        {error && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{error}</Text>
          </View>
        )}

        <View style={styles.headerBox}>
          <Text style={styles.headerLabel}>Applying to:</Text>
          <Text style={styles.headerTitle}>{listing.title}</Text>
        </View>

        {isBarter ? (
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>What are you offering?</Text>
            
            <Text style={styles.label}>Skill Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Graphic Design"
              value={skillName}
              onChangeText={setSkillName}
            />

            <Text style={styles.label}>Years of Experience *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 3"
              keyboardType="numeric"
              value={yearsOfExperience}
              onChangeText={setYearsOfExperience}
            />

            <Text style={styles.label}>Proficiency Level *</Text>
            {renderProficiencyChips()}

            <Text style={styles.label}>Experience Details (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Tell them about your past work..."
              multiline
              numberOfLines={4}
              value={experienceDetails}
              onChangeText={setExperienceDetails}
            />

            <Text style={styles.label}>Portfolio Links (Optional)</Text>
            {portfolioLinks.map((link, index) => (
              <TextInput
                key={index}
                style={[styles.input, { marginBottom: 8 }]}
                placeholder="https://..."
                autoCapitalize="none"
                keyboardType="url"
                value={link}
                onChangeText={(text) => handleLinkChange(text, index)}
              />
            ))}
            <TouchableOpacity style={styles.addLinkButton} onPress={handleAddLink}>
              <Text style={styles.addLinkText}>+ Add another link</Text>
            </TouchableOpacity>
          </View>
        ) : isJob ? (
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Apply for Job</Text>
            
            <Text style={styles.label}>Proposed Rate ($) (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 150"
              keyboardType="numeric"
              value={proposedRate}
              onChangeText={setProposedRate}
            />

            <Text style={styles.label}>Cover Letter / Message (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Tell them why you're a great fit..."
              multiline
              numberOfLines={4}
              value={message}
              onChangeText={setMessage}
            />
          </View>
        ) : (
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Request to Enroll</Text>
            <Text style={styles.label}>Message to Teacher (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Tell the teacher why you want to join..."
              multiline
              numberOfLines={4}
              value={message}
              onChangeText={setMessage}
            />
          </View>
        )}

      </ScrollView>
      
      <View style={styles.footer}>
        <TouchableOpacity 
          style={[
            styles.submitButton, 
            (!isFormValid() || submitting) && styles.submitButtonDisabled
          ]}
          onPress={handleSubmit}
          disabled={!isFormValid() || submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitButtonText}>
              {isBarter ? 'Submit Offer' : isJob ? 'Submit Application' : 'Request to Enroll'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
  errorBanner: {
    backgroundColor: '#FFE5E5',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FF3B30'
  },
  errorBannerText: {
    color: '#D70015',
    fontWeight: '600',
    fontSize: 14,
    textAlign: 'center'
  },
  headerBox: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  headerLabel: {
    fontSize: 13,
    color: '#8E8E93',
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  formSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 16,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#3A3A3C',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D1D6',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1C1C1E',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#E5E5EA',
    marginRight: 8,
    marginBottom: 8,
  },
  chipActive: {
    backgroundColor: '#007AFF',
  },
  chipText: {
    fontSize: 14,
    color: '#3A3A3C',
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  addLinkButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
  },
  addLinkText: {
    color: '#007AFF',
    fontSize: 15,
    fontWeight: '600',
  },
  footer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  submitButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#B0D4FF',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  }
});
