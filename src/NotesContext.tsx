import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { addNote as addToStorage, deleteNote, loadNotes, renameNote, VoiceNote } from './storage';

type NotesValue = {
  notes: VoiceNote[];
  addNote: (uri: string, durationMs: number, waveform: number[]) => Promise<void>;
  rename: (id: string, name: string) => Promise<void>;
  remove: (note: VoiceNote) => Promise<void>;
};

const NotesContext = createContext<NotesValue | null>(null);

export function NotesProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useState<VoiceNote[]>([]);

  useEffect(() => {
    loadNotes().then(setNotes);
  }, []);

  const value: NotesValue = {
    notes,
    addNote: async (uri, durationMs, waveform) => setNotes(await addToStorage(uri, durationMs, waveform)),
    rename: async (id, name) => setNotes(await renameNote(id, name)),
    remove: async (note) => setNotes(await deleteNote(note)),
  };

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
}

export function useNotes() {
  const ctx = useContext(NotesContext);
  if (!ctx) throw new Error('useNotes must be used inside NotesProvider');
  return ctx;
}