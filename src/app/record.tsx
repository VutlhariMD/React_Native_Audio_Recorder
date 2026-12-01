import { Ionicons } from '@expo/vector-icons';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, BackHandler, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fmtClock, toBars } from '../format';
import { useNotes } from '../NotesContext';
import { colors } from '../theme';

// Metering gives us the loudness values for the waveform
const OPTIONS = { ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true };
const BAR_W = 3;
const BAR_GAP = 3;

export default function RecordScreen() {
  const router = useRouter();
  const { addNote } = useNotes();
  const recorder = useAudioRecorder(OPTIONS);
  const state = useAudioRecorderState(recorder, 100);
  const [paused, setPaused] = useState(false);
  const [live, setLive] = useState<number[]>([]);
  const [waveWidth, setWaveWidth] = useState(0);
  const samples = useRef<number[]>([]); // every loudness sample, saved with the note
  const started = useRef(false);
  const busy = useRef(false);

  // Start recording as soon as this screen opens
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      try {
        const perm = await requestRecordingPermissionsAsync();
        if (!perm.granted) {
          Alert.alert('Microphone access needed', 'Allow microphone access in Settings to record.', [
            { text: 'Cancel', style: 'cancel', onPress: () => router.back() },
            {
              text: 'Open Settings',
              onPress: () => {
                Linking.openSettings();
                router.back();
              },
            },
          ]);
          return;
        }
        await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
        await recorder.prepareToRecordAsync();
        recorder.record();
      } catch (e) {
        Alert.alert('Could not start recording', String(e), [{ text: 'OK', onPress: () => router.back() }]);
      }
    })();
  }, []);

  // Turn the microphone level (dB) into a 0..1 bar height, 10 times a second
  useEffect(() => {
    if (!state.isRecording) return;
    const db = state.metering ?? -60;
    const level = Math.min(1, Math.max(0.08, (db + 60) / 60));
    samples.current.push(level);
    setLive((prev) => [...prev.slice(-150), level]);
  }, [state.durationMillis]);

  const stopAndSave = async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const durationMs = state.durationMillis; // read before stopping
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false });
      if (recorder.uri && durationMs > 0) {
        await addNote(recorder.uri, durationMs, toBars(samples.current, 40));
      }
      router.back();
    } catch (e) {
      Alert.alert('Could not save recording', String(e));
    } finally {
      busy.current = false;
    }
  };

  const discard = useCallback(() => {
    Alert.alert('Discard recording?', 'This recording will not be saved.', [
      { text: 'Keep recording', style: 'cancel' },
      {
        text: 'Discard',
        style: 'destructive',
        onPress: async () => {
          try {
            await recorder.stop();
            await setAudioModeAsync({ allowsRecording: false });
          } catch {}
          router.back();
        },
      },
    ]);
  }, [recorder, router]);

  // Android back button asks before throwing the recording away
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      discard();
      return true;
    });
    return () => sub.remove();
  }, [discard]);

  const togglePause = () => {
    if (paused) recorder.record();
    else recorder.pause();
    setPaused(!paused);
  };

  // Bars fill the line from the left, the dotted line takes the rest
  const capacity = Math.max(1, Math.floor(waveWidth / (BAR_W + BAR_GAP)));
  const visible = live.slice(-capacity);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={discard} hitSlop={14} style={styles.back} accessibilityLabel="Back">
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>Voice Recording</Text>
      </View>

      <View style={styles.body}>
        {/* Microphone drawn with plain views to match the design */}
        <View style={styles.mic}>
          <View style={styles.micCapsule} />
          <View style={styles.micBowl} />
        </View>

        <Text style={styles.timer}>{fmtClock(state.durationMillis)}</Text>

        <View style={styles.wave} onLayout={(e) => setWaveWidth(e.nativeEvent.layout.width)}>
          {visible.map((v, i) => (
            <View
              key={i}
              style={{
                width: BAR_W,
                marginRight: BAR_GAP,
                height: 4 + v * 40,
                borderRadius: 2,
                backgroundColor: colors.primary,
              }}
            />
          ))}
          <View style={styles.dots} />
        </View>
      </View>

      <View style={styles.controls}>
        <Pressable onPress={discard} hitSlop={14}>
          <Text style={styles.sideText}>Discard</Text>
        </Pressable>

        <Pressable style={styles.halo} onPress={togglePause} accessibilityLabel="Pause or resume">
          <View style={styles.pauseCircle}>
            <Ionicons name={paused ? 'play' : 'pause'} size={22} color={colors.primary} />
          </View>
        </Pressable>

        <Pressable onPress={stopAndSave} hitSlop={14}>
          <Text style={styles.sideText}>Stop</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 24 },
  header: { height: 56, justifyContent: 'center', marginTop: 8 },
  back: { position: 'absolute', left: 0, zIndex: 1 },
  title: { color: colors.text, fontSize: 20, fontWeight: '600', textAlign: 'center' },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  mic: { width: 100, height: 96, alignItems: 'center' },
  micCapsule: {
    width: 44,
    height: 76,
    borderRadius: 22,
    borderWidth: 10,
    borderColor: colors.text,
  },
  micBowl: {
    position: 'absolute',
    top: 38,
    width: 100,
    height: 56,
    borderWidth: 10,
    borderTopWidth: 0,
    borderBottomLeftRadius: 50,
    borderBottomRightRadius: 50,
    borderColor: colors.text,
  },
  timer: {
    color: colors.text,
    fontSize: 44,
    fontWeight: '600',
    marginTop: 36,
    fontVariant: ['tabular-nums'],
  },
  wave: { width: '100%', height: 48, flexDirection: 'row', alignItems: 'center', marginTop: 40 },
  dots: { flex: 1, height: 2, borderWidth: 1, borderStyle: 'dotted', borderColor: colors.muted },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingBottom: 48,
  },
  sideText: { color: colors.text, fontSize: 15, fontWeight: '700' },
  halo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.halo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pauseCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});