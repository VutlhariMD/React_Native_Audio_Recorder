import {RecordingPresets,requestRecordingPermissionsAsync,setAudioModeAsync,useAudioRecorder,useAudioRecorderState,} from 'expo-audio';
import { useState } from 'react';
import { Alert, Button, Text, View } from 'react-native';

export default function Recorder() {
  //useAudioRecorder creates a recorder
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  //report whether the recorder is recording and for how long
  const state = useAudioRecorderState(recorder, 200);
  //
  const [uri, setUri] = useState<string | null>(null);

  const start = async () => {
    //Shows the "allow microphone popup"
    const perm = await requestRecordingPermissionsAsync();
    //Request for permission to to record
    if (!perm.granted) {
      Alert.alert('Microphone access is needed to record.');
      return;
    }
    await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
  };

  //This stops  the recording 
  const stopRecording = async () => {
    await recorder.stop();
    //setAudioAsyn turns off the recording functionality
    await setAudioModeAsync({ allowsRecording: false });
    setUri(recorder.uri);
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 12 }}>
      <Text>{state.isRecording ? 'Recording…' : 'Click Record to record'}</Text>
      <Text>{Math.round(state.durationMillis / 1000)}s</Text>
      <Button title="Record" onPress={start} />
      <Button title="Pause" onPress={() => recorder.pause()} />
      <Button title="Resume" onPress={() => recorder.record()} />
      <Button title="Stop" onPress={stopRecording} />
      <Text>{uri ?? 'No file yet'}</Text>
    </View>
  );
}