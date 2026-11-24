import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

const options = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
const chunkSize = 1_500;
const chunksMax = 48;
const keyFor = async (key: string) => `hanzi.auth.${await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, key)}`;
type RecordIndex = { revision: string; count: number };
async function indexFor(key: string): Promise<RecordIndex | null> {
  const raw = await SecureStore.getItemAsync(key, options);
  if (!raw) return null;
  const index = JSON.parse(raw);
  return typeof index?.revision === 'string' && /^[a-f0-9-]{36}$/.test(index.revision)
    && Number.isInteger(index.count) && index.count > 0 && index.count <= chunksMax ? index : null;
}
const chunkKey = (key: string, index: RecordIndex, i: number) => `${key}.${index.revision}.${i}`;
const removeChunks = (key: string, index: RecordIndex) => Promise.all(
  Array.from({ length: index.count }, (_, i) => SecureStore.deleteItemAsync(chunkKey(key, index, i), options)),
);

// Firebase stores a user record with tokens, not just one token. Store it only
// in Keychain and split by UTF-8 bytes to stay under platform item size limits.
export const keychain = {
  async getItem(key: string): Promise<string | null> {
    const id = await keyFor(key);
    const index = await indexFor(id);
    if (!index) return null;
    const pieces = await Promise.all(Array.from({ length: index.count }, (_, i) => SecureStore.getItemAsync(chunkKey(id, index, i), options)));
    return pieces.some(piece => piece === null) ? null : pieces.join('');
  },
  async setItem(key: string, value: string): Promise<void> {
    const id = await keyFor(key);
    const previous = await indexFor(id);
    const pieces: string[] = [];
    let current = '', size = 0;
    for (const char of value) {
      const n = char.codePointAt(0) ?? 0;
      const bytes = n < 0x80 ? 1 : n < 0x800 ? 2 : n < 0x10000 ? 3 : 4;
      if (size + bytes > chunkSize) { pieces.push(current); current = ''; size = 0; }
      current += char; size += bytes;
    }
    pieces.push(current);
    if (pieces.length > chunksMax) throw new Error('Session record exceeds Keychain limit');
    const next = { revision: Crypto.randomUUID(), count: pieces.length };
    try {
      for (let i = 0; i < pieces.length; i++) await SecureStore.setItemAsync(chunkKey(id, next, i), pieces[i], options);
      await SecureStore.setItemAsync(id, JSON.stringify(next), options);
    } catch (error) {
      await removeChunks(id, next).catch(() => {});
      throw error;
    }
    if (previous) await removeChunks(id, previous).catch(() => {});
  },
  async removeItem(key: string): Promise<void> {
    const id = await keyFor(key);
    const previous = await indexFor(id);
    if (previous) await removeChunks(id, previous);
    await SecureStore.deleteItemAsync(id, options);
  },
};
