import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatTime, getTrackArtworkUri, cleanTitle } from '../utils/formatters';

const DEFAULT_COVER = require('../../assets/default-cover.png');

export default function SongItem({ track, isCurrent, isPlaying, onPress }) {
  const [imageError, setImageError] = useState(false);
  const artworkUri = !imageError ? getTrackArtworkUri(track) : null;
  const imageSource = artworkUri ? { uri: artworkUri } : DEFAULT_COVER;

  const displayTitle =
    track.title && !track.title.includes('\uFFFD') && track.title.trim().length > 0
      ? track.title
      : cleanTitle(track.filename || 'Audio Track');

  const displayArtist =
    track.artist && !track.artist.includes('\uFFFD') && track.artist.trim().length > 0
      ? track.artist
      : 'Local Track';

  return (
    <TouchableOpacity
      style={[styles.container, isCurrent && styles.activeContainer]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.artworkBox, isCurrent && styles.activeArtworkBox]}>
        <Image
          source={imageSource}
          style={styles.artworkImage}
          onError={() => setImageError(true)}
        />
        {isCurrent && isPlaying && (
          <View style={styles.playingOverlay}>
            <Ionicons name="musical-notes" size={14} color="#FFFFFF" />
          </View>
        )}
      </View>

      <View style={styles.infoContainer}>
        <Text
          style={[styles.title, isCurrent && styles.activeTitle]}
          numberOfLines={1}
        >
          {displayTitle}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.artist} numberOfLines={1}>
            {displayArtist}
          </Text>
          <Text style={styles.bullet}>•</Text>
          <Text style={styles.duration}>
            {track.duration ? formatTime(track.duration) : '--:--'}
          </Text>
          {track.isSample && (
            <View style={styles.sampleBadge}>
              <Text style={styles.sampleText}>Sample</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.trailing}>
        {isCurrent ? (
          <View style={styles.playingIndicator}>
            <Ionicons
              name={isPlaying ? 'volume-high' : 'pause'}
              size={18}
              color="#A855F7"
            />
          </View>
        ) : (
          <Ionicons name="play" size={16} color="#64748B" />
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 14,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  activeContainer: {
    backgroundColor: 'rgba(168, 85, 247, 0.1)',
    borderColor: 'rgba(168, 85, 247, 0.4)',
  },
  artworkBox: {
    width: 46,
    height: 46,
    borderRadius: 10,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    overflow: 'hidden',
  },
  artworkImage: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
  fallbackArt: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
  playingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(168, 85, 247, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeArtworkBox: {
    borderWidth: 2,
    borderColor: '#C084FC',
  },
  infoContainer: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F1F5F9',
    marginBottom: 4,
  },
  activeTitle: {
    color: '#C084FC',
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  artist: {
    fontSize: 12,
    color: '#94A3B8',
    maxWidth: 140,
  },
  bullet: {
    fontSize: 12,
    color: '#64748B',
    marginHorizontal: 6,
  },
  duration: {
    fontSize: 12,
    color: '#64748B',
  },
  sampleBadge: {
    marginLeft: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
  },
  sampleText: {
    fontSize: 10,
    color: '#38BDF8',
    fontWeight: '600',
  },
  trailing: {
    paddingLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playingIndicator: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(168, 85, 247, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
