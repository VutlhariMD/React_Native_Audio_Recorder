import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fmtDate, fmtShort } from '../format';
import { VoiceNote } from '../storage';
import { colors } from '../theme';
import NotePlayer from './NotePlayer';

type Props = {
  note: VoiceNote;
  expanded: boolean;
  onToggle: () => void;
  onMenu: () => void;
  onDelete: () => void;
};

export default function NoteCard({ note, expanded, onToggle, onMenu, onDelete }: Props) {
  const [playing, setPlaying] = useState(false);

  return (
    <View style={styles.card}>
      <Pressable style={styles.row} onPress={onToggle}>
        <View style={styles.circle}>
          <Ionicons name={expanded && playing ? 'pause' : 'play'} size={13} color={colors.text} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name} numberOfLines={1}>{note.name}</Text>
          <Text style={styles.meta}>
            {fmtDate(note.createdAt)} · {fmtShort(note.durationMs / 1000)}
          </Text>
        </View>
        <Pressable hitSlop={14} onPress={onMenu} accessibilityLabel="More options">
          <Ionicons name="ellipsis-horizontal" size={18} color={colors.text} />
        </Pressable>
      </Pressable>

      {expanded && <NotePlayer note={note} onPlayingChange={setPlaying} onDelete={onDelete} />}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 14, padding: 12, marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  circle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { color: colors.text, fontSize: 14, fontWeight: '600' },
  meta: { color: colors.muted, fontSize: 11, marginTop: 2 },
});