import { useEffect, useState } from 'react';
import { Button, Modal, Text, TextInput, View } from 'react-native';

type Props = {
  visible: boolean;
  initial: string;
  onCancel: () => void;
  onSave: (name: string) => void;
};

export default function RenameModal({ visible, initial, onCancel, onSave }: Props) {
  const [value, setValue] = useState(initial);

  // Reset the text box to the note's current name each time it opens
  useEffect(() => {
    setValue(initial);
  }, [initial, visible]);

  const trimmed = value.trim();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.5)',
          justifyContent: 'center',
          padding: 24,
        }}
      >
        <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 20, gap: 12 }}>
          <Text style={{ fontSize: 18, fontWeight: '700' }}>Rename voice note</Text>
          <TextInput
            value={value}
            onChangeText={setValue}
            autoFocus
            selectTextOnFocus
            maxLength={60}
            placeholder="Note name"
            style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10 }}
          />
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8 }}>
            <Button title="Cancel" onPress={onCancel} />
            <Button title="Save" disabled={!trimmed} onPress={() => onSave(trimmed)} />
          </View>
        </View>
      </View>
    </Modal>
  );
}