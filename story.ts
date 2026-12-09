export const openingSteps = ['meeting', 'creation', 'land', 'plants', 'sun', 'night', 'creatures', 'people', 'home', 'morning', 'evening', 'checkIn', 'verse'] as const;
export type Step = (typeof openingSteps)[number];

const passages = {
  peace: {
    label: 'Am nevoie de liniște',
    title: 'Un moment de liniște',
    quote: 'Iar pacea lui Dumnezeu, care întrece orice pricepere, vă va păzi inimile și gândurile în Hristos Isus.',
    reference: 'Filipeni 4:7',
    thought: 'Poți începe cu o rugăciune scurtă și sinceră. Spune-I lui Dumnezeu ce te apasă acum.',
  },
  wisdom: {
    label: 'Am o decizie de luat',
    title: 'Un pas cu înțelepciune',
    quote: 'Dacă vreunuia dintre voi îi lipsește înțelepciunea, s-o ceară de la Dumnezeu, care dă tuturor cu mână largă și fără mustrare, și i se va da.',
    reference: 'Iacov 1:5',
    thought: 'Ia-ți un moment și cere-I lui Dumnezeu înțelepciune pentru decizia din fața ta.',
  },
  gratitude: {
    label: 'Sunt recunoscător',
    title: 'Un gând de mulțumire',
    quote: 'Orice dar bun și orice dar desăvârșit este de sus, coborând de la Tatăl luminilor, în care nu este schimbare, nici umbră de mutare.',
    reference: 'Iacov 1:17',
    thought: 'Adu-ți aminte de un lucru bun din viața ta și mulțumește-I lui Dumnezeu pentru el.',
  },
};

export type Theme = keyof typeof passages;
export const choices = Object.entries(passages).map(([id, passage]) => ({
  id: id as Theme,
  label: passage.label,
}));

export function getPassage(theme: string | null) {
  const choice = choices.find(({ id }) => id === theme);
  return passages[choice?.id ?? 'peace'];
}
