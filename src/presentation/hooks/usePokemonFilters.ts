import { useEffect, useState } from 'react';
import { container } from '../../core/di/container';
import { PokemonSummary } from '../../domain/models/Pokemon';
import { hasActiveFilters, PokemonFilters } from '../../domain/models/PokemonFilters';
import { toUserMessage } from './errorMessages';

interface State {
  data: PokemonSummary[];
  isLoading: boolean;
  error: string | null;
}

export function usePokemonFilters(filters: PokemonFilters) {
  const isActive = hasActiveFilters(filters);
  const [state, setState] = useState<State>({ data: [], isLoading: false, error: null });
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    if (!isActive) {
      setState({ data: [], isLoading: false, error: null });
      return;
    }

    let cancelled = false;
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    container.getPokemonByFiltersUseCase
      .execute(filters)
      .then((data) => {
        if (!cancelled) {
          setState({ data, isLoading: false, error: null });
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setState({ data: [], isLoading: false, error: toUserMessage(error) });
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, filters.generationId, filters.type, filters.regionId, reloadToken]);

  return { ...state, isActive, retry: () => setReloadToken((token) => token + 1) };
}
