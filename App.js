import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { AudioProvider } from './src/context/AudioContext';
import HomeScreen from './src/screens/HomeScreen';
import MiniPlayer from './src/components/MiniPlayer';
import FullPlayerModal from './src/components/FullPlayerModal';

function MainApp() {
  const [isFullPlayerVisible, setIsFullPlayerVisible] = useState(false);

  return (
    <View style={styles.container}>
      <StatusBar style="light" backgroundColor="#0F172A" />
      <HomeScreen onOpenFullPlayer={() => setIsFullPlayerVisible(true)} />
      <MiniPlayer onOpenFullPlayer={() => setIsFullPlayerVisible(true)} />
      <FullPlayerModal
        visible={isFullPlayerVisible}
        onClose={() => setIsFullPlayerVisible(false)}
      />
    </View>
  );
}

export default function App() {
  return (
    <AudioProvider>
      <MainApp />
    </AudioProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
});
