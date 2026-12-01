import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import NoteCard from '../components/NoteCard';
import RenameModal from '../components/RenameModel'
import { useNotes } from '../NotesContext';
import { VoiceNote } from '../storage';
import { colors } from '../theme';

export default function RecordingsScreen() {
  const router = useRouter();
  const { notes, rename, remove } = useNotes();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<VoiceNote | null>(null);
  const [query, setQuery] = useState('');

  // Close the open player when leaving this screen, so audio stops
  useFocusEffect(useCallback(() => () => setExpandedId(null), []));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? notes.filter((n) => n.name.toLowerCase().includes(q)) : notes;
  }, [notes, query]);

  const confirmDelete = (note: VoiceNote) =>
    Alert.alert('Delete recording?', `"${note.name}" will be permanently deleted.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          setExpandedId(null);
          await remove(note);
        },
      },
    ]);

  // The "..." menu on each card
  const openMenu = (note: VoiceNote) =>
    Alert.alert(note.name, undefined, [
      { text: 'Rename', onPress: () => setRenaming(note) },
      { text: 'Delete', style: 'destructive', onPress: () => confirmDelete(note) },
      { text: 'Cancel', style: 'cancel' },
    ]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.title}>Recordings</Text>

      <View style={styles.search}>
        <Ionicons name="search" size={16} color={colors.muted} />
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder="Search by name"
          placeholderTextColor={colors.muted}
          autoCorrect={false}
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery('')} hitSlop={10}>
            <Ionicons name="close-circle" size={16} color={colors.muted} />
          </Pressable>
        )}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(n) => n.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 120 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name={query ? 'search-outline' : 'mic-outline'} size={52} color={colors.waveIdle} />
            <Text style={styles.emptyTitle}>{query ? 'No matches' : 'No recordings yet'}</Text>
            <Text style={styles.emptySub}>
              {query ? 'Try a different name.' : 'Tap Record to make your first one.'}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <NoteCard
            note={item}
            expanded={expandedId === item.id}
            onToggle={() => setExpandedId(expandedId === item.id ? null : item.id)}
            onMenu={() => openMenu(item)}
            onDelete={() => confirmDelete(item)}
          />
        )}
      />

      <Pressable style={styles.recordBtn} onPress={() => router.push('/record')}>
        <Ionicons name="mic-outline" size={20} color="#fff" />
        <Text style={styles.recordText}>Record</Text>
      </Pressable>

      <RenameModal
        visible={!!renaming}
        initial={renaming?.name ?? ''}
        onCancel={() => setRenaming(null)}
        onSave={async (name) => {
          if (renaming) await rename(renaming.id, name);
          setRenaming(null);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 20 },
  title: { color: colors.text, fontSize: 20, fontWeight: '600', textAlign: 'center', marginTop: 16 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.card,
    borderRadius: 14,
    paddingHorizontal: 14,
    marginTop: 18,
    marginBottom: 14,
  },
  searchInput: { flex: 1, color: colors.text, fontSize: 14, paddingVertical: 11 },
  empty: { alignItems: 'center', marginTop: 70, paddingHorizontal: 30 },
  emptyTitle: { color: colors.text, fontSize: 17, fontWeight: '700', marginTop: 14 },
  emptySub: { color: colors.muted, textAlign: 'center', marginTop: 6 },
  recordBtn: {
    position: 'absolute',
    bottom: 28,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: 26,
    height: 46,
    borderRadius: 23,
    elevation: 8,
    shadowColor: colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  recordText: { color: '#fff', fontSize: 15, fontWeight: '600' },
});