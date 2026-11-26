import Slider from '@react-native-community/slider';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useEffect, useState } from 'react';
import { Button, Text, View } from 'react-native';

const fmt = (seconds: number) => {
  const s = Math.round(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

type Props = { uri: string; durationMs: number };

export default function NotePlayer({ uri, durationMs }: Props) {
  const player = useAudioPlayer({ uri });
  const status = useAudioPlayerStatus(player);
  const [dragging, setDragging] = useState<number | null>(null);

  // Use the speaker and play even if the phone is on silent, then start playing
  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false }).then(() =>
      player.play()
    );
  }, [player]);

  // When the audio reaches the end, rewind to the start
  useEffect(() => {
    if (status.didJustFinish) {
      player.pause();
      player.seekTo(0);
    }
  }, [status.didJustFinish, player]);

  // Use the real duration once loaded, otherwise the one we saved
  const duration = status.duration > 0 ? status.duration : durationMs / 1000;
  const position = dragging ?? status.currentTime;

  return (
    <View style={{ paddingTop: 8 }}>
      <Slider
        minimumValue={0}
        maximumValue={Math.max(duration, 0.1)}
        value={position}
        onValueChange={setDragging}
        onSlidingComplete={(v) => {
          player.seekTo(v);
          setDragging(null);
        }}
      />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text>{fmt(position)}</Text>
        <Text>{fmt(duration)}</Text>
      </View>
      <Button
        title={status.playing ? 'Pause' : 'Play'}
        onPress={() => (status.playing ? player.pause() : player.play())}
      />
    </View>
  );
}