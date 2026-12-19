import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Animated,
  Easing,
  Dimensions,
  Image,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { Ionicons } from '@expo/vector-icons';
import { useAudio } from '../context/AudioContext';
import { formatTime, getTrackArtworkUri, cleanTitle } from '../utils/formatters';

const DEFAULT_COVER = require('../../assets/default-cover.png');

const { width } = Dimensions.get('window');
const VINYL_SIZE = width * 0.72;
const CENTER_SIZE = VINYL_SIZE * 0.42;

export default function FullPlayerModal({ visible, onClose }) {
  const {
    currentTrack,
    isPlaying,
    isBuffering,
    playbackPosition,
    playbackDuration,
    isLooping,
    isShuffle,
    togglePlayPause,
    playNextTrack,
    playPrevTrack,
    seekTo,
    toggleLoop,
    toggleShuffle,
  } = useAudio();

  const [isSeeking, setIsSeeking] = useState(false);
  const [seekValue, setSeekValue] = useState(0);
  const [imageError, setImageError] = useState(false);

  // Reset image error on song change
  useEffect(() => {
    setImageError(false);
  }, [currentTrack?.id]);

  // Vinyl rotation animation
  const spinValue = useRef(new Animated.Value(0)).current;
  const spinAnim = useRef(null);

  useEffect(() => {
    if (isPlaying) {
      spinAnim.current = Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 12000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
      spinAnim.current.start();
    } else {
      if (spinAnim.current) {
        spinAnim.current.stop();
      }
    }
  }, [isPlaying]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  if (!currentTrack) return null;

  const currentSliderPosition = isSeeking ? seekValue : playbackPosition;
  const artworkUri = !imageError ? getTrackArtworkUri(currentTrack) : null;
  const imageSource = artworkUri ? { uri: artworkUri } : DEFAULT_COVER;

  const displayTitle =
    currentTrack.title && !currentTrack.title.includes('\uFFFD') && currentTrack.title.trim().length > 0
      ? currentTrack.title
      : cleanTitle(currentTrack.filename || 'Audio Track');

  const displayArtist =
    currentTrack.artist && !currentTrack.artist.includes('\uFFFD') && currentTrack.artist.trim().length > 0
      ? currentTrack.artist
      : 'Local Audio Track';

  return (
    <Modal
      animationType="slide"
      transparent={false}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Top Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.collapseBtn}
            onPress={onClose}
            hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
          >
            <Ionicons name="chevron-down" size={28} color="#F8FAFC" />
          </TouchableOpacity>
          <View style={styles.headerTitleWrap}>
            <Text style={styles.headerSub}>PLAYING FROM LIBRARY</Text>
            <Text style={styles.headerTitle} numberOfLines={1}>
              Rk Music
            </Text>
          </View>
          <View style={{ width: 28 }} />
        </View>

        {/* Center Vinyl Disc Artwork */}
        <View style={styles.artworkSection}>
          <View style={styles.discShadow}>
            <Animated.View
              style={[
                styles.vinylDisc,
                { transform: [{ rotate: spin }] },
              ]}
            >
              {/* Grooves */}
              <View style={styles.vinylGroove1}>
                <View style={styles.vinylGroove2}>
                  {/* Center Label / Artwork */}
                  <View style={styles.vinylCenter}>
                    <Image
                      source={imageSource}
                      style={styles.centerArtwork}
                      onError={() => setImageError(true)}
                    />
                  </View>
                </View>
              </View>
            </Animated.View>
          </View>
        </View>

        {/* Track Details */}
        <View style={styles.trackDetails}>
          <Text style={styles.trackTitle} numberOfLines={1}>
            {displayTitle}
          </Text>
          <Text style={styles.trackArtist} numberOfLines={1}>
            {displayArtist}
          </Text>
        </View>

        {/* Scrubber / Slider */}
        <View style={styles.progressSection}>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={playbackDuration > 0 ? playbackDuration : 1}
            value={currentSliderPosition}
            minimumTrackTintColor="#A855F7"
            maximumTrackTintColor="#334155"
            thumbTintColor="#C084FC"
            onValueChange={(val) => {
              setIsSeeking(true);
              setSeekValue(val);
            }}
            onSlidingComplete={async (val) => {
              await seekTo(val);
              setIsSeeking(false);
            }}
          />
          <View style={styles.timeRow}>
            <Text style={styles.timeText}>{formatTime(currentSliderPosition)}</Text>
            <Text style={styles.timeText}>{formatTime(playbackDuration)}</Text>
          </View>
        </View>

        {/* Controls */}
        <View style={styles.controlsRow}>
          {/* Shuffle Button */}
          <TouchableOpacity
            style={styles.utilBtn}
            onPress={toggleShuffle}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons
              name="shuffle"
              size={24}
              color={isShuffle ? '#A855F7' : '#64748B'}
            />
          </TouchableOpacity>

          {/* Previous Button */}
          <TouchableOpacity
            style={styles.mainCtrlBtn}
            onPress={playPrevTrack}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="play-skip-back" size={28} color="#F8FAFC" />
          </TouchableOpacity>

          {/* Play / Pause Primary Button */}
          <TouchableOpacity
            style={styles.primaryPlayBtn}
            onPress={togglePlayPause}
            activeOpacity={0.8}
          >
            <Ionicons
              name={
                isBuffering
                  ? 'hourglass-outline'
                  : isPlaying
                  ? 'pause'
                  : 'play'
              }
              size={36}
              color="#F8FAFC"
              style={{ marginLeft: isPlaying ? 0 : 3 }}
            />
          </TouchableOpacity>

          {/* Next Button */}
          <TouchableOpacity
            style={styles.mainCtrlBtn}
            onPress={playNextTrack}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="play-skip-forward" size={28} color="#F8FAFC" />
          </TouchableOpacity>

          {/* Loop / Repeat Button */}
          <TouchableOpacity
            style={styles.utilBtn}
            onPress={toggleLoop}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons
              name="repeat"
              size={24}
              color={isLooping ? '#A855F7' : '#64748B'}
            />
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 40,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  collapseBtn: {
    padding: 4,
  },
  headerTitleWrap: {
    alignItems: 'center',
  },
  headerSub: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94A3B8',
    letterSpacing: 1.5,
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F8FAFC',
    marginTop: 2,
  },
  artworkSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
  },
  discShadow: {
    shadowColor: '#A855F7',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 20,
  },
  vinylDisc: {
    width: VINYL_SIZE,
    height: VINYL_SIZE,
    borderRadius: VINYL_SIZE / 2,
    backgroundColor: '#1E293B',
    borderWidth: 8,
    borderColor: '#020617',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vinylGroove1: {
    width: VINYL_SIZE * 0.78,
    height: VINYL_SIZE * 0.78,
    borderRadius: (VINYL_SIZE * 0.78) / 2,
    borderWidth: 2,
    borderColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vinylGroove2: {
    width: VINYL_SIZE * 0.58,
    height: VINYL_SIZE * 0.58,
    borderRadius: (VINYL_SIZE * 0.58) / 2,
    borderWidth: 2,
    borderColor: '#475569',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vinylCenter: {
    width: CENTER_SIZE,
    height: CENTER_SIZE,
    borderRadius: CENTER_SIZE / 2,
    backgroundColor: '#0F172A',
    borderWidth: 3,
    borderColor: '#A855F7',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  centerArtwork: {
    width: '100%',
    height: '100%',
    borderRadius: CENTER_SIZE / 2,
  },
  trackDetails: {
    alignItems: 'center',
    marginVertical: 8,
  },
  trackTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#F8FAFC',
    textAlign: 'center',
    marginBottom: 6,
  },
  trackArtist: {
    fontSize: 15,
    color: '#94A3B8',
    textAlign: 'center',
  },
  progressSection: {
    width: '100%',
    marginVertical: 12,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  timeText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  utilBtn: {
    padding: 8,
  },
  mainCtrlBtn: {
    padding: 8,
  },
  primaryPlayBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#A855F7',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#A855F7',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
  },
});
