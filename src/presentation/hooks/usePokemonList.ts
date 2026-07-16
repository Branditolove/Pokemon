import { useCallback, useEffect, useState } from 'react';
import { container } from '../../core/di/container';
import { PokemonSummary } from '../../domain/models/Pokemon';
import { toUserMessage } from './errorMessages';

const PAGE_SIZE = 20;

interface State {
  data: PokemonSummary[];
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  hasMore: boolean;
}

export function usePokemonList() {
  const [state, setState] = useState<State>({
    data: [],
    isLoading: true,
    isLoadingMore: false,
    error: null,
    hasMore: true,
  });

  const load = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const data = await container.getPokemonListUseCase.execute(PAGE_SIZE, 0);
      setState({ data, isLoading: false, isLoadingMore: false, error: null, hasMore: data.length === PAGE_SIZE });
    } catch (error) {
      setState({ data: [], isLoading: false, isLoadingMore: false, error: toUserMessage(error), hasMore: false });
    }
  }, []);

  const loadMore = useCallback(() => {
    setState((prev) => {
      if (prev.isLoading || prev.isLoadingMore || !prev.hasMore || prev.error) {
        return prev;
      }

      container.getPokemonListUseCase
        .execute(PAGE_SIZE, prev.data.length)
        .then((nextPage) => {
          setState((current) => ({
            ...current,
            data: [...current.data, ...nextPage],
            isLoadingMore: false,
            hasMore: nextPage.length === PAGE_SIZE,
          }));
        })
        .catch(() => {
          // Silent failure: the user already sees the loaded pages; they can pull back to retry via the list retry.
          setState((current) => ({ ...current, isLoadingMore: false, hasMore: false }));
        });

      return { ...prev, isLoadingMore: true };
    });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, retry: load, loadMore };
}
