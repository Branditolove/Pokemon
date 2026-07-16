import { AppError, AppErrorType } from '../../core/errors/AppError';

export function toUserMessage(error: unknown): string {
  if (!(error instanceof AppError)) {
    return 'Ocurrió un error inesperado.';
  }
  switch (error.type) {
    case AppErrorType.Network:
      return 'Sin conexión a internet. Revisa tu red e intenta de nuevo.';
    case AppErrorType.NotFound:
      return 'No se encontró la información solicitada.';
    case AppErrorType.Server:
      return 'El servidor no respondió correctamente. Intenta más tarde.';
    default:
      return 'Ocurrió un error inesperado.';
  }
}
