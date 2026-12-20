import { getTreasure } from './bridge';

export interface StorageEntry {
  key: string;
  size?: number;
  updatedAt?: number;
}

/** Plugin-private storage uses relative keys only; absolute paths are never exposed. */
export const storage = {
  read: (key: string) => getTreasure().storage.read(key),
  write: (input: { key: string; data: Uint8Array }) => getTreasure().storage.write(input),
  remove: (key: string) => getTreasure().storage.remove(key),
  exists: (key: string) => getTreasure().storage.exists(key),
  list: (input?: { prefix?: string }) => getTreasure().storage.list(input),
};
