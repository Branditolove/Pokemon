import { useCallback, useEffect, useState } from 'react';
import { container } from '../../core/di/container';
import { PokemonDetail } from '../../domain/models/Pokemon';
import { toUserMessage } from './errorMessages';

interface State {
  data: PokemonDetail | null;
  isLoading: boolean;
  error: string | null;
}

export function usePokemonDetail(idOrName: string | number) {
  const [state, setState] = useState<State>({ data: null, isLoading: true, error: null });

  const load = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const data = await container.getPokemonDetailUseCase.execute(idOrName);
      setState({ data, isLoading: false, error: null });
    } catch (error) {
      setState({ data: null, isLoading: false, error: toUserMessage(error) });
    }
  }, [idOrName]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, retry: load };
}
