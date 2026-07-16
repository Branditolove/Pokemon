export enum AppErrorType {
  Network = 'NETWORK',
  NotFound = 'NOT_FOUND',
  Server = 'SERVER',
  Unknown = 'UNKNOWN',
}

export class AppError extends Error {
  readonly type: AppErrorType;

  constructor(type: AppErrorType, message: string) {
    super(message);
    this.type = type;
    this.name = 'AppError';
  }
}
