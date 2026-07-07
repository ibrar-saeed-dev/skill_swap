import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TextInput, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  Platform,
  Alert,
  ActivityIndicator,
  Animated
} from 'react-native';
import { getInquiryMessages, sendInquiryMessage } from '../api/inquiries';
import { getSocket } from '../api/socket';
import { uploadToCloudinary } from '../api/cloudinaryUpload';
import * as DocumentPicker from 'expo-document-picker';
import { CURRENT_USER_ID } from '../config/currentUser';
import ChatBubble from '../components/ChatBubble';

export default function InquiryChatScreen({ route, navigation }) {
  const { threadId, listingTitle, otherParticipantId } = route.params || {};

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Socket Status: 'connecting' | 'live' | 'error'
  const [socketStatus, setSocketStatus] = useState('connecting');
  const [socketErrorMsg, setSocketErrorMsg] = useState('');
  
  // Fade animation for the "Live" indicator
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    navigation.setOptions({ title: `Re: ${listingTitle || 'Listing'}` });

    let mounted = true;
    const socket = getSocket();

    const fetchHistoryAndConnect = async () => {
      try {
        const history = await getInquiryMessages(threadId, CURRENT_USER_ID);
        if (mounted) {
          // Reverse because FlatList is inverted
          setMessages(history.reverse());
          setLoading(false);
        }

        const joinPayload = {
          threadType: 'inquiry',
          threadId: threadId,
          userId: CURRENT_USER_ID
        };
        socket.emit('join_thread', joinPayload);

        if (mounted && socketStatus !== 'error') {
          setSocketStatus('live');
          // Fade out the live indicator after 3 seconds
          setTimeout(() => {
            Animated.timing(fadeAnim, {
              toValue: 0,
              duration: 1000,
              useNativeDriver: true
            }).start();
          }, 3000);
        }

      } catch (err) {
        if (mounted) {
          setSocketStatus('error');
          setSocketErrorMsg('Failed to load history or connect.');
          setLoading(false);
        }
      }
    };

    fetchHistoryAndConnect();

    const handleNewMessage = (msg) => {
      if (mounted) {
        setMessages(prev => {
          // Prevent duplicates
          if (prev.some(m => m._id === msg._id)) return prev;
          // Prepend because FlatList is inverted
          return [msg, ...prev];
        });
      }
    };

    const handleJoinError = (data) => {
      if (mounted) {
        setSocketStatus('error');
        setSocketErrorMsg(data.error || 'Unknown connection error');
      }
    };

    socket.on('new_message', handleNewMessage);
    socket.on('join_error', handleJoinError);

    return () => {
      mounted = false;
      socket.off('new_message', handleNewMessage);
      socket.off('join_error', handleJoinError);
    };
  }, [threadId, listingTitle, otherParticipantId]);

  const handleSend = async () => {
    const textToSend = inputText.trim();
    if (!textToSend || sending) return;

    setSending(true);
    setInputText(''); // Optimistic clear

    try {
      const newMessage = await sendInquiryMessage(threadId, CURRENT_USER_ID, textToSend);
      
      // Manually append our own message immediately
      setMessages(prev => {
        if (prev.some(m => m._id === newMessage._id)) return prev;
        return [newMessage, ...prev];
      });

    } catch (err) {
      // Restore input on failure
      setInputText(textToSend);
      Alert.alert('Send Failed', err.response?.data?.error || err.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const pickAndUploadFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      const file = result.assets[0];
      
      setUploading(true);
      setUploadProgress(0);

      const uploadedData = await uploadToCloudinary(file, (percent) => {
        setUploadProgress(percent);
      });

      const filePayload = {
        fileUrl: uploadedData.url,
        fileType: uploadedData.fileType,
        fileName: uploadedData.fileName,
        fileSize: uploadedData.fileSize
      };

      const newMessage = await sendInquiryMessage(threadId, CURRENT_USER_ID, '', filePayload);
      
      setMessages(prev => {
        if (prev.some(m => m._id === newMessage._id)) return prev;
        return [newMessage, ...prev];
      });

    } catch (err) {
      Alert.alert('Upload Failed', err.message || 'An error occurred during file upload');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const renderMessage = ({ item }) => {
    const isMe = item.senderId === CURRENT_USER_ID;
    return (
      <ChatBubble 
        message={item} 
        isMe={isMe} 
      />
    );
  };

  const renderStatusBanner = () => {
    if (socketStatus === 'error') {
      return (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>Live updates unavailable: {socketErrorMsg}</Text>
        </View>
      );
    }
    
    if (socketStatus === 'live') {
      return (
        <Animated.View style={[styles.liveBanner, { opacity: fadeAnim }]}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>Live</Text>
        </Animated.View>
      );
    }

    return (
      <View style={styles.connectingBanner}>
        <ActivityIndicator size="small" color="#8E8E93" style={{ marginRight: 6 }} />
        <Text style={styles.connectingText}>Connecting...</Text>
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

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      {renderStatusBanner()}

      <FlatList
        data={messages}
        keyExtractor={item => item._id}
        renderItem={renderMessage}
        inverted={true}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {uploading && (
        <View style={styles.uploadProgressContainer}>
          <Text style={styles.uploadProgressText}>Uploading... {uploadProgress}%</Text>
        </View>
      )}

      <View style={styles.inputContainer}>
        <TouchableOpacity 
          style={styles.attachButton} 
          onPress={pickAndUploadFile}
          disabled={uploading}
        >
          <Text style={styles.attachButtonText}>+</Text>
        </TouchableOpacity>

        <TextInput
          style={styles.textInput}
          placeholder="Message..."
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxLength={1000}
        />

        <TouchableOpacity 
          style={[styles.sendButton, (!inputText.trim() || sending) && styles.sendButtonDisabled]} 
          onPress={handleSend}
          disabled={!inputText.trim() || sending}
        >
          <Text style={styles.sendButtonText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  errorBanner: {
    backgroundColor: '#FFE5E5',
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  errorBannerText: {
    color: '#D70015',
    fontSize: 13,
    fontWeight: '500',
  },
  liveBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    backgroundColor: '#F2F2F7',
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#34C759',
    marginRight: 6,
  },
  liveText: {
    fontSize: 12,
    color: '#8E8E93',
    fontWeight: '600',
  },
  connectingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    backgroundColor: '#F2F2F7',
  },
  connectingText: {
    fontSize: 12,
    color: '#8E8E93',
    fontWeight: '500',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
    backgroundColor: '#FFFFFF',
  },
  attachButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E5E5EA',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
    marginRight: 8,
  },
  attachButtonText: {
    fontSize: 20,
    color: '#8E8E93',
    fontWeight: '600',
  },
  textInput: {
    flex: 1,
    backgroundColor: '#F2F2F7',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    fontSize: 16,
    color: '#1C1C1E',
    maxHeight: 120,
    minHeight: 40,
  },
  sendButton: {
    marginLeft: 12,
    marginBottom: 10,
  },
  sendButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  sendButtonDisabled: {
    opacity: 0.4,
  },
  uploadProgressContainer: {
    padding: 8,
    backgroundColor: '#E5F3FF',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  uploadProgressText: {
    color: '#007AFF',
    fontSize: 12,
    fontWeight: '600',
  }
});
