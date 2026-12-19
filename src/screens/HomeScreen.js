import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAudio } from '../context/AudioContext';
import Header from '../components/Header';
import SongItem from '../components/SongItem';

export default function HomeScreen({ onOpenFullPlayer }) {
  const {
    playlist,
    currentTrack,
    isPlaying,
    playTrack,
    permissionGranted,
    scanDeviceAudio,
    pickAudioFile,
  } = useAudio();

  const [searchQuery, setSearchQuery] = useState('');

  // Filter playlist by search query
  const filteredPlaylist = playlist.filter((track) => {
    const q = searchQuery.toLowerCase();
    const effectiveTitle =
      track.title && !track.title.includes('\uFFFD') ? track.title : track.filename || '';
    const effectiveArtist =
      track.artist && !track.artist.includes('\uFFFD') ? track.artist : '';
    return (
      effectiveTitle.toLowerCase().includes(q) ||
      effectiveArtist.toLowerCase().includes(q)
    );
  });

  return (
    <SafeAreaView style={styles.container}>
      <Header />

      {/* Search Bar */}
      <View style={styles.searchWrapper}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color="#64748B" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search songs or artists..."
            placeholderTextColor="#64748B"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#64748B" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Quick Add Songs Banner */}
      {!permissionGranted && (
        <View style={styles.permissionCard}>
          <View style={styles.permissionInfo}>
            <Ionicons name="folder-open" size={20} color="#C084FC" />
            <Text style={styles.permissionText}>
              Select audio songs from your phone storage
            </Text>
          </View>
          <TouchableOpacity
            style={styles.permissionBtn}
            onPress={pickAudioFile}
            activeOpacity={0.8}
          >
            <Text style={styles.permissionBtnText}>+ Pick Songs</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Library Count Header */}
      <View style={styles.listHeaderRow}>
        <Text style={styles.listHeaderText}>ALL SONGS</Text>
        <Text style={styles.countBadge}>{filteredPlaylist.length} tracks</Text>
      </View>

      {/* Songs FlatList */}
      <FlatList
        data={filteredPlaylist}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item, index }) => (
          <SongItem
            track={item}
            isCurrent={currentTrack?.id === item.id}
            isPlaying={isPlaying}
            onPress={() => playTrack(item, index)}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="musical-note-outline" size={48} color="#334155" />
            <Text style={styles.emptyTitle}>No songs found</Text>
            <Text style={styles.emptySub}>
              {searchQuery
                ? 'Try a different search term'
                : 'Select audio files directly from your phone storage'}
            </Text>
            <TouchableOpacity style={styles.pickBtn} onPress={pickAudioFile}>
              <Ionicons name="folder-open" size={18} color="#F8FAFC" />
              <Text style={styles.pickBtnText}>Pick Audio File</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  searchWrapper: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 44,
    borderWidth: 1,
    borderColor: '#334155',
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 14,
  },
  permissionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(168, 85, 247, 0.12)',
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.3)',
  },
  permissionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
    marginRight: 8,
  },
  permissionText: {
    fontSize: 12,
    color: '#E9D5FF',
    flex: 1,
    fontWeight: '500',
  },
  permissionBtn: {
    backgroundColor: '#A855F7',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  permissionBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  listHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 12,
    marginBottom: 8,
  },
  listHeaderText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94A3B8',
    letterSpacing: 1.2,
  },
  countBadge: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: 110, // give clearance for bottom mini player
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#E2E8F0',
    marginTop: 16,
    marginBottom: 6,
  },
  emptySub: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 20,
  },
  pickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#A855F7',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  pickBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F8FAFC',
  },
});
