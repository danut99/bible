import { describe, expect, it } from 'vitest';
import { getBiblePassages } from './bible';
import { getOverviewPassages, getOverviewResumes, overviewEpisodes, overviewTestaments, readOverviewProgress, rememberEpisode } from './bibleOverview';

describe('Bible in Brief', () => {
  it('links every chapter in sequence in both languages', () => {
    for (const section of overviewTestaments) {
      const episodes = overviewEpisodes.filter(item => item.testament === section);
      for (const lang of ['ro', 'en'] as const) {
        const links = episodes.flatMap(item => getOverviewPassages(item, lang));
        const passages = links.flatMap(link => getBiblePassages(link.reference));
        expect(passages.map(p => p.book)).toEqual(section.episodes.flatMap(item => item.chapters.flat().map(() => section.code)));
        expect(passages.map(p => p.chapter)).toEqual(passages.map((_, index) => index + 1));
      }
    }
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
});
