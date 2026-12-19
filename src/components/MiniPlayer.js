import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAudio } from '../context/AudioContext';
import { getTrackArtworkUri, cleanTitle } from '../utils/formatters';

const DEFAULT_COVER = require('../../assets/default-cover.png');

export default function MiniPlayer({ onOpenFullPlayer }) {
  const { currentTrack, isPlaying, togglePlayPause, playNextTrack, playbackPosition, playbackDuration } = useAudio();
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [currentTrack?.id]);

  if (!currentTrack) return null;

  const artworkUri = !imageError ? getTrackArtworkUri(currentTrack) : null;
  const imageSource = artworkUri ? { uri: artworkUri } : DEFAULT_COVER;

  const displayTitle =
    currentTrack.title && !currentTrack.title.includes('\uFFFD') && currentTrack.title.trim().length > 0
      ? currentTrack.title
      : cleanTitle(currentTrack.filename || 'Audio Track');

  const displayArtist =
    currentTrack.artist && !currentTrack.artist.includes('\uFFFD') && currentTrack.artist.trim().length > 0
      ? currentTrack.artist
      : 'Local Track';

  const progressPercent =
    playbackDuration > 0
      ? Math.min(Math.max((playbackPosition / playbackDuration) * 100, 0), 100)
      : 0;

  return (
    <View style={styles.wrapper}>
      {/* Top Progress Line */}
      <View style={styles.progressBarBackground}>
        <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
      </View>

      <TouchableOpacity
        style={styles.container}
        onPress={onOpenFullPlayer}
        activeOpacity={0.9}
      >
        {/* Left artwork thumbnail */}
        <View style={styles.artworkContainer}>
          <Image
            source={imageSource}
            style={styles.thumbnailImage}
            onError={() => setImageError(true)}
          />
        </View>

        {/* Track Title & Artist */}
        <View style={styles.textContainer}>
          <Text style={styles.title} numberOfLines={1}>
            {displayTitle}
          </Text>
          <Text style={styles.artist} numberOfLines={1}>
            {displayArtist}
          </Text>
        </View>

        {/* Action Controls */}
        <View style={styles.controls}>
          <TouchableOpacity
            style={styles.playButton}
            onPress={togglePlayPause}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons
              name={isPlaying ? 'pause' : 'play'}
              size={22}
              color="#F8FAFC"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.nextButton}
            onPress={playNextTrack}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="play-skip-forward" size={20} color="#94A3B8" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#1E293B',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  progressBarBackground: {
    height: 3,
    backgroundColor: '#334155',
    width: '100%',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#A855F7',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  artworkContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    overflow: 'hidden',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 2,
  },
  artist: {
    fontSize: 12,
    color: '#94A3B8',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  playButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#A855F7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextButton: {
    padding: 6,
  },
});
