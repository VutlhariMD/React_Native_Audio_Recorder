import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Button, FlatList, Pressable, Text, TextInput, View } from 'react-native';
import NotePlayer from '../components/NotePlayer'
import RenameModal from '../components/RenameModel'
import { addNote, deleteNote, loadNotes, noteUri, renameNote, VoiceNote } from '../storage';

const fmt = (ms: number) => {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export default function Recorder() {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const state = useAudioRecorderState(recorder, 200);
  const [notes, setNotes] = useState<VoiceNote[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<VoiceNote | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    loadNotes().then(setNotes);
  }, []);

  // Only notes whose name contains the search text (ignoring upper/lower case)
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? notes.filter((n) => n.name.toLowerCase().includes(q)) : notes;
  }, [notes, query]);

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

  const confirmDelete = (note: VoiceNote) =>
    Alert.alert('Delete voice note?', `"${note.name}" will be permanently deleted.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          setExpandedId(null);
          setNotes(await deleteNote(note));
        },
      },
    ]);

  return (
    <View style={{ flex: 1, paddingTop: 60, padding: 24 }}>
      <Text>{state.isRecording ? 'Recording…' : 'Idle'}</Text>
      <Text>{fmt(state.durationMillis)}</Text>
      <Button title="Start" onPress={start} />
      <Button title="Pause" onPress={() => recorder.pause()} />
      <Button title="Resume" onPress={() => recorder.record()} />
      <Button title="Stop and save" onPress={stopRecording} />

      <Text style={{ marginTop: 24, fontWeight: 'bold' }}>Recordings ({filtered.length})</Text>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search by name"
        autoCorrect={false}
        style={{
          borderWidth: 1,
          borderColor: '#ccc',
          borderRadius: 8,
          padding: 10,
          marginVertical: 8,
        }}
      />

      <FlatList
        data={filtered}
        keyExtractor={(n) => n.id}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <Text>{query ? 'No recordings match your search.' : 'No recordings yet.'}</Text>
        }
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
              <>
                <NotePlayer uri={noteUri(item)} durationMs={item.durationMs} />
                <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
                  <Button title="Rename" onPress={() => setRenaming(item)} />
                  <Button title="Delete" color="#F43F5E" onPress={() => confirmDelete(item)} />
                </View>
              </>
            )}
          </View>
        )}
      />

      <RenameModal
        visible={!!renaming}
        initial={renaming?.name ?? ''}
        onCancel={() => setRenaming(null)}
        onSave={async (name) => {
          if (renaming) setNotes(await renameNote(renaming.id, name));
          setRenaming(null);
        }}
      />
    </View>
  );
}