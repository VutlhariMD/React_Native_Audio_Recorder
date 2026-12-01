import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { colors } from '../theme';

type Props = {
  bars: number[]; // values from 0 to 1
  progress?: number; // 0 to 1, how much is already played
  height?: number;
  onSeek?: (fraction: number) => void;
};

export default function Waveform({ bars, progress = 0, height = 44, onSeek }: Props) {
  const [width, setWidth] = useState(1);
  const activeCount = Math.round(bars.length * progress);

  return (
    <Pressable
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      onPress={(e) => onSeek?.(Math.min(1, Math.max(0, e.nativeEvent.locationX / width)))}
      style={{ height, justifyContent: 'center' }}
    >
      {/* pointerEvents none so taps register on the Pressable, not on a single bar */}
      <View
        pointerEvents="none"
        style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
      >
        {bars.map((v, i) => (
          <View
            key={i}
            style={{
              width: 3,
              borderRadius: 2,
              height: Math.max(4, v * height),
              backgroundColor: i < activeCount ? colors.primary : colors.waveIdle,
            }}
          />
        ))}
      </View>
    </Pressable>
  );
}