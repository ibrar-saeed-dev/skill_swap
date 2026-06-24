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
import { createListing } from '../api/listings';
import { CURRENT_USER_ID } from '../config/currentUser';

const PROFICIENCY_LEVELS = ['beginner', 'intermediate', 'advanced', 'expert'];

export default function CreateListingScreen({ route, navigation }) {
  const { type } = route.params;
  const isBarter = type === 'barter';
  const isJob = type === 'job';

  // Common Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillOfferedName, setSkillOfferedName] = useState('');
  const [yearsOfExperience, setYearsOfExperience] = useState('');
  const [proficiencyLevel, setProficiencyLevel] = useState('');
  const [experienceDetails, setExperienceDetails] = useState('');
  const [portfolioLinks, setPortfolioLinks] = useState(['']);

  // Barter Specific
  const [skillWantedName, setSkillWantedName] = useState('');
  const [skillWantedNotes, setSkillWantedNotes] = useState('');

  // Paid Specific
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('');
  const [syllabus, setSyllabus] = useState('');

  // Job Specific
  const [jobSkillName, setJobSkillName] = useState('');
  const [jobExperienceLevel, setJobExperienceLevel] = useState('');
  const [jobNotes, setJobNotes] = useState('');
  const [budget, setBudget] = useState('');
  const [positionsAvailable, setPositionsAvailable] = useState('1');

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
    if (!title.trim() || !description.trim()) return false;

    if (isBarter || !isJob) {
      if (!skillOfferedName.trim() || !proficiencyLevel) return false;
      const years = parseInt(yearsOfExperience, 10);
      if (isNaN(years) || years < 0) return false;
    }

    if (isBarter) {
      if (!skillWantedName.trim()) return false;
    } else if (isJob) {
      if (!jobSkillName.trim()) return false;
      const parsedBudget = parseFloat(budget);
      if (isNaN(parsedBudget) || parsedBudget < 0) return false;
      const parsedPositions = parseInt(positionsAvailable, 10);
      if (isNaN(parsedPositions) || parsedPositions < 1) return false;
    } else {
      // Paid
      if (!duration.trim()) return false;
      const parsedPrice = parseFloat(price);
      if (isNaN(parsedPrice) || parsedPrice < 0) return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!isFormValid()) return;

    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        ownerId: CURRENT_USER_ID,
        type,
        title: title.trim(),
        description: description.trim(),
      };

      if (!isJob) {
        payload.skillOffered = {
          skillName: skillOfferedName.trim(),
          yearsOfExperience: parseInt(yearsOfExperience, 10),
          proficiencyLevel,
          experienceDetails: experienceDetails.trim(),
          portfolioLinks: portfolioLinks.filter(link => link.trim() !== '')
        };
      }

      if (isBarter) {
        payload.skillWanted = {
          skillName: skillWantedName.trim(),
          notes: skillWantedNotes.trim()
        };
      } else if (isJob) {
        payload.skillNeeded = {
          skillName: jobSkillName.trim(),
          experienceLevel: jobExperienceLevel || undefined,
          notes: jobNotes.trim()
        };
        payload.budget = parseFloat(budget);
        payload.positionsAvailable = parseInt(positionsAvailable, 10);
      } else {
        // Paid
        payload.price = parseFloat(price);
        payload.duration = duration.trim();
        if (syllabus.trim()) {
          payload.syllabus = syllabus.trim();
        }
      }

      await createListing(payload);
      
      Alert.alert(
        "Listing Posted!",
        "Your listing is now live.",
        [{ text: "OK", onPress: () => navigation.navigate('BrowseListings', { refreshTimestamp: Date.now() }) }]
      );
    } catch (err) {
      const serverError = err.response?.data?.error || err.message || 'An unexpected error occurred';
      setError(serverError);
    } finally {
      setSubmitting(false);
    }
  };

  const renderProficiencyChips = (currentLevel, setLevel) => (
    <View style={styles.chipContainer}>
      {PROFICIENCY_LEVELS.map((level) => {
        const isActive = currentLevel === level;
        return (
          <TouchableOpacity 
            key={level}
            style={[styles.chip, isActive && styles.chipActive]}
            onPress={() => setLevel(level)}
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
          <Text style={styles.headerTitle}>
            {isBarter ? 'Creating a Barter Listing' : isJob ? 'Creating a Job Listing' : 'Creating a Paid Listing'}
          </Text>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>The Basics</Text>
          
          <Text style={styles.label}>Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Need Logo, Offer Backend"
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>Description *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe what you want and what you're offering..."
            multiline
            numberOfLines={4}
            value={description}
            onChangeText={setDescription}
          />
        </View>

        {!isJob && (
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>What are you offering? *</Text>
            
            <Text style={styles.label}>Skill Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. NodeJS"
              value={skillOfferedName}
              onChangeText={setSkillOfferedName}
            />

            <Text style={styles.label}>Years of Experience *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 5"
              keyboardType="numeric"
              value={yearsOfExperience}
              onChangeText={setYearsOfExperience}
            />

            <Text style={styles.label}>Proficiency Level *</Text>
            {renderProficiencyChips(proficiencyLevel, setProficiencyLevel)}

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
        )}

        {isBarter ? (
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>What do you want to learn in exchange?</Text>
            
            <Text style={styles.label}>Skill Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Figma"
              value={skillWantedName}
              onChangeText={setSkillWantedName}
            />

            <Text style={styles.label}>Notes (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Any specific requirements..."
              multiline
              numberOfLines={4}
              value={skillWantedNotes}
              onChangeText={setSkillWantedNotes}
            />
          </View>
        ) : isJob ? (
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>What skill do you need? *</Text>
            
            <Text style={styles.label}>Skill Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Graphic Design"
              value={jobSkillName}
              onChangeText={setJobSkillName}
            />

            <Text style={styles.label}>Experience Level (Optional)</Text>
            {renderProficiencyChips(jobExperienceLevel, setJobExperienceLevel)}

            <Text style={styles.label}>Notes (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Details about what you need..."
              multiline
              numberOfLines={4}
              value={jobNotes}
              onChangeText={setJobNotes}
            />

            <Text style={styles.sectionTitle} style={{ marginTop: 24, fontSize: 18, fontWeight: '700' }}>Pricing & Setup</Text>
            
            <Text style={styles.label}>Budget ($) *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 200"
              keyboardType="numeric"
              value={budget}
              onChangeText={setBudget}
            />

            <Text style={styles.label}>Positions Available *</Text>
            <TextInput
              style={styles.input}
              placeholder="How many people do you want to hire?"
              keyboardType="numeric"
              value={positionsAvailable}
              onChangeText={setPositionsAvailable}
            />
          </View>
        ) : (
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Pricing & Setup</Text>
            
            <Text style={styles.label}>Price ($) *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 100"
              keyboardType="numeric"
              value={price}
              onChangeText={setPrice}
            />

            <Text style={styles.label}>Duration *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 4 weeks"
              value={duration}
              onChangeText={setDuration}
            />

            <Text style={styles.label}>Roadmap / what you'll teach (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Week 1: Basics..."
              multiline
              numberOfLines={4}
              value={syllabus}
              onChangeText={setSyllabus}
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
            <Text style={styles.submitButtonText}>Post Listing</Text>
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
    backgroundColor: '#E8F8F5',
    padding: 12,
    borderRadius: 8,
    marginBottom: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#34C759',
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#248A3D',
    textTransform: 'uppercase',
  },
  formSection: {
    marginBottom: 24,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#3A3A3C',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#F2F2F7',
    borderWidth: 1,
    borderColor: '#E5E5EA',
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
    backgroundColor: '#F2F2F7',
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  chipActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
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
