import React from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme/theme';

export interface FilterOption {
  value: string;
  label: string;
  color?: string;
}

interface Props {
  visible: boolean;
  title: string;
  options: FilterOption[];
  selectedValue: string | null;
  onSelect: (value: string | null) => void;
  onClose: () => void;
}

const ALL_OPTION: FilterOption = { value: '', label: 'Todos' };

export function FilterPickerModal({ visible, title, options, selectedValue, onSelect, onClose }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cerrar"
        />
        <View style={styles.sheet}>
          <Text style={styles.title}>{title}</Text>
          <FlatList
            style={styles.list}
            data={[ALL_OPTION, ...options]}
            keyExtractor={(item) => item.value}
            renderItem={({ item }) => {
              const isSelected = (selectedValue ?? '') === item.value;
              return (
                <Pressable
                  style={[styles.option, isSelected && styles.optionSelected]}
                  onPress={() => {
                    onSelect(item.value || null);
                    onClose();
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={item.label}
                >
                  {item.color && <View style={[styles.dot, { backgroundColor: item.color }]} />}
                  <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>{item.label}</Text>
                </Pressable>
              );
            }}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.35)' },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: { fontSize: 16, fontWeight: '700', color: theme.colors.text, paddingHorizontal: 20, marginBottom: 8 },
  list: { maxHeight: 380 },
  option: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 20, gap: 10 },
  optionSelected: { backgroundColor: theme.colors.plate },
  dot: { width: 12, height: 12, borderRadius: 6 },
  optionText: { fontSize: 15, color: theme.colors.text, textTransform: 'capitalize' },
  optionTextSelected: { fontWeight: '700', color: theme.colors.primary },
});
