import { AppError, AppErrorType } from '../errors/AppError';

export interface IHttpClient {
  getJson<T>(url: string): Promise<T>;
}

export class FetchHttpClient implements IHttpClient {
  async getJson<T>(url: string): Promise<T> {
    let response: Response;
    try {
      response = await fetch(url);
    } catch {
      throw new AppError(AppErrorType.Network, 'No se pudo conectar a la red.');
    }

    if (response.status === 404) {
      throw new AppError(AppErrorType.NotFound, 'Recurso no encontrado.');
    }
    if (!response.ok) {
      throw new AppError(AppErrorType.Server, `Error del servidor (${response.status}).`);
    }

    try {
      return (await response.json()) as T;
    } catch {
      throw new AppError(AppErrorType.Unknown, 'Respuesta inválida del servidor.');
    }
  }
}
