import type { Lang } from './i18n';

export const bibleEditions = {
  ro: { id: 'ron_wp', name: 'Biblia Cornilescu' },
  en: { id: 'BSB', name: 'Berean Standard Bible' },
} as const;

export type BiblePassage = {
  book: string;
  bookName: string;
  chapter: number;
  firstVerse?: number;
  lastVerse?: number;
};

export type BibleVerse = { number: number; text: string };
export type BibleReading = { passage: BiblePassage; verses: BibleVerse[] | null };
export type BibleFragment = { reference: string; text: string };

const bookCodes: Record<string, string> = {
  Geneza: 'GEN', Genesis: 'GEN',
  Exodul: 'EXO', Exodus: 'EXO',
  Numeri: 'NUM', Numbers: 'NUM',
  Iosua: 'JOS', Joshua: 'JOS',
  Rut: 'RUT', Ruth: 'RUT',
  '1 Samuel': '1SA',
  Psalmul: 'PSA', Psalmii: 'PSA', Psalm: 'PSA', Psalms: 'PSA',
  Proverbe: 'PRO', Proverbele: 'PRO', Proverbs: 'PRO',
  Isaia: 'ISA', Isaiah: 'ISA',
  'Plângerile lui Ieremia': 'LAM', Plângerile: 'LAM', Lamentations: 'LAM',
  Daniel: 'DAN',
  Matei: 'MAT', Matthew: 'MAT',
  Marcu: 'MRK', Mark: 'MRK',
  Luca: 'LUK', Luke: 'LUK',
  Ioan: 'JHN', John: 'JHN',
  Fapte: 'ACT', 'Faptele Apostolilor': 'ACT', Acts: 'ACT',
  Romani: 'ROM', Romans: 'ROM',
  '1 Corinteni': '1CO', '1 Corinthians': '1CO',
  '2 Corinteni': '2CO', '2 Corinthians': '2CO',
  Galateni: 'GAL', Galatians: 'GAL',
  Efeseni: 'EPH', Ephesians: 'EPH',
  Filipeni: 'PHP', Philippians: 'PHP',
  Coloseni: 'COL', Colossians: 'COL',
  '1 Tesaloniceni': '1TH', '1 Thessalonians': '1TH',
  '2 Tesaloniceni': '2TH', '2 Thessalonians': '2TH',
  '2 Timotei': '2TI', '2 Timothy': '2TI',
  Evrei: 'HEB', Hebrews: 'HEB',
  Iacov: 'JAS', James: 'JAS',
  '1 Petru': '1PE', '1 Peter': '1PE',
  '1 Ioan': '1JN', '1 John': '1JN',
  Apocalipsa: 'REV', Revelation: 'REV',
};

export function getBiblePassages(reference: string): BiblePassage[] {
  const passages: BiblePassage[] = [];
  let bookName = '';
  for (const part of reference.split(' · ')) {
    if (part === 'parafrazare' || part === 'paraphrase') continue;
    const match = /^(?:(.+?)\s+)?(\d+)(?::(\d+)(?:[–-](\d+))?)?$/.exec(part.trim());
    if (!match) return [];
    const [, name, chapter, first, last] = match;
    bookName = name ?? bookName;
    if (!Object.hasOwn(bookCodes, bookName)) return [];
    passages.push({
      book: bookCodes[bookName],
      bookName,
      chapter: Number(chapter),
      firstVerse: first ? Number(first) : undefined,
      lastVerse: last ? Number(last) : first ? Number(first) : undefined,
    });
  }
  return passages;
}

export function formatBibleReference(bookName: string, chapter: number, first?: number, last = first): string {
  const chapterReference = `${bookName} ${chapter}`;
  if (first === undefined) return chapterReference;
  return `${chapterReference}:${first}${last === first ? '' : `–${last}`}`;
}

export async function fetchBibleChapter(passage: BiblePassage, lang: Lang, signal: AbortSignal): Promise<BibleVerse[]> {
  const edition = bibleEditions[lang].id;
  const response = await fetch(`https://bible.helloao.org/api/${edition}/${passage.book}/${passage.chapter}.simple.json`, { signal });
  if (!response.ok) throw new Error('Bible chapter unavailable');

  const data = await response.json();
  const content = data.chapter?.content;
  if (data.translation?.id !== edition || data.book?.id !== passage.book ||
      data.chapter?.number !== passage.chapter || !Array.isArray(content)) {
    throw new Error('Invalid Bible chapter');
  }

  const verses: BibleVerse[] = [];
  for (const item of content) {
    if (item?.type === 'verse' && Number.isInteger(item.number) && typeof item.text === 'string') {
      verses.push({ number: item.number, text: item.text });
    }
  }
  if (!verses.length) throw new Error('Empty Bible chapter');
  return verses;
}
