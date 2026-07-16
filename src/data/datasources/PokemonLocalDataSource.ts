import { Directory, File, Paths } from 'expo-file-system';

export interface IPokemonLocalDataSource {
  save(key: string, data: unknown): Promise<void>;
  read<T>(key: string): Promise<T | null>;
}

const CACHE_DIR_NAME = 'pokedex-cache';

export class PokemonFileCacheDataSource implements IPokemonLocalDataSource {
  private readonly directory: Directory;

  constructor() {
    this.directory = new Directory(Paths.document, CACHE_DIR_NAME);
  }

  private ensureDirectory(): void {
    if (!this.directory.exists) {
      this.directory.create({ intermediates: true, idempotent: true });
    }
  }

  private fileNameFor(key: string): string {
    return `${key.replace(/[^a-zA-Z0-9_-]/g, '_')}.json`;
  }

  async save(key: string, data: unknown): Promise<void> {
    this.ensureDirectory();
    const file = new File(this.directory, this.fileNameFor(key));
    if (!file.exists) {
      file.create({ intermediates: true, overwrite: true });
    }
    file.write(JSON.stringify(data));
  }

  async read<T>(key: string): Promise<T | null> {
    this.ensureDirectory();
    const file = new File(this.directory, this.fileNameFor(key));
    if (!file.exists) {
      return null;
    }
    try {
      return JSON.parse(file.textSync()) as T;
    } catch {
      return null;
    }
  }
}
