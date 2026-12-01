import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../theme';

type Props = { visible: boolean; initial: string; onCancel: () => void; onSave: (name: string) => void };

export default function RenameModal({ visible, initial, onCancel, onSave }: Props) {
  const [value, setValue] = useState(initial);
  useEffect(() => setValue(initial), [initial, visible]);
  const trimmed = value.trim();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.backdrop}>
        <View style={styles.box}>
          <Text style={styles.title}>Rename recording</Text>
          <TextInput
            style={styles.input}
            value={value}
            onChangeText={setValue}
            autoFocus
            selectTextOnFocus
            maxLength={60}
            placeholder="Recording name"
            placeholderTextColor={colors.muted}
            onSubmitEditing={() => trimmed && onSave(trimmed)}
          />
          <View style={styles.row}>
            <Pressable onPress={onCancel} style={styles.btn}>
              <Text style={styles.cancel}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={() => trimmed && onSave(trimmed)}
              style={[styles.btn, styles.save, !trimmed && { opacity: 0.4 }]}
            >
              <Text style={styles.saveText}>Save</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(30,40,60,0.45)', justifyContent: 'center', padding: 24 },
  box: { backgroundColor: '#fff', borderRadius: 20, padding: 20 },
  title: { color: colors.text, fontSize: 18, fontWeight: '700', marginBottom: 14 },
  input: {
    backgroundColor: colors.card,
    color: colors.text,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  row: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 18 },
  btn: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20 },
  cancel: { color: colors.muted, fontWeight: '600' },
  save: { backgroundColor: colors.primary },
  saveText: { color: '#fff', fontWeight: '700' },
});