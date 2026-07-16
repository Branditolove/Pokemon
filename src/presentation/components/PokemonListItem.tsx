import React, { memo, useEffect, useRef } from 'react';
import { Animated, Image, Pressable, StyleSheet, Text } from 'react-native';
import { PokemonSummary } from '../../domain/models/Pokemon';
import { cardAccentFor, theme } from '../theme/theme';

interface Props {
  pokemon: PokemonSummary;
  index: number;
  onPress: (pokemon: PokemonSummary) => void;
}

const STAGGER_MS = 35;
const MAX_DELAY_MS = 350;

function PokemonListItemComponent({ pokemon, index, onPress }: Props) {
  const entrance = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(entrance, {
      toValue: 1,
      duration: 280,
      delay: Math.min(index * STAGGER_MS, MAX_DELAY_MS),
      useNativeDriver: true,
    }).start();
  }, [entrance, index]);

  const handlePressIn = () => {
    Animated.spring(scale, { toValue: 0.94, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
  };

  return (
    <Animated.View
      style={{
        flex: 1,
        opacity: entrance,
        transform: [
          { translateY: entrance.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) },
          { scale },
        ],
      }}
    >
      <Pressable
        style={[styles.card, { backgroundColor: cardAccentFor(pokemon.id) }]}
        onPress={() => onPress(pokemon)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel={`Ver detalle de ${pokemon.name}`}
      >
        <Image source={{ uri: pokemon.imageUrl }} style={styles.image} resizeMode="contain" />
        <Text style={styles.id}>{`#${String(pokemon.id).padStart(3, '0')}`}</Text>
        <Text style={styles.name} numberOfLines={1}>
          {pokemon.name}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

export const PokemonListItem = memo(PokemonListItemComponent);

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    margin: 6,
    padding: 12,
    alignItems: 'center',
    ...theme.shadow,
  },
  image: { width: 84, height: 84 },
  id: { color: theme.colors.textMuted, fontSize: 12 },
  name: { fontSize: 15, fontWeight: '600', textTransform: 'capitalize', color: theme.colors.text },
});
