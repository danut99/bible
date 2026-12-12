import AsyncStorage from '@react-native-async-storage/async-storage';
import { bibleEditions, fetchBibleChapter, type BiblePassage, type BibleVerse } from './bible';
import type { Lang } from './i18n';

const cacheKey = 'tova.bible-chapters.v1';
// A UTF-16 code unit needs at most three UTF-8 bytes. Keep the serialized cache within 1 MiB.
const maxCacheLength = Math.floor(1024 * 1024 / 3);

type CachedChapter = [chapterKey: string, verses: BibleVerse[]];

let cacheQueue = Promise.resolve();

export async function loadBibleChapter(passage: BiblePassage, lang: Lang, signal: AbortSignal): Promise<BibleVerse[]> {
  const chapterKey = `${bibleEditions[lang].id}/${passage.book}/${passage.chapter}`;
  const cached = await accessChapterCache(chapterKey);
  if (cached) return cached;

  const verses = await fetchBibleChapter(passage, lang, signal);
  await accessChapterCache(chapterKey, verses);
  return verses;
}

function parseCache(raw: string | null): CachedChapter[] {
  if (!raw) return [];
  try {
    const entries: unknown = JSON.parse(raw);
    return Array.isArray(entries) ? entries.filter(isCachedChapter) : [];
  } catch {
    return [];
  }
}

function isCachedChapter(entry: unknown): entry is CachedChapter {
  return Array.isArray(entry) && entry.length === 2 && typeof entry[0] === 'string' &&
    Array.isArray(entry[1]) && entry[1].length > 0 && entry[1].every(verse =>
      Number.isInteger(verse?.number) && typeof verse.text === 'string');
}

function accessChapterCache(chapterKey: string, verses?: BibleVerse[]): Promise<BibleVerse[] | undefined> {
  // Several passages can load in parallel. Serialize the cache read and write as one operation.
  const operation = cacheQueue.then(async () => {
    const chapters = parseCache(await AsyncStorage.getItem(cacheKey));
    const index = chapters.findIndex(([key]) => key === chapterKey);
    const chapter = verses ?? chapters[index]?.[1];
    if (!chapter || (!verses && index === 0)) return chapter;

    const entries = [JSON.stringify([chapterKey, chapter])];
    let length = entries[0].length + 2;
    if (length > maxCacheLength) return chapter;

    for (const previous of chapters) {
      if (previous[0] === chapterKey) continue;
      const entry = JSON.stringify(previous);
      if (length + entry.length + 1 > maxCacheLength) break;
      entries.push(entry);
      length += entry.length + 1;
    }

    await AsyncStorage.setItem(cacheKey, `[${entries.join(',')}]`).catch(() => undefined);
    return chapter;
  }).catch(() => undefined);

  cacheQueue = operation.then(() => undefined);
  return operation;
}
