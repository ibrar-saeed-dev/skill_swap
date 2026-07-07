import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Modal, Linking, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useAudioPlayer } from 'expo-audio';
import { timeAgo } from '../utils/time';

// Helper to format bytes
const formatBytes = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

const VideoModal = ({ visible, fileUrl, onClose }) => {
  const player = useVideoPlayer(fileUrl, player => {
    player.play();
  });

  return (
    <Modal visible={visible} transparent={true} animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalContainer}>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Ionicons name="close" size={32} color="#FFFFFF" />
        </TouchableOpacity>
        <VideoView
          player={player}
          style={styles.fullscreenMedia}
          nativeControls={true}
        />
      </View>
    </Modal>
  );
};

const AudioPlayerBubble = ({ fileUrl, fileName, fileSize, isMe }) => {
  const player = useAudioPlayer(fileUrl);

  const handlePlayAudio = () => {
    if (player.playing) {
      player.pause();
    } else {
      player.play();
    }
  };

  return (
    <View style={styles.audioContainer}>
      <TouchableOpacity onPress={handlePlayAudio} style={styles.playButton}>
        <Ionicons 
          name={player.playing ? "pause" : "play"} 
          size={20} 
          color={isMe ? '#007AFF' : '#FFFFFF'} 
        />
      </TouchableOpacity>
      <View style={styles.audioInfo}>
        <Text style={[styles.audioName, isMe ? styles.bubbleTextMe : styles.bubbleTextOther]} numberOfLines={1}>
          {fileName || 'Voice Message'}
        </Text>
        <Text style={[styles.audioSize, isMe ? styles.audioSizeMe : styles.audioSizeOther]}>
          {formatBytes(fileSize)}
        </Text>
      </View>
    </View>
  );
};

export default function ChatBubble({ message, isMe }) {
  const { text, type, fileUrl, fileType, fileName, fileSize, createdAt } = message;
  
  const [modalVisible, setModalVisible] = useState(false);
  const [hasError, setHasError] = useState(false);

  const renderContent = () => {
    if (type === 'text' || !type) {
      return (
        <Text style={[styles.bubbleText, isMe ? styles.bubbleTextMe : styles.bubbleTextOther]}>
          {text}
        </Text>
      );
    }

    if (type === 'file') {
      if (fileType === 'image') {
        return (
          <TouchableOpacity onPress={() => setModalVisible(true)} activeOpacity={0.8}>
            {hasError ? (
              <View style={[styles.mediaFallback, isMe ? styles.fallbackMe : styles.fallbackOther]}>
                <Ionicons name="image-outline" size={24} color={isMe ? '#FFFFFF' : '#8E8E93'} />
                <Text style={isMe ? styles.fallbackTextMe : styles.fallbackTextOther}>Image failed to load</Text>
              </View>
            ) : (
              <Image 
                source={{ uri: fileUrl }} 
                style={styles.mediaThumbnail} 
                onError={() => setHasError(true)}
              />
            )}
          </TouchableOpacity>
        );
      }

      if (fileType === 'video') {
        const thumbUrl = fileUrl.replace(/\.[^/.]+$/, ".jpg");
        return (
          <TouchableOpacity onPress={() => setModalVisible(true)} activeOpacity={0.8} style={styles.videoThumbContainer}>
            {hasError ? (
              <View style={[styles.mediaFallback, isMe ? styles.fallbackMe : styles.fallbackOther]}>
                <Ionicons name="videocam-outline" size={24} color={isMe ? '#FFFFFF' : '#8E8E93'} />
                <Text style={isMe ? styles.fallbackTextMe : styles.fallbackTextOther}>Video failed to load</Text>
              </View>
            ) : (
              <>
                <Image 
                  source={{ uri: thumbUrl }} 
                  style={styles.mediaThumbnail} 
                  onError={() => setHasError(true)} 
                />
                <View style={styles.playOverlay}>
                  <Ionicons name="play-circle" size={48} color="#FFFFFF" />
                </View>
              </>
            )}
          </TouchableOpacity>
        );
      }

      if (fileType === 'audio') {
        return <AudioPlayerBubble fileUrl={fileUrl} fileName={fileName} fileSize={fileSize} isMe={isMe} />;
      }

      // Default raw document
      return (
        <TouchableOpacity 
          style={styles.rawContainer} 
          onPress={() => Linking.openURL(fileUrl).catch(()=>setHasError(true))}
        >
          <View style={[styles.fileIconBox, isMe ? styles.fileIconBoxMe : styles.fileIconBoxOther]}>
            <Ionicons name="document-text" size={24} color={isMe ? '#007AFF' : '#8E8E93'} />
          </View>
          <View style={styles.fileInfo}>
            <Text style={[styles.fileName, isMe ? styles.bubbleTextMe : styles.bubbleTextOther]} numberOfLines={1}>
              {fileName}
            </Text>
            <Text style={[styles.fileSize, isMe ? styles.audioSizeMe : styles.audioSizeOther]}>
              {formatBytes(fileSize)}
            </Text>
          </View>
        </TouchableOpacity>
      );
    }
    
    return null; 
  };

  return (
    <View style={[styles.messageWrapper, isMe ? styles.messageWrapperMe : styles.messageWrapperOther]}>
      <View style={[
        styles.bubble, 
        isMe ? styles.bubbleMe : styles.bubbleOther,
        (type === 'file' && (fileType === 'image' || fileType === 'video')) && styles.bubbleMedia 
      ]}>
        {renderContent()}
      </View>
      <Text style={styles.timeText}>{timeAgo(createdAt)}</Text>

      {/* Fullscreen Modal for Image/Video */}
      {fileType === 'image' && (
        <Modal visible={modalVisible} transparent={true} animationType="fade" onRequestClose={() => setModalVisible(false)}>
          <View style={styles.modalContainer}>
            <TouchableOpacity style={styles.closeButton} onPress={() => setModalVisible(false)}>
              <Ionicons name="close" size={32} color="#FFFFFF" />
            </TouchableOpacity>
            <Image source={{ uri: fileUrl }} style={styles.fullscreenMedia} resizeMode="contain" />
          </View>
        </Modal>
      )}

      {fileType === 'video' && modalVisible && (
        <VideoModal visible={modalVisible} fileUrl={fileUrl} onClose={() => setModalVisible(false)} />
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  messageWrapper: {
    marginBottom: 16,
    maxWidth: '80%',
  },
  messageWrapperMe: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  messageWrapperOther: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  bubble: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  bubbleMe: {
    backgroundColor: '#007AFF',
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: '#E5E5EA',
    borderBottomLeftRadius: 4,
  },
  bubbleMedia: {
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  bubbleText: {
    fontSize: 16,
    lineHeight: 22,
  },
  bubbleTextMe: {
    color: '#FFFFFF',
  },
  bubbleTextOther: {
    color: '#1C1C1E',
  },
  timeText: {
    fontSize: 11,
    color: '#8E8E93',
    marginTop: 4,
    marginHorizontal: 4,
  },
  mediaThumbnail: {
    width: 220,
    height: 160,
    borderRadius: 16,
    backgroundColor: '#D1D1D6',
  },
  videoThumbContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  playOverlay: {
    position: 'absolute',
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 24,
  },
  mediaFallback: {
    width: 220,
    height: 160,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fallbackMe: {
    backgroundColor: '#0056b3',
  },
  fallbackOther: {
    backgroundColor: '#D1D1D6',
  },
  fallbackTextMe: {
    color: '#FFFFFF',
    marginTop: 8,
    fontSize: 13,
  },
  fallbackTextOther: {
    color: '#8E8E93',
    marginTop: 8,
    fontSize: 13,
  },
  audioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 160,
  },
  playButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  audioInfo: {
    flex: 1,
  },
  audioName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  audioSizeMe: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
  },
  audioSizeOther: {
    color: '#8E8E93',
    fontSize: 12,
  },
  rawContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 180,
  },
  fileIconBox: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  fileIconBoxMe: {
    backgroundColor: '#FFFFFF',
  },
  fileIconBoxOther: {
    backgroundColor: '#FFFFFF',
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 2,
  },
  fileSize: {
    fontSize: 12,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 20,
    right: 20,
    zIndex: 1,
    padding: 8,
  },
  fullscreenMedia: {
    width: '100%',
    height: '80%',
  }
});
