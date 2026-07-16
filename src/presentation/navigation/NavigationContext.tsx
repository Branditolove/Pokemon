import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Route, Screen } from './types';

interface NavigationContextValue {
  route: Route;
  navigateToDetail: (pokemonId: number, pokemonName: string) => void;
  goBack: () => void;
  canGoBack: boolean;
}

const NavigationContext = createContext<NavigationContextValue | null>(null);

const initialStack: Route[] = [{ screen: Screen.PokemonList }];

export function NavigationProvider({ children }: { children: React.ReactNode }) {
  const [stack, setStack] = useState<Route[]>(initialStack);

  const navigateToDetail = useCallback((pokemonId: number, pokemonName: string) => {
    setStack((prev) => [...prev, { screen: Screen.PokemonDetail, pokemonId, pokemonName }]);
  }, []);

  const goBack = useCallback(() => {
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  const value = useMemo<NavigationContextValue>(
    () => ({
      route: stack[stack.length - 1],
      navigateToDetail,
      goBack,
      canGoBack: stack.length > 1,
    }),
    [stack, navigateToDetail, goBack]
  );

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
}

export function useNavigation(): NavigationContextValue {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useNavigation debe usarse dentro de NavigationProvider');
  }
  return context;
}
