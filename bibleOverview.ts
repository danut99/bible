import type { Lang } from './i18n';

type OverviewEpisode = {
  id: string;
  chapters: readonly (readonly number[])[];
  ro: { title: string; paragraphs: readonly string[] };
  en: { title: string; paragraphs: readonly string[] };
};

const oldTestamentEpisodes: readonly OverviewEpisode[] = [
  {
    id: 'creation-and-eden',
    chapters: [[1, 2]],
    ro: {
      title: 'Creația și grădina Edenului',
      paragraphs: [
        'Biblia începe cu Dumnezeu care creează cerul și pământul. Din întuneric apare lumina, apele se despart de uscat, iar pământul se umple de plante și viețuitoare. Dumnezeu îi creează pe oameni după chipul Său și le încredințează lumea vie. Privește la tot ce a făcut și vede că este foarte bun. În ziua a șaptea Se odihnește și binecuvântează ziua.',
        'Apoi povestea se apropie de primii oameni. Dumnezeu îl așază pe Adam în grădina Edenului ca s-o lucreze și s-o păzească. Îi spune că poate mânca din pomii grădinii, cu o singură excepție, pomul cunoașterii binelui și răului. Dumnezeu vede că omul are nevoie de un însoțitor și o creează pe Eva.',
      ],
    },
    en: {
      title: 'Creation and the Garden of Eden',
      paragraphs: [
        'The Bible begins with God creating the heavens and the earth. Light breaks through the darkness, dry land emerges from the waters, and the earth fills with plants and living creatures. God makes people in His image and entrusts the living world to them. He sees that everything He has made is very good. On the seventh day He rests and blesses the day.',
        'The story then draws closer to the first people. God places Adam in the Garden of Eden to work it and care for it. Adam may eat from the trees in the garden, with one exception, the tree of the knowledge of good and evil. God sees that the man needs a companion and makes Eve.',
      ],
    },
  },
  {
    id: 'outside-eden',
    chapters: [[3, 4, 5]],
    ro: {
      title: 'Viața dincolo de Eden',
      paragraphs: [
        'În grădină, șarpele îi spune Evei că poate mânca din pomul oprit. Ea mănâncă din rod și îi dă și lui Adam. Cei doi se ascund de Dumnezeu, iar când El îi întreabă ce s-a întâmplat, Adam dă vina pe Eva, iar Eva pe șarpe. Dumnezeu îi îmbracă pe cei doi și îi trimite din grădină.',
        'În afara Edenului, familia lor crește. Cain și Abel, doi dintre fiii lor, aduc daruri lui Dumnezeu. Când Dumnezeu primește darul lui Abel, Cain se mânie și îl ucide pe fratele său. Dumnezeu îl trimite pe Cain să rătăcească și îi pune un semn care să-l apere. Lista generațiilor de după Adam îl introduce apoi pe Noe.',
      ],
    },
    en: {
      title: 'Life Outside Eden',
      paragraphs: [
        'In the garden, the serpent tells Eve she can eat from the forbidden tree. She eats its fruit and gives some to Adam. The two hide from God, and when He asks what happened, Adam blames Eve and Eve blames the serpent. God makes clothes for them and sends them out of the garden.',
        'Outside Eden, their family grows. Cain and Abel, two of their sons, bring offerings to God. When God accepts Abel’s offering, Cain becomes angry and kills his brother. God sends Cain away to wander and gives him a mark to protect him. The account of the generations after Adam then introduces Noah.',
      ],
    },
  },
  {
    id: 'noah-and-babel',
    chapters: [[6, 7, 8, 9], [10, 11]],
    ro: {
      title: 'Noe, potopul și turnul Babel',
      paragraphs: [
        'Când violența se răspândește pe pământ, Dumnezeu îi spune lui Noe să construiască o corabie. Noe intră în ea împreună cu familia sa și cu animale, iar potopul acoperă pământul. După ce apele se retrag, Dumnezeu face un legământ cu Noe și cu toate viețuitoarele. Curcubeul este semnul promisiunii că apele nu vor mai distruge tot pământul printr-un potop.',
        'Mai târziu, oamenii vorbesc aceeași limbă și se apucă să ridice o cetate și un turn care să le facă un nume. Dumnezeu le încurcă limbile, iar oamenii se împrăștie. Capitolul se încheie cu o listă de generații care ajunge la familia lui Avram, de la care va continua povestea.',
      ],
    },
    en: {
      title: 'Noah, the Flood, and the Tower of Babel',
      paragraphs: [
        'As violence spreads across the earth, God tells Noah to build an ark. Noah goes aboard with his family and animals, and the flood covers the earth. After the waters go down, God makes a covenant with Noah and every living creature. The rainbow is the sign of His promise that floodwaters will never again destroy all the earth.',
        'Later, the people share one language and start building a city and a tower to make a name for themselves. God confuses their languages, and the people scatter. The chapter ends with a list of generations that reaches the family of Abram, whose story comes next.',
      ],
    },
  },
  {
    id: 'abram-leaves-haran',
    chapters: [[12, 13, 14]],
    ro: {
      title: 'Avram pornește spre Canaan',
      paragraphs: [
        'Avram are șaptezeci și cinci de ani când Dumnezeu îl cheamă să plece din țara lui. Îi promite că din familia lui va crește un popor mare și că prin el vor fi binecuvântate toate familiile pământului. Avram pleacă din Haran împreună cu soția lui, Sarai, și cu nepotul său, Lot. Ajung în Canaan, dar foametea îi silește să coboare pentru o vreme în Egipt.',
        'După întoarcere, turmele lor sunt atât de mari încât păstorii se ceartă pentru pășuni. Avram îi dă lui Lot voie să aleagă primul unde să se așeze. Lot alege câmpia Iordanului, aproape de Sodoma. Când izbucnește un război și Lot este luat prizonier, Avram pornește în urmărirea celor care l-au prins și îl aduce înapoi.',
      ],
    },
    en: {
      title: 'Abram Sets Out for Canaan',
      paragraphs: [
        'Abram is seventy-five when God calls him to leave his country. God promises that his family will grow into a great nation and that every family on earth will be blessed through him. Abram leaves Haran with his wife Sarai and his nephew Lot. They reach Canaan, but a famine forces them to spend some time in Egypt.',
        'When they return, their flocks are so large that the herdsmen argue over grazing land. Abram lets Lot choose where to settle first. Lot chooses the Jordan plain near Sodom. When war breaks out and Lot is taken captive, Abram sets out after his captors and brings him home.',
      ],
    },
  },
  {
    id: 'abraham-covenant',
    chapters: [[15, 16, 17]],
    ro: {
      title: 'O promisiune sub cerul înstelat',
      paragraphs: [
        'Cum va avea Avram atâția urmași dacă încă nu are un copil? Dumnezeu îl scoate afară și îi cere să numere stelele, dacă poate. Tot atât de mulți vor fi urmașii lui. Avram Îl crede, iar Dumnezeu încheie cu el un legământ și le promite urmașilor lui țara Canaanului.',
        'Anii trec. Sarai i-o dă lui Avram de soție pe Agar, slujitoarea ei. După ce Agar rămâne însărcinată, între cele două femei izbucnește un conflict. Agar fuge în pustiu, unde un înger o găsește lângă un izvor și îi spune să îi dea fiului ei numele Ismael. Mai târziu, Dumnezeu le dă lui Avram și lui Sarai nume noi, Avraam și Sara, și le promite că Sara va naște un fiu pe care îl vor numi Isaac.',
      ],
    },
    en: {
      title: 'A Promise Under the Stars',
      paragraphs: [
        'How can Abram have so many descendants when he still has no child? God takes him outside and asks him to count the stars if he can. That is how many descendants he will have. Abram believes Him, and God makes a covenant with him, promising his descendants the land of Canaan.',
        'Years pass. Sarai gives her servant Hagar to Abram as a wife. When Hagar becomes pregnant, conflict breaks out between the two women. Hagar runs away into the wilderness, where an angel finds her by a spring and tells her to name her son Ishmael. Later, God gives Abram and Sarai new names, Abraham and Sarah, and promises that Sarah will bear a son they will call Isaac.',
      ],
    },
  },
];

const newTestamentEpisodes: readonly OverviewEpisode[] = [
  {
    id: 'gabriel-announces-two-births',
    chapters: [[1]],
    ro: {
      title: 'Două nașteri vestite de un înger',
      paragraphs: [
        'În timp ce preotul Zaharia slujește în templu, îngerul Gabriel îi aduce o veste neașteptată. El și soția lui, Elisabeta, vor avea un fiu, deși amândoi sunt în vârstă. Copilul va purta numele Ioan și îi va pregăti pe oameni pentru venirea Domnului.',
        'Șase luni mai târziu, Gabriel ajunge în Nazaret, la Maria, o tânără logodită cu Iosif. Îi spune că va naște un fiu, Isus, care va fi numit Fiul lui Dumnezeu. Maria primește vestea și pleacă să o viziteze pe Elisabeta, ruda ei. La auzul salutului Mariei, copilul se mișcă de bucurie în pântecele Elisabetei. Când se naște Ioan, Zaharia Îl laudă pe Dumnezeu.',
      ],
    },
    en: {
      title: 'An Angel Announces Two Births',
      paragraphs: [
        'While the priest Zechariah serves in the temple, the angel Gabriel brings surprising news. He and his wife Elizabeth will have a son, even though they are both elderly. They are to name him John. He will prepare people for the coming of the Lord.',
        'Six months later, Gabriel visits Mary in Nazareth. She is engaged to Joseph. Gabriel tells her that she will give birth to Jesus, who will be called the Son of God. Mary accepts the news and travels to visit her relative Elizabeth. When Elizabeth hears Mary’s greeting, the baby leaps for joy in her womb. When John is born, Zechariah praises God.',
      ],
    },
  },
  {
    id: 'jesus-born-in-bethlehem',
    chapters: [[2]],
    ro: {
      title: 'Nașterea lui Isus la Betleem',
      paragraphs: [
        'Un recensământ îi aduce pe Iosif și Maria din Nazaret la Betleem. Acolo se naște Isus. Maria Îl înfășoară și Îl culcă într-o iesle, fiindcă nu mai au loc în casa de poposire. Pe câmp, un înger le vestește unor păstori că S-a născut Mântuitorul. Ei merg în grabă să vadă copilul și le povestesc și altora ce au auzit.',
        'Mai târziu, Maria și Iosif Îl duc pe Isus la templul din Ierusalim. Simeon Îl ia în brațe, iar prorocița Ana vorbește despre El celor care așteaptă eliberarea Ierusalimului. Isus crește în Nazaret. La doisprezece ani, părinții Îl găsesc în templu, ascultându-i pe învățători și punându-le întrebări.',
      ],
    },
    en: {
      title: 'Jesus Is Born in Bethlehem',
      paragraphs: [
        'A census brings Joseph and Mary from Nazareth to Bethlehem. There Jesus is born. Mary wraps Him in cloths and lays Him in a manger because there is no room for them at the inn. In the fields, an angel tells a group of shepherds that the Savior has been born. They hurry to see the child and tell others what they heard.',
        'Later, Mary and Joseph take Jesus to the temple in Jerusalem. Simeon holds Him in his arms, and the prophetess Anna speaks about Him to people waiting for Jerusalem’s redemption. Jesus grows up in Nazareth. When He is twelve, His parents find Him in the temple, listening to the teachers and asking questions.',
      ],
    },
  },
  {
    id: 'baptism-in-the-jordan',
    chapters: [[3]],
    ro: {
      title: 'Botezul lui Isus în Iordan',
      paragraphs: [
        'Ioan, fiul Elisabetei și al lui Zaharia, a crescut. În ținutul Iordanului, el îi cheamă pe oameni să se întoarcă la Dumnezeu și îi botează. Cei care vin îl întreabă cum să arate că și-au schimbat viața. Ioan le spune să împartă hrana și hainele cu cei care duc lipsă, iar celor care strâng taxele le cere să ia doar cât li se cuvine.',
        'Oamenii se întreabă dacă Ioan este Mesia, Mântuitorul pe care Îl așteaptă. Ioan le vorbește despre Cel mai puternic care vine după el. Și Isus este botezat. În timp ce Se roagă, cerul se deschide, Duhul Sfânt coboară peste El ca un porumbel, iar un glas din cer Îl numește Fiul Său iubit.',
      ],
    },
    en: {
      title: 'Jesus Is Baptized in the Jordan',
      paragraphs: [
        'John, the son of Elizabeth and Zechariah, is now grown. In the region around the Jordan, he calls people to turn back to God and baptizes them. They ask how to show that their lives have changed. John tells them to share food and clothing with those in need. He tells tax collectors to take only what they are authorized to collect.',
        'People wonder whether John is the Messiah, the Savior they have been waiting for. John tells them someone greater is coming after him. Jesus too is baptized. As He prays, heaven opens, the Holy Spirit descends on Him like a dove, and a voice from heaven calls Him His beloved Son.',
      ],
    },
  },
  {
    id: 'wilderness-and-galilee',
    chapters: [[4]],
    ro: {
      title: 'Din pustiu în Galileea',
      paragraphs: [
        'După botez, Duhul Sfânt Îl conduce pe Isus în pustiu. Timp de patruzeci de zile, diavolul Îl ispitește. Îi propune să transforme o piatră în pâine, să primească putere asupra împărățiilor lumii dacă i Se închină și să Se arunce de pe templu ca să fie salvat de îngeri. Isus răspunde de fiecare dată cu vorbe din Scriptură.',
        'Întors în Galileea, Isus intră în sinagoga din Nazaret, locul unde oamenii se adună pentru rugăciune. Citește din cartea profetului Isaia despre vestea bună pentru cei săraci și eliberarea celor captivi. Când spune că aceste cuvinte se împlinesc chiar atunci, oamenii se miră. Mai târziu se întorc împotriva Lui. Isus pleacă la Capernaum, unde îi învață pe oameni și vindecă bolnavi.',
      ],
    },
    en: {
      title: 'From the Wilderness to Galilee',
      paragraphs: [
        'After His baptism, the Holy Spirit leads Jesus into the wilderness. For forty days the devil tempts Him. He urges Jesus to turn a stone into bread, offers Him power over the kingdoms of the world in exchange for worship, and challenges Him to jump from the temple so angels will rescue Him. Each time, Jesus answers with words from Scripture.',
        'Back in Galilee, Jesus enters the synagogue in Nazareth, where people gather to pray. He reads from the prophet Isaiah about good news for the poor and freedom for captives. The people marvel when He says those words are coming true that day. Later they turn against Him. Jesus goes to Capernaum, where He teaches and heals the sick.',
      ],
    },
  },
  {
    id: 'jesus-calls-the-fishermen',
    chapters: [[5]],
    ro: {
      title: 'Pescarii care Îl urmează pe Isus',
      paragraphs: [
        'Simon și ceilalți pescari au muncit toată noaptea și s-au întors cu plasele goale. Dimineața, Isus urcă în barca lui Simon ca să le vorbească oamenilor de pe mal. Apoi îi cere să ducă barca la apă adâncă și să arunce din nou plasele. De data aceasta prind atât de mulți pești încât au nevoie de încă o barcă. Simon, Iacov și Ioan lasă totul și Îl urmează pe Isus.',
        'Vestea despre Isus se răspândește. Într-o zi, câțiva oameni aduc pe o targă un bărbat paralizat. Mulțimea le blochează intrarea, așa că îl coboară prin acoperiș. Isus îi iartă păcatele și îl vindecă. Mai târziu, la o masă cu Levi, un om care strânge taxe, Isus explică de ce îi caută pe cei pe care alții îi ocolesc.',
      ],
    },
    en: {
      title: 'The Fishermen Who Follow Jesus',
      paragraphs: [
        'Simon and the other fishermen have worked all night and come back with empty nets. In the morning, Jesus steps into Simon’s boat to speak to the crowd on shore. Then He asks Simon to take the boat into deeper water and lower the nets again. This time they catch so many fish that they need a second boat. Simon, James, and John leave everything behind and follow Jesus.',
        'Word about Jesus spreads. One day several men carry a paralyzed man on a mat to see Him. The crowd blocks the way, so they lower him through the roof. Jesus forgives his sins and heals him. Later, at a meal with a tax collector named Levi, Jesus explains why He seeks out the people others avoid.',
      ],
    },
  },
];

export const overviewTestaments = [
  {
    id: 'oldTestament', code: 'GEN', episodes: oldTestamentEpisodes,
    ro: { book: 'Geneza', part: 'Partea 1 · Începuturile' },
    en: { book: 'Genesis', part: 'Part 1 · The Beginnings' },
  },
  {
    id: 'newTestament', code: 'LUK', episodes: newTestamentEpisodes,
    ro: { book: 'Luca', part: 'Partea 1 · Viața lui Isus' },
    en: { book: 'Luke', part: 'Part 1 · The Life of Jesus' },
  },
] as const;

export type OverviewTestament = (typeof overviewTestaments)[number];

export const overviewEpisodes = overviewTestaments.flatMap(testament =>
  testament.episodes.map((episode, index) => ({ ...episode, testament, index })),
);

export const overviewLabels = {
  ro: {
    title: 'Biblia pe scurt',
    homeDescription: 'Urmărește povestea, pasaj cu pasaj.',
    oldTestament: 'Vechiul Testament',
    newTestament: 'Noul Testament',
    sections: 'Secțiuni',
    choose: 'Alege o parte din Biblie',
    oldDescription: 'De la Creație la profeți',
    newDescription: 'Nașterea lui Isus, minuni și pilde',
    comingSoon: 'În curând, noi episoade',
    open: 'Deschide',
    yourProgress: 'PROGRESUL TĂU',
    percentage: (percent: number) => `${percent}% finalizat`,
    finished: (read: number, total: number) => `${read} / ${total} terminate`,
    readCount: (read: number, total: number) => `${read} / ${total} povești citite`,
    reread: 'Recitește poveștile',
    chapters: (read: number, total: number) => `Capitole citite · ${read}/${total}`,
    listen: 'Ascultă povestea',
    stop: 'Oprește',
    bookmark: 'Adaugă semn de carte',
    removeBookmark: 'Șterge semnul de carte',
    bookmarked: 'Semn de carte',
    start: 'Începe călătoria!',
    resume: 'Continuă călătoria!',
    chooseResume: 'De unde vrei să continui?',
    latest: 'Ultima lectură',
    done: 'Citit',
    storyRead: 'Poveste citită',
    readAgain: 'Recitește',
    current: 'De aici continui',
    progress: (read: number, total: number) => `${read} din ${total}${total % 100 >= 20 || total % 100 === 0 ? ' de' : ''} povești`,
    position: (index: number, total: number) => `Episodul ${index} din ${total}`,
    episodes: 'Episoade',
    readPassage: 'Citește pasajul complet',
    markAndNext: 'Marchează citit și continuă',
    markAndClose: 'Marchează citit',
    next: 'Următorul episod',
    openEpisode: 'Deschide episodul',
    saveExcerpt: 'Salvează paragraful',
  },
  en: {
    title: 'Bible in Brief',
    homeDescription: 'Follow the story, passage by passage.',
    oldTestament: 'Old Testament',
    newTestament: 'New Testament',
    sections: 'Sections',
    choose: 'Choose a part of the Bible',
    oldDescription: 'From Creation to the prophets',
    newDescription: 'The birth of Jesus, miracles and parables',
    comingSoon: 'More episodes coming soon',
    open: 'Open',
    yourProgress: 'YOUR PROGRESS',
    percentage: (percent: number) => `${percent}% complete`,
    finished: (read: number, total: number) => `${read} / ${total} complete`,
    readCount: (read: number, total: number) => `${read} / ${total} stories read`,
    reread: 'Read again',
    chapters: (read: number, total: number) => `Chapters read · ${read}/${total}`,
    listen: 'Listen to the story',
    stop: 'Stop',
    bookmark: 'Bookmark story',
    removeBookmark: 'Remove bookmark',
    bookmarked: 'Bookmarked',
    start: 'Start your journey!',
    resume: 'Continue your journey!',
    chooseResume: 'Where would you like to continue?',
    latest: 'Most recent',
    done: 'Read',
    storyRead: 'Story complete',
    readAgain: 'Read again',
    current: 'Resume here',
    progress: (read: number, total: number) => `${read} of ${total} stories`,
    position: (index: number, total: number) => `Episode ${index} of ${total}`,
    episodes: 'Episodes',
    readPassage: 'Read the full passage',
    markAndNext: 'Mark as read and continue',
    markAndClose: 'Mark as read',
    next: 'Next episode',
    openEpisode: 'Open episode',
    saveExcerpt: 'Save paragraph',
  },
} satisfies Record<Lang, Record<string, string | ((read: number, total: number) => string)>>;

export type OverviewProgress = {
  lastEpisodeId: string | null;
  positions: Partial<Record<OverviewTestament['id'], string>>;
  completedIds: string[];
  chapters: string[];
  bookmarks: string[];
};
export const emptyOverviewProgress: OverviewProgress = { lastEpisodeId: null, positions: {}, completedIds: [], chapters: [], bookmarks: [] };

function readIds(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === 'string'))] : [];
}

export function readOverviewProgress(value: Partial<OverviewProgress> | null | undefined): OverviewProgress {
  const positions: OverviewProgress['positions'] = {};
  const last = getOverviewEpisode(value?.lastEpisodeId ?? null);
  // Earlier versions stored only the most recently opened episode.
  if (last) positions[last.testament.id] = last.id;
  for (const { id, episodes } of overviewTestaments) {
    const saved = value?.positions?.[id];
    if (saved && episodes.some(episode => episode.id === saved)) positions[id] = saved;
  }
  return {
    lastEpisodeId: last?.id ?? null,
    positions,
    completedIds: readIds(value?.completedIds),
    chapters: readIds(value?.chapters),
    bookmarks: readIds(value?.bookmarks),
  };
}

export function getOverviewEpisode(id: string | null) {
  return overviewEpisodes.find(episode => episode.id === id);
}

export function rememberEpisode(progress: OverviewProgress, id: string): OverviewProgress {
  const episode = getOverviewEpisode(id);
  if (!episode) return progress;
  const section = episode.testament.id;
  const saved = progress.positions[section];
  // Revisiting a finished story from the journal should keep the unfinished one in place.
  const keepSaved = saved && !progress.completedIds.includes(saved) && progress.completedIds.includes(id);
  return {
    ...progress,
    lastEpisodeId: id,
    positions: { ...progress.positions, [section]: keepSaved ? saved : id },
  };
}

export function getOverviewResumes(progress: OverviewProgress) {
  const mostRecent = getOverviewEpisode(progress.lastEpisodeId)?.testament;
  const options = [];
  for (const testament of overviewTestaments) {
    const saved = progress.positions[testament.id];
    const done = (episode: OverviewEpisode) => progress.completedIds.includes(episode.id);
    if (!saved && !testament.episodes.some(done)) continue;
    const current = getOverviewEpisode(saved ?? null);
    const next = current && !done(current) ? current
      : overviewEpisodes.find(episode => episode.testament === testament && !done(episode));
    if (!next) continue;
    if (mostRecent === testament) options.unshift(next);
    else options.push(next);
  }
  return options;
}

export function getOverviewPassages(episode: (typeof overviewEpisodes)[number], lang: Lang) {
  const { book } = episode.testament[lang];
  return episode.chapters.map(numbers => ({
    label: `${book} ${numbers[0]}${numbers.length > 1 ? `–${numbers.at(-1)}` : ''}`,
    reference: `${book} ${numbers.join(' · ')}`,
  }));
}
