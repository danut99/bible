import { getDailyRotationIndex, getDateKey } from './daily';
import type { Lang } from './i18n';

export const familyThemes = ['kindness', 'honesty', 'gratitude'] as const;
export type FamilyTheme = (typeof familyThemes)[number];
export type FamilyPlan = {
  theme: FamilyTheme;
  start: string;
  stories: string[];
  messages: string[];
  togetherDay: number;
};
export type FamilyAction = 'message' | 'together';
export type FamilyProgress = Record<string, { lessons?: string[]; message?: string; together?: string }>;

type ThemeCopy = {
  title: string;
  actions: string[];
  questions: [string, string];
  together: string;
  prayer: string;
};

export const familyThemeContent: Record<FamilyTheme, {
  stories: string[];
  ro: ThemeCopy;
  en: ThemeCopy;
}> = {
  kindness: {
    stories: ['p3', 'c5', 'm_sc4', 'p1', 'p2', 'p12', 'p7'],
    ro: {
      title: 'Bunătate',
      actions: ['Ajută pe cineva înainte să îți ceară.', 'Invită pe cineva să se joace cu tine.', 'Împarte ceva care îți place.',
        'Întreabă pe cineva cum se simte.', 'Întâmpină pe cineva cu bucurie.', 'Fă pace cu cineva după o neînțelegere.', 'Fă un lucru mic care să bucure pe altcineva.'],
      questions: ['Cine te-a ajutat când erai mic?', 'Când ți-a fost greu să ajuți pe cineva?'],
      together: 'Alegeți pe cineva pe care îl puteți ajuta și hotărâți împreună ce face fiecare.',
      prayer: 'Doamne, ajută-ne să îi observăm pe cei care au nevoie de noi și să le arătăm bunătate. Amin.',
    },
    en: {
      title: 'Kindness',
      actions: ['Help someone before they ask.', 'Invite someone to play with you.', 'Share something you like.',
        'Ask someone how they are feeling.', 'Give someone a warm welcome.', 'Make peace after a disagreement.', 'Do one small thing to brighten someone’s day.'],
      questions: ['Who helped you when you were little?', 'When was it hard for you to help someone?'],
      together: 'Choose someone you can help and decide together what each of you will do.',
      prayer: 'God, help us notice people who need us and show them kindness. Amen.',
    },
  },
  honesty: {
    stories: ['p2', 'p5', 'p6', 'c1', 'p9', 'p12', 'c5'],
    ro: {
      title: 'Sinceritate',
      actions: ['Povestește despre o greșeală pe care o poți îndrepta.', 'Ține o promisiune mică.', 'Spune cuiva ce simți, cu blândețe.',
        'Spune „nu știu” când nu ești sigur.', 'Spune ce ți-a reușit și unde ai avut nevoie de ajutor.', 'Cere iertare pentru ceva ce ai făcut.', 'Spune mulțumesc cuiva care a fost sincer cu tine.'],
      questions: ['Când erai mic, ai ascuns vreodată adevărul de frică? Ce ai învățat?', 'Cine te-a ajutat să spui adevărul când ți-a fost greu?'],
      together: 'Spuneți, pe rând, câte un lucru pe care ați vrea să îl spuneți cu mai mult curaj.',
      prayer: 'Doamne, dă-ne curaj să spunem adevărul cu blândețe și să ne ascultăm cu răbdare. Amin.',
    },
    en: {
      title: 'Honesty',
      actions: ['Tell someone about a mistake you can put right.', 'Keep one small promise.', 'Tell someone how you feel, kindly.',
        'Say “I don’t know” when you’re unsure.', 'Name something you did well and something you needed help with.', 'Say sorry for something you did.', 'Thank someone for being honest with you.'],
      questions: ['Did you ever hide the truth because you were afraid as a child? What did you learn?', 'Who helped you tell the truth when it was hard?'],
      together: 'Take turns sharing one thing you wish you had more courage to say.',
      prayer: 'God, give us courage to tell the truth kindly and listen to each other patiently. Amen.',
    },
  },
  gratitude: {
    stories: ['m_sc9', 'm_sc4', 'p7', 'p9', 'c5', 'p1', 'p2'],
    ro: {
      title: 'Recunoștință',
      actions: ['Mulțumește cuiva pentru un lucru concret.', 'Spune pentru ce ești recunoscător înainte de masă.', 'Observă un lucru mic și frumos din natură.',
        'Mulțumește cuiva care te-a învățat ceva.', 'Lasă un bilețel de mulțumire.', 'Numește pe cineva alături de care te simți în siguranță.', 'Povestiți fiecare despre un lucru bun din săptămâna asta.'],
      questions: ['Pentru ce erai recunoscător când aveai vârsta mea?', 'Ce lucru mic te-a făcut să zâmbești azi?'],
      together: 'Faceți un bilețel de mulțumire pentru cineva și dăruiți-l împreună.',
      prayer: 'Doamne, îți mulțumim pentru oamenii și lucrurile mici care ne aduc bucurie. Amin.',
    },
    en: {
      title: 'Gratitude',
      actions: ['Thank someone for one specific thing.', 'Say what you’re thankful for before a meal.', 'Notice one small, beautiful thing in nature.',
        'Thank someone who taught you something.', 'Leave a thank-you note.', 'Name someone who helps you feel safe.', 'Tell each other one good thing from this week.'],
      questions: ['What were you thankful for at my age?', 'What small thing made you smile today?'],
      together: 'Make a thank-you note for someone and give it to them together.',
      prayer: 'God, thank you for the people and little things that bring us joy. Amen.',
    },
  },
};

export const familyPlanLength = 7;
export const familyMessageLimit = 280;

const defaultFamilyMessages: Record<Lang, readonly string[]> = {
  ro: [
    'Dumnezeu te iubește și în zilele în care îți e greu.',
    'Poți începe cu un pas mic. Și pașii mici te duc înainte.',
    'Un cuvânt bun de la tine poate lumina ziua cuiva.',
    'Când ceva e greu, e în regulă să ceri ajutor.',
    'Dacă ai greșit, poți să spui ce s-a întâmplat și să ceri ajutor ca să îndrepți lucrurile.',
    'Un simplu „mulțumesc” poate face pe cineva să zâmbească.',
    'Azi fă-ți timp pentru ceva care îți aduce bucurie.',
    'Azi poți invita la joacă pe cineva care stă deoparte.',
    'Când ai nevoie de liniște, poți lua o pauză.',
    'O întrebare te poate ajuta să descoperi ceva nou.',
    'Un desen făcut de tine poate bucura pe cineva.',
    'Dumnezeu te ascultă și când te rogi cu doar câteva cuvinte.',
    'Când înveți ceva nou, îți poți da timp să exersezi.',
    'Azi poți căuta ceva frumos în jurul tău. Chiar și o frunză poate fi o mică descoperire.',
  ],
  en: [
    'God loves you, even on days when things feel hard.',
    'You can start with one small step. Small steps move you forward, too.',
    'A kind word from you can brighten someone’s day.',
    'When something feels hard, it’s okay to ask for help.',
    'If you made a mistake, you can talk about what happened and ask for help to make things right.',
    'A simple thank-you can make someone smile.',
    'Make time for something that brings you joy today.',
    'You can invite someone who’s on their own to play with you today.',
    'When you need a quiet moment, you can take a break.',
    'A question can help you discover something new.',
    'A drawing you make can make someone happy.',
    'God listens even when you pray with just a few words.',
    'When you’re learning something new, give yourself time to practice.',
    'Look for something beautiful around you today. Even a leaf can be a little discovery.',
  ],
};

export function familyDate(start: string, offset = 0) {
  const [year, month, day] = start.split('-').map(Number);
  return new Date(year, month - 1, day + offset, 12);
}

export function familyPlanDays(plan: FamilyPlan) {
  return plan.stories.map((storyId, index) => {
    const date = familyDate(plan.start, index);
    return {
      date, day: getDateKey(date), storyId, theme: plan.theme, index,
      message: plan.messages?.[index] ?? '', together: index === plan.togetherDay,
    };
  });
}

export type FamilyPlanDay = ReturnType<typeof familyPlanDays>[number];

export function familyDayOn(plan: FamilyPlan | null | undefined, date: Date) {
  const day = getDateKey(date);
  return plan && familyPlanDays(plan).find(entry => entry.day === day);
}

export function familyMessageOn(date: Date, lang: Lang, day?: FamilyPlanDay | null) {
  if (day?.message.trim()) return { text: day.message, parentDay: day };
  const messages = defaultFamilyMessages[lang];
  return { text: messages[getDailyRotationIndex(date, messages.length)], parentDay: null };
}

export function familyActionKey(day: FamilyPlanDay, action: FamilyAction) {
  if (action === 'together') return day.theme + ':' + day.storyId;
  // Match String.hashCode on Android so edits to a message make it unread again.
  let version = 0;
  for (let index = 0; index < day.message.length; index++) {
    version = (Math.imul(version, 31) + day.message.charCodeAt(index)) | 0;
  }
  return String(version);
}

export function recordFamilyProgress(progress: FamilyProgress, day: string, field: 'lessons' | FamilyAction, value: string) {
  const previous = progress[day];
  const result = field === 'lessons' ? [...new Set([...(previous?.lessons ?? []), value])] : value;
  const updated = { ...progress, [day]: { ...previous, [field]: result } };
  return Object.fromEntries(Object.keys(updated).sort().slice(-35).map(key => [key, updated[key]]));
}

export const familyLabels = {
  ro: {
    plan: 'Planul meu pentru copil', planIntro: 'Alege o temă și pregătește șapte zile de povești și gesturi mici.',
    report: 'Raportul săptămânii', reportIntro: 'Vezi ce a parcurs copilul și când ați petrecut timp împreună.',
    reportLesson: 'lecție terminată', reportLessons: 'lecții terminate', reportDays: 'Zilele raportului', reportCompleted: 'Finalizat',
    theme: 'Ce vreți să cultivați?', start: 'Când începe planul?', today: 'Azi', tomorrow: 'Mâine',
    days: 'Zilele planului', chooseStory: 'Alege povestea', message: 'Mesaj pentru copil', messageHint: 'Lasă câmpul gol ca să apară mesajul propus de Tova.',
    togetherDay: 'Faceți activitatea în familie în această zi', missingStory: 'Alege o poveste permisă pentru fiecare zi.',
    pause: 'Elimină planul', removeConfirm: 'Elimini planul și mesajele programate?', back: 'Înapoi',
    turnOn: 'Activează modul pentru părinți pentru ca planul să apară pe ecranul copilului.',
    letter: 'Un mesaj de la părinți', dailyMessage: 'Mesajul zilei', action: 'Un gest pentru azi', prayer: 'Rugăciune',
    homeStory: 'Povestea zilei', homePrayerNote: 'Ascultă și roagă-te', homeStoriesNote: 'Descoperă povești biblice', homeBibleNote: 'Biblia, poveste cu poveste',
    homeMessageNote: 'De la părinții tăi', homeTogetherNote: 'Cu un părinte',
    together: 'Timp împreună', invite: 'Tu pui întrebarea', lightHelp: 'Atingeți fiecare câte o lumină ca să aprindeți felinarul.',
    child: 'Copil', grownUp: 'Părinte', ready: 'Gata', readStory: 'Citiți povestea', pickQuestion: 'Ce vrei să îl întrebi pe părintele tău?',
    ownQuestion: 'Pun întrebarea mea', talk: 'Ascultați răspunsul, apoi spuneți fiecare ce credeți.',
    togetherAction: 'Ce faceți împreună', finish: 'Am terminat împreună', again: 'Deschide din nou',
    storyDone: 'Lecție terminată', storyPending: 'Lecție în așteptare', messageRead: 'Mesaj deschis', messagePending: 'Mesaj de deschis',
    togetherDone: 'Activitate în familie terminată', togetherPending: 'Activitate în familie planificată',
    upcoming: 'Urmează', missed: 'Lecție neterminată', recent: 'Ultimele 7 zile', empty: 'Aici vei vedea lecțiile terminate.',
  },
  en: {
    plan: 'My child’s plan', planIntro: 'Pick a theme and prepare seven days of stories and small acts.',
    report: 'Weekly report', reportIntro: 'See what your child finished and when you spent time together.',
    reportLesson: 'lesson finished', reportLessons: 'lessons finished', reportDays: 'Report days', reportCompleted: 'Completed',
    theme: 'What would you like to practice?', start: 'When should the plan start?', today: 'Today', tomorrow: 'Tomorrow',
    days: 'Days in the plan', chooseStory: 'Choose the story', message: 'Message for your child', messageHint: 'Leave this blank to show Tova’s suggested message.',
    togetherDay: 'Do the family activity on this day', missingStory: 'Choose an allowed story for every day.',
    pause: 'Remove plan', removeConfirm: 'Remove the plan and its scheduled messages?', back: 'Back',
    turnOn: 'Turn on Parent Mode to show the plan on the child’s home screen.',
    letter: 'A message from your parents', dailyMessage: 'Today’s message', action: 'One thing to do today', prayer: 'Prayer',
    homeStory: 'Today’s story', homePrayerNote: 'Listen and pray', homeStoriesNote: 'Explore Bible stories', homeBibleNote: 'The Bible, story by story',
    homeMessageNote: 'A note from your parents', homeTogetherNote: 'With a grown-up',
    together: 'Time together', invite: 'You ask the question', lightHelp: 'Tap one light each to light the lantern together.',
    child: 'Child', grownUp: 'Grown-up', ready: 'Ready', readStory: 'Read the story', pickQuestion: 'What would you like to ask your grown-up?',
    ownQuestion: 'Ask my own question', talk: 'Listen to the answer, then take turns saying what you think.',
    togetherAction: 'Something to do together', finish: 'We finished together', again: 'Open again',
    storyDone: 'Lesson finished', storyPending: 'Lesson to do', messageRead: 'Message opened', messagePending: 'Message to open',
    togetherDone: 'Family activity finished', togetherPending: 'Family activity planned',
    upcoming: 'Coming up', missed: 'Lesson unfinished', recent: 'Last 7 days', empty: 'Finished lessons will appear here.',
  },
} as const;
