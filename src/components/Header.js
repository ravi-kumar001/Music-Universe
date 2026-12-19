import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAudio } from '../context/AudioContext';

export default function Header() {
  const { scanDeviceAudio, pickAudioFile, isScanning } = useAudio();

  return (
    <View style={styles.container}>
      <View style={styles.titleContainer}>
        <View style={styles.iconBadge}>
          <Ionicons name="musical-notes" size={22} color="#A855F7" />
        </View>
        <View>
          <Text style={styles.appTitle}>Rk Music</Text>
          <Text style={styles.subTitle}>Audio Player</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={pickAudioFile}
          activeOpacity={0.7}
        >
          <Ionicons name="add-circle-outline" size={22} color="#F8FAFC" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={scanDeviceAudio}
          disabled={isScanning}
          activeOpacity={0.7}
        >
          {isScanning ? (
            <ActivityIndicator size="small" color="#A855F7" />
          ) : (
            <Ionicons name="refresh-outline" size={22} color="#F8FAFC" />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: '#0F172A',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(168, 85, 247, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  appTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#F8FAFC',
    letterSpacing: 0.5,
  },
  subTitle: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
});
