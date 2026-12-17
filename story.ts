import type { Lang } from './i18n';
import type { Scene } from './ShepherdScene';

export const openingSteps = ['meeting', 'creation', 'land', 'plants', 'sun', 'night', 'creatures', 'people', 'rest', 'home', 'morning', 'midday', 'evening', 'saved', 'scroll', 'bible-overview', 'settings', 'parents', 'mood', 'badges', 'task-reading', 'daily-lesson', 'family-together', 'family-letter', 'child-time'] as const;
export type Step = (typeof openingSteps)[number];

export const storyOrder = ['creation', 'land', 'plants', 'sun', 'night', 'creatures', 'people', 'rest'] as const;
export type StoryStep = (typeof storyOrder)[number];

export type Chapter = { scene: Scene; text: string; quote?: string; note?: string; reference: string; action: string };

const chaptersByLang: Record<Lang, Record<StoryStep, Chapter>> = {
  ro: {
    creation: { scene: 'firstLight', text: 'La început, întunericul acoperea apele. Atunci Dumnezeu a zis:', quote: '„Să fie lumină!”', reference: 'Geneza 1:2–3', action: 'Și apoi?' },
    land: { scene: 'shore', text: 'Apele s-au adunat la un loc și s-a arătat uscatul.', reference: 'Geneza 1:9–10', action: 'Mergem mai departe' },
    plants: { scene: 'plants', text: 'Pământul a dat verdeață: iarbă, plante și pomi cu rod.', reference: 'Geneza 1:11–12', action: 'Și apoi?' },
    sun: { scene: 'sun', text: 'Dumnezeu a pus luminători pe cer, ca să despartă ziua de noapte.', reference: 'Geneza 1:14–16', action: 'Privește cerul' },
    night: { scene: 'night', text: 'Luminătorul cel mare pentru zi, cel mic și stelele pentru noapte.', reference: 'Geneza 1:16–18', action: 'Și apoi?' },
    creatures: { scene: 'creatures', text: 'Apele s-au umplut de viețuitoare, iar păsările au zburat pe cer.', reference: 'Geneza 1:20–22', action: 'Mergem mai departe' },
    people: { scene: 'people', text: 'Apoi l-a făcut pe om după chipul Său. Și tot ce făcuse era foarte bun.', reference: 'Geneza 1:27, 31', action: 'Și apoi?' },
    rest: {
      scene: 'rest',
      text: 'În ziua a șaptea, Dumnezeu S-a odihnit.',
      quote: 'Totul era „tov”, adică bun.',
      note: 'Așa începe Tova. Câteva clipe de liniște cu Dumnezeu, dimineața, la prânz și seara.',
      reference: 'Geneza 1:31 · 2:2',
      action: 'Intră în Tova',
    },
  },
  en: {
    creation: { scene: 'firstLight', text: 'In the beginning, darkness covered the deep. Then God said:', quote: '“Let there be light!”', reference: 'Genesis 1:2–3', action: 'And then?' },
    land: { scene: 'shore', text: 'The waters gathered in one place, and dry land appeared.', reference: 'Genesis 1:9–10', action: 'Keep going' },
    plants: { scene: 'plants', text: 'The earth brought forth green grass, plants, and trees bearing fruit.', reference: 'Genesis 1:11–12', action: 'And then?' },
    sun: { scene: 'sun', text: 'God set lights in the sky to separate the day from the night.', reference: 'Genesis 1:14–16', action: 'Look at the sky' },
    night: { scene: 'night', text: 'The greater light to rule the day, and the moon and stars for the night.', reference: 'Genesis 1:16–18', action: 'And then?' },
    creatures: { scene: 'creatures', text: 'The waters teemed with living creatures, and birds flew across the sky.', reference: 'Genesis 1:20–22', action: 'Keep going' },
    people: { scene: 'people', text: 'Then God created humanity in His own image. And everything He had made was very good.', reference: 'Genesis 1:27, 31', action: 'And then?' },
    rest: {
      scene: 'rest',
      text: 'On the seventh day, God rested.',
      quote: 'Everything was “tov”, meaning good.',
      note: 'That’s how Tova begins. A few quiet moments with God, morning, midday, and evening.',
      reference: 'Genesis 1:31 · 2:2',
      action: 'Enter Tova',
    },
  },
};

export function getChapters(lang: Lang): Record<StoryStep, Chapter> {
  return chaptersByLang[lang];
}
