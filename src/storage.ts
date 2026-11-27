import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';

export type VoiceNote = {
  id: string;
  name: string;
  fileName: string; // file name only, the full path is rebuilt at runtime
  createdAt: number;
  durationMs: number;
};

const KEY = 'voice-journal:notes';
const DIR = FileSystem.documentDirectory + 'recordings/';

export const noteUri = (note: VoiceNote) => DIR + note.fileName;

export async function loadNotes(): Promise<VoiceNote[]> {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : [];
}

async function saveNotes(notes: VoiceNote[]) {
  await AsyncStorage.setItem(KEY, JSON.stringify(notes));
}

export async function addNote(tempUri: string, durationMs: number): Promise<VoiceNote[]> {
  const info = await FileSystem.getInfoAsync(DIR);
  if (!info.exists) await FileSystem.makeDirectoryAsync(DIR, { intermediates: true });

  const createdAt = Date.now();
  const fileName = `${createdAt}.m4a`;
  await FileSystem.copyAsync({ from: tempUri, to: DIR + fileName });

  const note: VoiceNote = {
    id: String(createdAt),
    name: `Voice note ${new Date(createdAt).toLocaleDateString()}`,
    fileName,
    createdAt,
    durationMs,
  };
  const notes = [note, ...(await loadNotes())];
  await saveNotes(notes);
  return notes;
}

// Change the name of one note
export async function renameNote(id: string, name: string): Promise<VoiceNote[]> {
  const notes = (await loadNotes()).map((n) => (n.id === id ? { ...n, name } : n));
  await saveNotes(notes);
  return notes;
}

// Remove the note's details and its audio file
export async function deleteNote(note: VoiceNote): Promise<VoiceNote[]> {
  await FileSystem.deleteAsync(DIR + note.fileName, { idempotent: true });
  const notes = (await loadNotes()).filter((n) => n.id !== note.id);
  await saveNotes(notes);
  return notes;
}