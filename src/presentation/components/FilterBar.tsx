import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { GENERATIONS } from '../../domain/models/Generation';
import { PokemonFilters } from '../../domain/models/PokemonFilters';
import { POKEMON_TYPE_COLOR, PokemonType } from '../../domain/models/PokemonType';
import { REGIONS } from '../../domain/models/Region';
import { theme } from '../theme/theme';
import { FilterOption, FilterPickerModal } from './FilterPickerModal';

const GENERATION_OPTIONS: FilterOption[] = GENERATIONS.map((g) => ({ value: String(g.id), label: g.label }));

const TYPE_OPTIONS: FilterOption[] = Object.values(PokemonType)
  .filter((type) => type !== PokemonType.Unknown && type !== PokemonType.Shadow)
  .map((type) => ({ value: type, label: type, color: POKEMON_TYPE_COLOR[type] }));

const REGION_OPTIONS: FilterOption[] = REGIONS.map((r) => ({ value: r.pokedexId, label: r.label }));

type OpenFilter = 'generation' | 'type' | 'region' | null;

interface Props {
  filters: PokemonFilters;
  onChange: (filters: PokemonFilters) => void;
}

export function FilterBar({ filters, onChange }: Props) {
  const [openFilter, setOpenFilter] = useState<OpenFilter>(null);

  const generationLabel =
    GENERATION_OPTIONS.find((o) => o.value === String(filters.generationId))?.label ?? 'Generación';
  const typeLabel = TYPE_OPTIONS.find((o) => o.value === filters.type)?.label ?? 'Tipo';
  const regionLabel = REGION_OPTIONS.find((o) => o.value === filters.regionId)?.label ?? 'Región';
  const hasAnyFilter =
    filters.generationId !== undefined || filters.type !== undefined || filters.regionId !== undefined;

  return (
    <>
      <ScrollView
        style={styles.scroll}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
        keyboardShouldPersistTaps="handled"
      >
        <Chip
          label={generationLabel}
          active={filters.generationId !== undefined}
          onPress={() => setOpenFilter('generation')}
        />
        <Chip
          label={typeLabel}
          active={filters.type !== undefined}
          activeColor={filters.type ? POKEMON_TYPE_COLOR[filters.type] : undefined}
          onPress={() => setOpenFilter('type')}
        />
        <Chip label={regionLabel} active={filters.regionId !== undefined} onPress={() => setOpenFilter('region')} />
        {hasAnyFilter && <Chip label="✕ Limpiar" active={false} muted onPress={() => onChange({})} />}
      </ScrollView>

      <FilterPickerModal
        visible={openFilter === 'generation'}
        title="Filtrar por generación"
        options={GENERATION_OPTIONS}
        selectedValue={filters.generationId !== undefined ? String(filters.generationId) : null}
        onSelect={(value) => onChange({ ...filters, generationId: value ? Number(value) : undefined })}
        onClose={() => setOpenFilter(null)}
      />
      <FilterPickerModal
        visible={openFilter === 'type'}
        title="Filtrar por tipo"
        options={TYPE_OPTIONS}
        selectedValue={filters.type ?? null}
        onSelect={(value) => onChange({ ...filters, type: (value as PokemonType) || undefined })}
        onClose={() => setOpenFilter(null)}
      />
      <FilterPickerModal
        visible={openFilter === 'region'}
        title="Filtrar por región"
        options={REGION_OPTIONS}
        selectedValue={filters.regionId ?? null}
        onSelect={(value) => onChange({ ...filters, regionId: value || undefined })}
        onClose={() => setOpenFilter(null)}
      />
    </>
  );
}

function Chip({
  label,
  active,
  onPress,
  activeColor,
  muted,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  activeColor?: string;
  muted?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        muted && styles.chipMuted,
        !muted && active && styles.chipActive,
        !muted && active && activeColor ? { backgroundColor: activeColor, borderColor: activeColor } : null,
      ]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Text style={[styles.chipText, !muted && active && styles.chipTextActive]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0, flexShrink: 0 },
  row: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    gap: 8,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  chip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.plate,
  },
  chipActive: { borderColor: theme.colors.primary, backgroundColor: theme.colors.primary },
  chipMuted: { backgroundColor: '#eee', borderColor: '#ddd' },
  chipText: { color: theme.colors.text, fontSize: 13, fontWeight: '600', textTransform: 'capitalize' },
  chipTextActive: { color: '#fff' },
});
