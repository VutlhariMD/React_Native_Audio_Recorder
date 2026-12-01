import { Ionicons } from '@expo/vector-icons';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as Sharing from 'expo-sharing';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fallbackBars, fmtShort } from '../format';
import { noteUri, VoiceNote } from '../storage';
import { colors } from '../theme';
import Waveform from './Waveform';

type Props = {
  note: VoiceNote;
  onPlayingChange: (playing: boolean) => void;
  onDelete: () => void;
};

export default function NotePlayer({ note, onPlayingChange, onDelete }: Props) {
  const player = useAudioPlayer({ uri: noteUri(note) });
  const status = useAudioPlayerStatus(player);

  // Play through the speaker, even in silent mode, and start right away
  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false }).then(() => player.play());
  }, [player]);

  // Rewind when the audio ends
  useEffect(() => {
    if (status.didJustFinish) {
      player.pause();
      player.seekTo(0);
    }
  }, [status.didJustFinish, player]);

  // Tell the card whether we're playing (it swaps the play/pause icon)
  useEffect(() => {
    onPlayingChange(status.playing);
  }, [status.playing]);
  useEffect(() => () => onPlayingChange(false), []);

  const duration = status.duration > 0 ? status.duration : note.durationMs / 1000;
  const progress = duration > 0 ? Math.min(1, status.currentTime / duration) : 0;
  const toggle = () => (status.playing ? player.pause() : player.play());

  const share = async () => {
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(noteUri(note), { mimeType: 'audio/mp4', dialogTitle: note.name });
    }
  };

  return (
    <View style={{ marginTop: 14 }}>
      <Waveform
        bars={note.waveform ?? fallbackBars(note.id)}
        progress={progress}
        onSeek={(f) => player.seekTo(f * duration)}
      />
      <View style={styles.times}>
        <Text style={styles.time}>{fmtShort(status.currentTime)}</Text>
        <Text style={styles.time}>{fmtShort(duration)}</Text>
      </View>

      <View style={styles.actions}>
        <Pressable style={[styles.pill, { backgroundColor: colors.primarySoft }]} onPress={toggle}>
          <Ionicons name={status.playing ? 'pause-circle' : 'play-circle'} size={18} color={colors.primary} />
          <Text style={[styles.pillText, { color: colors.primary }]}>{status.playing ? 'Pause' : 'Play'}</Text>
        </Pressable>
        <Pressable style={styles.pill} onPress={share}>
          <Ionicons name="arrow-redo" size={16} color={colors.text} />
          <Text style={[styles.pillText, { color: colors.text }]}>Share</Text>
        </Pressable>
        <Pressable style={styles.pill} onPress={onDelete}>
          <Ionicons name="trash" size={16} color={colors.danger} />
          <Text style={[styles.pillText, { color: colors.danger }]}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  times: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 },
  time: { color: colors.muted, fontSize: 11 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    height: 34,
    borderRadius: 17,
  },
  pillText: { fontSize: 13, fontWeight: '600' },
});