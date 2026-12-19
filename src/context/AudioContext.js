import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import {
  Query,
  AssetField,
  MediaType,
  requestPermissionsAsync,
  getPermissionsAsync,
} from 'expo-media-library';
import * as DocumentPicker from 'expo-document-picker';
import { SAMPLE_TRACKS } from '../services/sampleSongs';
import { cleanTitle } from '../utils/formatters';
import { extractMetadata } from '../services/metadataService';

const AudioContext = createContext();

export const AudioProvider = ({ children }) => {
  const [playlist, setPlaylist] = useState(SAMPLE_TRACKS);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [playbackPosition, setPlaybackPosition] = useState(0); // in seconds
  const [playbackDuration, setPlaybackDuration] = useState(0); // in seconds
  const [isLooping, setIsLooping] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  // Playback sound instance
  const playerRef = useRef(null);
  const subscriptionRef = useRef(null);

  // Keep ref of states for event listener callbacks
  const isLoopingRef = useRef(isLooping);
  isLoopingRef.current = isLooping;

  const isShuffleRef = useRef(isShuffle);
  isShuffleRef.current = isShuffle;

  const playlistRef = useRef(playlist);
  playlistRef.current = playlist;

  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;

  // Initialize Audio Mode for Background Playback
  useEffect(() => {
    const initAudio = async () => {
      try {
        await setAudioModeAsync({
          playsInSilentMode: true,
          shouldPlayInBackground: true,
          interruptionMode: 'doNotMix',
        });
      } catch (err) {
        console.warn('Error setting audio mode:', err);
      }
    };
    initAudio();

    // Auto-scan local songs on startup
    scanDeviceAudio();

    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.remove?.();
      }
      if (playerRef.current) {
        try {
          playerRef.current.remove();
        } catch (e) {}
      }
    };
  }, []);

  // Helper to setup or replace audio source
  const getOrCreatePlayer = (sourceUri) => {
    if (!playerRef.current) {
      const player = createAudioPlayer(sourceUri, { updateInterval: 250 });
      player.loop = isLoopingRef.current;

      const sub = player.addListener('playbackStatusUpdate', (status) => {
        if (status) {
          setIsPlaying(Boolean(status.playing));
          setIsBuffering(Boolean(status.isBuffering));
          setPlaybackPosition(status.currentTime || 0);
          setPlaybackDuration(status.duration || 0);

          if (status.didJustFinish) {
            if (isLoopingRef.current) {
              player.seekTo(0);
              player.play();
            } else {
              playNextTrack();
            }
          }
        }
      });

      subscriptionRef.current = sub;
      playerRef.current = player;
      return player;
    } else {
      playerRef.current.replace(sourceUri);
      playerRef.current.loop = isLoopingRef.current;
      return playerRef.current;
    }
  };

  // Play specific track by index or object
  const playTrack = async (track, indexInPlaylist = -1) => {
    if (!track) return;

    try {
      setIsBuffering(true);

      let activeIdx = indexInPlaylist;
      if (activeIdx === -1) {
        activeIdx = playlistRef.current.findIndex((item) => item.id === track.id);
      }

      setCurrentTrack(track);
      setCurrentIndex(activeIdx);

      const player = getOrCreatePlayer(track.uri);
      player.play();
      setIsPlaying(true);
      setIsBuffering(false);

      // Asynchronously extract and enrich artwork/metadata if not already present
      if (!track.artwork && track.uri) {
        extractMetadata(track.uri)
          .then((meta) => {
            if (meta) {
              const hasCleanTitle =
                meta.title &&
                !meta.title.includes('\uFFFD') &&
                meta.title.trim().length > 0;
              const hasCleanArtist =
                meta.artist &&
                !meta.artist.includes('\uFFFD') &&
                meta.artist.trim().length > 0;

              setCurrentTrack((curr) => {
                if (!curr || curr.id !== track.id) return curr;
                return {
                  ...curr,
                  artwork: meta.artwork || curr.artwork,
                  title: hasCleanTitle ? meta.title : (curr.title || cleanTitle(curr.filename)),
                  artist: hasCleanArtist ? meta.artist : (curr.artist || 'Local Music'),
                };
              });

              setPlaylist((prevList) =>
                prevList.map((item) => {
                  if (item.id !== track.id) return item;
                  return {
                    ...item,
                    artwork: meta.artwork || item.artwork,
                    title: hasCleanTitle ? meta.title : (item.title || cleanTitle(item.filename)),
                    artist: hasCleanArtist ? meta.artist : (item.artist || 'Local Music'),
                  };
                })
              );
            }
          })
          .catch(() => {});
      }
    } catch (error) {
      console.warn('Error playing track with expo-audio:', error);
      setIsBuffering(false);
      setIsPlaying(false);
    }
  };

  // Toggle Play / Pause
  const togglePlayPause = () => {
    if (!playerRef.current) {
      if (playlist.length > 0) {
        playTrack(playlist[0], 0);
      }
      return;
    }

    try {
      if (isPlaying) {
        playerRef.current.pause();
        setIsPlaying(false);
      } else {
        playerRef.current.play();
        setIsPlaying(true);
      }
    } catch (err) {
      console.warn('Error toggling play/pause:', err);
    }
  };

  // Next Track
  const playNextTrack = () => {
    const list = playlistRef.current;
    if (!list || list.length === 0) return;

    let nextIndex;
    if (isShuffleRef.current) {
      nextIndex = Math.floor(Math.random() * list.length);
    } else {
      nextIndex = (currentIndexRef.current + 1) % list.length;
    }

    playTrack(list[nextIndex], nextIndex);
  };

  // Previous Track
  const playPrevTrack = () => {
    const list = playlistRef.current;
    if (!list || list.length === 0) return;

    // If more than 3 seconds in, restart current track
    if (playbackPosition > 3 && playerRef.current) {
      playerRef.current.seekTo(0);
      return;
    }

    let prevIndex;
    if (isShuffleRef.current) {
      prevIndex = Math.floor(Math.random() * list.length);
    } else {
      prevIndex = (currentIndexRef.current - 1 + list.length) % list.length;
    }

    playTrack(list[prevIndex], prevIndex);
  };

  // Seek position in track (seconds)
  const seekTo = async (seconds) => {
    if (playerRef.current) {
      try {
        await playerRef.current.seekTo(seconds);
      } catch (err) {
        console.warn('Seek error:', err);
      }
    }
  };

  // Toggle Loop
  const toggleLoop = () => {
    const newLoop = !isLooping;
    setIsLooping(newLoop);
    if (playerRef.current) {
      playerRef.current.loop = newLoop;
    }
  };

  // Toggle Shuffle
  const toggleShuffle = () => {
    setIsShuffle((prev) => !prev);
  };

  // Scan Device Storage for Audio Files
  const scanDeviceAudio = async () => {
    setIsScanning(true);
    try {
      let isGranted = false;
      try {
        const permStatus = await getPermissionsAsync(false, ['audio']);
        if (permStatus.granted) {
          isGranted = true;
        } else if (permStatus.canAskAgain) {
          const requested = await requestPermissionsAsync(false, ['audio']);
          isGranted = requested.granted;
        }
      } catch (permError) {
        console.log('Notice: Auto-scanning requires standalone build permissions:', permError?.message);
      }

      setPermissionGranted(isGranted);

      if (isGranted) {
        let rawTracks = [];

        // 1. Modern Expo SDK 58 Query API with exeForMetadata()
        try {
          const query = new Query()
            .eq(AssetField.MEDIA_TYPE, MediaType.AUDIO)
            .limit(1000);

          const metadata = await query.exeForMetadata();
          if (metadata && metadata.length > 0) {
            rawTracks = metadata
              .filter((item) => !item.duration || item.duration > 5)
              .map((item) => ({
                id: item.id,
                title: cleanTitle(item.filename || 'Audio Track'),
                artist: 'Local Music',
                duration: Math.round(item.duration || 0),
                uri: item.id,
                filename: item.filename || 'Audio Track',
                isSample: false,
              }));
          }
        } catch (queryErr) {
          console.log('exeForMetadata error, trying exe():', queryErr?.message);
          try {
            const query = new Query()
              .eq(AssetField.MEDIA_TYPE, MediaType.AUDIO)
              .limit(1000);
            const assets = await query.exe();
            if (assets && assets.length > 0) {
              const items = await Promise.all(
                assets.map(async (asset) => {
                  try {
                    const [fn, dur, u] = await Promise.all([
                      asset.getFilename().catch(() => 'Audio Track'),
                      asset.getDuration().catch(() => 0),
                      asset.getUri().catch(() => asset.id),
                    ]);
                    return {
                      id: asset.id,
                      title: cleanTitle(fn),
                      artist: 'Local Music',
                      duration: Math.round(dur || 0),
                      uri: u || asset.id,
                      filename: fn,
                      isSample: false,
                    };
                  } catch (e) {
                    return null;
                  }
                })
              );
              rawTracks = items.filter(Boolean);
            }
          } catch (exeErr) {
            console.log('Query.exe error:', exeErr?.message);
          }
        }

        console.log('Total local songs detected:', rawTracks.length);

        if (rawTracks.length > 0) {
          setPlaylist(rawTracks);
          if (!currentTrack || currentTrack.isSample) {
            setCurrentTrack(rawTracks[0]);
            setCurrentIndex(0);
          }
        }
      }
    } catch (err) {
      console.log('MediaLibrary scan skipped:', err?.message);
    } finally {
      setIsScanning(false);
    }
  };

  // Pick audio file(s) directly from device folders
  const pickAudioFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'audio/*',
        copyToCacheDirectory: true,
        multiple: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const newTracks = await Promise.all(
          result.assets.map(async (asset, index) => {
            let meta = null;
            try {
              meta = await extractMetadata(asset.uri);
            } catch (e) {}

            const hasCleanTitle =
              meta?.title &&
              !meta.title.includes('\uFFFD') &&
              meta.title.trim().length > 0;
            const hasCleanArtist =
              meta?.artist &&
              !meta.artist.includes('\uFFFD') &&
              meta.artist.trim().length > 0;

            return {
              id: `picked-${Date.now()}-${index}`,
              title: hasCleanTitle ? meta.title : cleanTitle(asset.name),
              artist: hasCleanArtist ? meta.artist : 'Local Music',
              artwork: meta?.artwork || null,
              duration: 0,
              uri: asset.uri,
              filename: asset.name,
              isSample: false,
            };
          })
        );

        setPlaylist((prev) => {
          const pickedUris = new Set(newTracks.map((t) => t.uri));
          const existing = prev.filter((t) => !pickedUris.has(t.uri) && !t.isSample);
          return [...newTracks, ...existing];
        });

        if (newTracks.length > 0) {
          playTrack(newTracks[0], 0);
        }
      }
    } catch (err) {
      console.warn('Error picking document:', err);
    }
  };

  return (
    <AudioContext.Provider
      value={{
        playlist,
        currentTrack,
        currentIndex,
        isPlaying,
        isBuffering,
        playbackPosition,
        playbackDuration,
        isLooping,
        isShuffle,
        permissionGranted,
        isScanning,
        playTrack,
        togglePlayPause,
        playNextTrack,
        playPrevTrack,
        seekTo,
        toggleLoop,
        toggleShuffle,
        scanDeviceAudio,
        pickAudioFile,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
};

export const useAudio = () => useContext(AudioContext);
