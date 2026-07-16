import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import { PokemonDetailScreen } from '../screens/PokemonDetailScreen';
import { PokemonListScreen } from '../screens/PokemonListScreen';
import { useNavigation } from './NavigationContext';
import { Screen } from './types';

export function AppNavigator() {
  const { route } = useNavigation();
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    opacity.setValue(0);
    Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
  }, [route, opacity]);

  return (
    <Animated.View style={{ flex: 1, opacity }}>
      {route.screen === Screen.PokemonList && <PokemonListScreen />}
      {route.screen === Screen.PokemonDetail && (
        <PokemonDetailScreen pokemonId={route.pokemonId} pokemonName={route.pokemonName} />
      )}
    </Animated.View>
  );
}
