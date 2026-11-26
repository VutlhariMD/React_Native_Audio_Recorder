import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { useEffect, useState } from 'react';
import { Alert, Button, FlatList, Pressable, Text, View } from 'react-native';
import NotePlayer from '../components/NotePlayer'
import { addNote, loadNotes, noteUri, VoiceNote } from '../storage';

const fmt = (ms: number) => {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export default function Recorder() {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const state = useAudioRecorderState(recorder, 200);
  const [notes, setNotes] = useState<VoiceNote[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    loadNotes().then(setNotes);
  }, []);

  const start = async () => {
    const perm = await requestRecordingPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Microphone access is needed to record.');
      return;
    }
    await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
  };

  const stopRecording = async () => {
    const durationMs = state.durationMillis; // read before stopping
    await recorder.stop();
    await setAudioModeAsync({ allowsRecording: false });
    if (recorder.uri && durationMs > 0) {
      setNotes(await addNote(recorder.uri, durationMs));
    }
  };

  return (
    <View style={{ flex: 1, paddingTop: 60, padding: 24 }}>
      <Text>{state.isRecording ? 'Recording…' : 'Idle'}</Text>
      <Text>{fmt(state.durationMillis)}</Text>
      <Button title="Start" onPress={start} />
      <Button title="Pause" onPress={() => recorder.pause()} />
      <Button title="Resume" onPress={() => recorder.record()} />
      <Button title="Stop and save" onPress={stopRecording} />

      <Text style={{ marginTop: 24, fontWeight: 'bold' }}>Recordings ({notes.length})</Text>
      <FlatList
        data={notes}
        keyExtractor={(n) => n.id}
        ListEmptyComponent={<Text>No recordings yet.</Text>}
        renderItem={({ item }) => (
          <View style={{ paddingVertical: 10, borderBottomWidth: 1, borderColor: '#ddd' }}>
            <Pressable onPress={() => setExpandedId(expandedId === item.id ? null : item.id)}>
              <Text style={{ fontWeight: '600' }}>{item.name}</Text>
              <Text>
                {new Date(item.createdAt).toLocaleDateString()}{' '}
                {new Date(item.createdAt).toLocaleTimeString()} · {fmt(item.durationMs)}
              </Text>
            </Pressable>
            {expandedId === item.id && (
              <NotePlayer uri={noteUri(item)} durationMs={item.durationMs} />
            )}
          </View>
        )}
      />
    </View>
  );
}