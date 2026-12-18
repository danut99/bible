import { describe, expect, it } from 'vitest';
import { getBiblePassages } from './bible';
import { getOverviewPassages, getOverviewResumes, overviewEpisodes, overviewTestaments, readOverviewProgress, rememberEpisode } from './bibleOverview';
import { overviewQuizzes } from './overviewQuizzes';

const lukeIds = () => overviewEpisodes.filter(item => item.book.code === 'LUK').map(item => item.id);

describe('Bible in Brief', () => {
  it('links every chapter of each book in sequence in both languages', () => {
    for (const section of overviewTestaments) {
      for (const book of section.books) {
        const episodes = overviewEpisodes.filter(item => item.book === book);
        for (const lang of ['ro', 'en'] as const) {
          const links = episodes.flatMap(item => getOverviewPassages(item, lang));
          const passages = links.flatMap(link => getBiblePassages(link.reference));
          expect(passages.map(p => p.book)).toEqual(book.episodes.flatMap(item => item.chapters.flat().map(() => book.code)));
          expect(passages.map(p => p.chapter)).toEqual(passages.map((_, index) => index + 1));
        }
      }
    }
  });

  it('continues from one book into the next within a testament', () => {
    const lastOfLuke = overviewEpisodes.find(item => item.id === 'he-is-risen')!;
    const next = lastOfLuke.testament.episodes[lastOfLuke.index + 1];
    expect(next.id).toBe('pentecost');
    const resumed = readOverviewProgress({ lastEpisodeId: 'he-is-risen', completedIds: lukeIds() });
    expect(getOverviewResumes(resumed).map(item => item.id)).toEqual(['pentecost']);
  });

  it('preserves the old reading position and orders both readings by recency after a restart', () => {
    const old = readOverviewProgress({ lastEpisodeId: 'noah-and-babel', completedIds: ['creation-and-eden'] });
    const both = rememberEpisode(old, 'jesus-born-in-bethlehem');
    const restored = readOverviewProgress(JSON.parse(JSON.stringify(both)));
    expect(getOverviewResumes(restored).map(item => item.id)).toEqual(['jesus-born-in-bethlehem', 'noah-and-babel']);
    const reread = rememberEpisode(restored, 'creation-and-eden');
    expect(getOverviewResumes(reread).map(item => item.id)).toEqual(['noah-and-babel', 'jesus-born-in-bethlehem']);
  });

  it('offers only unfinished sections and recovers a missing position from completed episodes', () => {
    const progress = readOverviewProgress({
      completedIds: [...overviewTestaments[0].episodes.map(episode => episode.id), 'gabriel-announces-two-births'],
    });
    expect(getOverviewResumes(progress).map(item => item.id)).toEqual(['jesus-born-in-bethlehem']);
    expect(getOverviewResumes({ ...progress, completedIds: overviewEpisodes.map(item => item.id) })).toEqual([]);
  });

  it('has two well-formed quiz questions per episode in both languages', () => {
    expect(Object.keys(overviewQuizzes).sort()).toEqual(overviewEpisodes.map(item => item.id).sort());
    for (const episode of overviewEpisodes) {
      for (const lang of ['ro', 'en'] as const) {
        const questions = overviewQuizzes[episode.id][lang];
        expect(questions).toHaveLength(2);
        for (const question of questions) {
          expect(question).toHaveLength(4);
          for (const text of question) expect(text.length > 0 && text === text.trim()).toBe(true);
          expect(new Set(question.slice(1)).size).toBe(3);
        }
      }
    }
  });
});
