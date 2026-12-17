import { eveningDevotionalsEn, middayDevotionalsEn, morningDevotionalsEn } from './daily.en';
import { extraEveningRo, extraMiddayRo, extraMorningRo } from './daily.extra';
import { strings, type Lang } from './i18n';

export const momentKinds = ['morning', 'midday', 'evening'] as const;
export type MomentKind = (typeof momentKinds)[number];

export type DailyDevotional = {
  id: string;
  title: string;
  reference: string;
  verse: string;
  takeaway: string;
  question: string;
  prayer: string;
};

export type DailyLog = Record<string, { morning?: boolean; midday?: boolean; evening?: boolean }>;

export const morningDevotionals: DailyDevotional[] = [
  {
    id: 'm1',
    title: 'O zi primită în dar',
    reference: 'Psalmul 118:24',
    verse: 'Aceasta este ziua pe care a făcut-o Domnul: să ne bucurăm și să ne veselim în ea!',
    takeaway: 'Când poporul lui Israel era în pustie, mana cădea proaspătă în fiecare dimineață, exact cât le trebuia pentru ziua aceea. Nici noi nu trebuie să ducem toată săptămâna deodată, ci doar ziua de azi, cu recunoștință.',
    question: 'Pentru ce lucru simplu poți mulțumi chiar acum, la începutul zilei?',
    prayer: 'Doamne, îți mulțumesc pentru dimineața aceasta. Călăuzește-mi pașii și ajută-mă să aduc bunătate în jurul meu. Amin.',
  },
  {
    id: 'm2',
    title: 'Bunătate nouă',
    reference: 'Plângerile lui Ieremia 3:22–23',
    verse: 'Bunătățile Domnului nu s-au sfârșit, îndurările Lui nu sunt la capăt, ci se înnoiesc în fiecare dimineață.',
    takeaway: 'După ce Petru s-a lepădat de Isus, a crezut că totul s-a terminat. Dar într-o dimineață, pe malul mării, Isus l-a așteptat la un foc cald și i-a oferit un nou început. La fel e și dimineața ta de azi.',
    question: 'Ce grijă sau greșeală de ieri poți lăsa în urmă chiar acum?',
    prayer: 'Doamne, îți mulțumesc că mila Ta este nouă azi. Dă-mi o inimă liniștită și deschisă spre ce ai pregătit. Amin.',
  },
  {
    id: 'm3',
    title: 'Pași cu înțelepciune',
    reference: 'Proverbe 3:5–6',
    verse: 'Încrede-te în Domnul din toată inima ta și nu te bizui pe înțelepciunea ta! Recunoaște-L în toate căile tale, și El îți va netezi cărările.',
    takeaway: 'Când tânărul Solomon a devenit rege, putea cere bogăție sau putere, dar a cerut o inimă pricepută. Când ai o alegere grea azi, oprește-te câteva secunde înainte să răspunzi și cere înțelepciune.',
    question: 'În ce lucru de azi ai nevoie de mai multă claritate și răbdare?',
    prayer: 'Doamne, îți încredințez planurile mele de azi. Arată-mi calea bună și păzește-mi gândurile. Amin.',
  },
  {
    id: 'm4',
    title: 'Lumina pe cărare',
    reference: 'Psalmul 119:105',
    verse: 'Cuvântul Tău este o candelă pentru picioarele mele și o lumină pe cărarea mea.',
    takeaway: 'Pe vremea lui David, o candelă mică cu ulei lumina doar doi pași în față pe poteca de noapte. Dumnezeu nu ne arată mereu tot drumul până la capăt, dar ne dă exact lumina pentru pasul următor.',
    question: 'Care este singurul pas bun pe care îl poți face în următoarea oră?',
    prayer: 'Doamne, fii lumina mea astăzi. Ajută-mă să aleg ce este drept și curat în lucrurile mici. Amin.',
  },
  {
    id: 'm5',
    title: 'Curaj și prezență',
    reference: 'Iosua 1:9',
    verse: 'Întărește-te și îmbărbătează-te. Nu te înspăimânta și nu te îngrozi, căci Domnul, Dumnezeul tău, este cu tine în tot ce vei face.',
    takeaway: 'Iosua a auzit aceste cuvinte chiar când avea în față un râu de trecut și un drum necunoscut. Curajul nu înseamnă să nu ai deloc emoții, ci să faci pasul înainte știind că nu ești singur.',
    question: 'Ce lucru amâni de teamă și poți să îl începi azi cu liniște?',
    prayer: 'Doamne, dă-mi curaj și liniște pentru provocările de azi. Amintește-mi că ești alături de mine. Amin.',
  },
  {
    id: 'm6',
    title: 'Un duh blând',
    reference: 'Coloseni 3:12',
    verse: 'Îmbrăcați-vă cu o inimă plină de îndurare, cu bunătate, cu smerenie, cu blândețe, cu îndelungă răbdare.',
    takeaway: 'Într-o zi aglomerată, e ușor să răspunzi scurt unui coleg, unui părinte sau cuiva din trafic. O singură vorbă blândă poate dezamorsa o tensiune și poate schimba complet ziua cuiva.',
    question: 'Cui poți să îi arăți azi mai multă blândețe sau răbdare?',
    prayer: 'Doamne, pune bunătate și răbdare în cuvintele mele de azi. Ajută-mă să fiu un om al păcii. Amin.',
  },
  {
    id: 'm7',
    title: 'Păstorul meu',
    reference: 'Psalmul 23:1–2',
    verse: 'Domnul este Păstorul meu: nu voi duce lipsă de nimic. El mă paște în pășuni verzi și mă duce la ape de odihnă.',
    takeaway: 'David a scris acest psalm știind cum are grijă un păstor de oile lui, căutând ape liniștite unde ele nu se sperie. Chiar și într-o zi plină de alergătură, poți rămâne liniștit știind că cineva veghează asupra ta.',
    question: 'Cum poți păstra azi câteva minute de liniște doar pentru sufletul tău?',
    prayer: 'Doamne, fii Păstorul meu astăzi. Ține-mă aproape de Tine și dă-mi pace în tot ce fac. Amin.',
  },
];

export const middayDevotionals: DailyDevotional[] = [
  {
    id: 'd1',
    title: 'O pauză în mijlocul zilei',
    reference: 'Psalmul 46:10',
    verse: 'Opriți-vă și să știți că Eu sunt Dumnezeu.',
    takeaway: 'Când ucenicii erau în barcă în mijlocul furtunii și se temeau că se scufundă, Isus a rostit un singur cuvânt și vântul s-a oprit. Uneori, liniștea începe în clipa în care te oprești un minut din agitație.',
    question: 'Ce gând te agită acum și poți să îl lași deoparte un minut?',
    prayer: 'Doamne, în mijlocul acestei zile, mă opresc o clipă lângă Tine. Dă-mi limpezime și pace pentru ce urmează. Amin.',
  },
  {
    id: 'd2',
    title: 'Putere pentru restul zilei',
    reference: 'Isaia 40:31',
    verse: 'Cei ce se încred în Domnul își înnoiesc puterea, ei zboară ca vulturii; aleargă și nu obosesc, umblă și nu ostenesc.',
    takeaway: 'Când profetul Ilie a ajuns la capătul puterilor sub un copac în pustie, Dumnezeu nu l-a certat, ci i-a dat odihnă și hrană caldă. Când simți că scade energia la prânz, oprește-te puțin și respiră.',
    question: 'De ce ai cea mai mare nevoie în a doua parte a zilei?',
    prayer: 'Doamne, reînnoiește-mi puterea și răbdarea pentru orele care au rămas din ziua aceasta. Amin.',
  },
  {
    id: 'd3',
    title: 'Cu toată inima',
    reference: 'Coloseni 3:23',
    verse: 'Orice faceți, să faceți din toată inima, ca pentru Domnul, nu ca pentru oameni.',
    takeaway: 'În Evanghelie, un băiat a adus doar cinci pâini și doi pești, dar oferite din inimă au devenit o minune pentru mii de oameni. Chiar și o treabă mică făcută azi cu grijă poate aduce mult bine.',
    question: 'Ce lucru mic poți face azi cu mai multă grijă și liniște?',
    prayer: 'Doamne, ajută-mă să fac munca de azi cu bucurie, cu grijă și fără grabă inutilă. Amin.',
  },
  {
    id: 'd4',
    title: 'Un cuvânt bun',
    reference: 'Proverbe 16:24',
    verse: 'Cuvintele prietenoase sunt ca un fagure de miere, dulci pentru suflet și sănătoase pentru oase.',
    takeaway: 'Când Isus l-a văzut pe Zacheu sus în copac, nu l-a judecat, ci i-a spus pe nume cu blândețe, iar viața lui s-a schimbat în aceeași zi. Un mesaj bun trimis cuiva azi poate ridica o inimă grea.',
    question: 'Cui i-ar prinde bine azi un mesaj sau o vorbă de încurajare?',
    prayer: 'Doamne, ajută-mă ca felul în care vorbesc azi să aducă încurajare și liniște celor din jur. Amin.',
  },
  {
    id: 'd5',
    title: 'Liniște în gânduri',
    reference: 'Isaia 26:3',
    verse: 'Celui cu inima tare, Tu-i chezășuiești pacea; da, pacea, căci se încrede în Tine.',
    takeaway: 'Cât timp Petru a privit la Isus, a pășit pe apă; abia când s-a uitat la valuri a început să se teamă. În mijlocul unei zile pline, pacea vine când îți muți privirea de la griji la Dumnezeu.',
    question: 'Ce situație de azi ar deveni mai ușoară dacă ai privi-o cu calm?',
    prayer: 'Doamne, păzește-mi inima de neliniște și ajută-mă să văd lucrurile cu calm. Amin.',
  },
  {
    id: 'd6',
    title: 'Înțelepciune la pas',
    reference: 'Iacov 1:5',
    verse: 'Dacă vreunuia dintre voi îi lipsește înțelepciunea, s-o ceară de la Dumnezeu, care dă tuturor cu mână largă și fără mustrare.',
    takeaway: 'Neemia a stat înaintea împăratului cu o cerere grea și, înainte să deschidă gura, a spus o rugăciune de două secunde în gând. Când ai de dat un răspuns important azi, ia-ți o clipă de liniște înainte.',
    question: 'Ce decizie din fața ta merită un moment de liniște înainte de răspuns?',
    prayer: 'Doamne, dă-mi înțelepciune și discernământ pentru deciziile de azi. Amin.',
  },
  {
    id: 'd7',
    title: 'Recunoștință la prânz',
    reference: 'Psalmul 103:2',
    verse: 'Binecuvântează, suflete, pe Domnul și nu uita niciuna din binefacerile Lui!',
    takeaway: 'Dintre cei zece oameni vindecați de Isus, doar unul s-a întors să spună „mulțumesc”. E atât de ușor să trecem grăbiți peste binele din ziua noastră; oprește-te azi ca să îl observi.',
    question: 'Care a fost cel mai frumos moment al zilei tale până acum?',
    prayer: 'Doamne, îți mulțumesc pentru binele pe care l-am primit deja astăzi. Rămâi cu mine și în orele următoare. Amin.',
  },
];

export const eveningDevotionals: DailyDevotional[] = [
  {
    id: 'e1',
    title: 'Odihnă în pace',
    reference: 'Psalmul 4:8',
    verse: 'Eu mă culc și adorm în pace, căci numai Tu, Doamne, îmi dai liniște deplină în locuința mea.',
    takeaway: 'David a scris aceste rânduri într-o perioadă în care avea motive reale de teamă, dar a ales să se culce cu inima liniștită. Ce nu s-a rezolvat azi poate rămâne în grija lui Dumnezeu până mâine.',
    question: 'Ce grijă a zilei de azi ești gata să o lași jos în seara asta?',
    prayer: 'Doamne, îți mulțumesc pentru ziua care a trecut. Liniștește-mi mintea și dă-mi un somn odihnitor. Amin.',
  },
  {
    id: 'e2',
    title: 'Pacea care păzește inima',
    reference: 'Filipeni 4:6–7',
    verse: 'Nu vă îngrijorați de nimic; ci, în orice lucru, aduceți cererile voastre la cunoștința lui Dumnezeu, prin rugăciuni și cereri, cu mulțumiri.',
    takeaway: 'Pavel a scris această scrisoare plină de pace chiar din închisoare. Liniștea adevărată nu apare doar când totul merge perfect, ci când îi spui sincer lui Dumnezeu ce porți în inimă.',
    question: 'Care este lucrul bun din ziua de azi pentru care vrei să mulțumești?',
    prayer: 'Doamne, îți las în mână toate gândurile care mă apasă. Mulțumesc pentru binele din ziua de azi. Amin.',
  },
  {
    id: 'e3',
    title: 'Odihnă pentru suflet',
    reference: 'Matei 11:28',
    verse: 'Veniți la Mine, toți cei trudiți și împovărați, și Eu vă voi da odihnă.',
    takeaway: 'În casa din Betania, Marta alerga îngrijorată cu multe treburi, iar Maria s-a așezat liniștită să asculte. Seara este momentul să lași lista de treburi jos și să te odihnești.',
    question: 'Ce anume te-a obosit cel mai mult azi și vrei să lași în grija Lui?',
    prayer: 'Doamne, vin la Tine așa cum sunt la finalul acestei zile. Refă-mi puterile și umple-mi inima de pace. Amin.',
  },
  {
    id: 'e4',
    title: 'Sub ocrotire',
    reference: 'Psalmul 91:1–2',
    verse: 'Cel ce stă sub ocrotirea Celui Preaînalt și se odihnește la umbra Celui Atotputernic zice despre Domnul: „El este locul meu de scăpare.”',
    takeaway: 'Așa cum un copil adoarme liniștit când știe că părintele e în cameră, poți închide telefonul în seara asta cu gândul că ești păzit. Nu zgomotul știrilor are ultimul cuvânt, ci pacea lui Dumnezeu.',
    question: 'Pe cine vrei să porți într-un gând bun de rugăciune în seara asta?',
    prayer: 'Doamne, ocrotește-mă în noaptea aceasta, pe mine și pe cei dragi mie. Mulțumesc că veghezi asupra noastră. Amin.',
  },
  {
    id: 'e5',
    title: 'Recunoștință simplă',
    reference: '1 Tesaloniceni 5:18',
    verse: 'Mulțumiți lui Dumnezeu pentru toate lucrurile.',
    takeaway: 'Înainte de a înmulți pâinile, Isus a luat puținul care era acolo și a mulțumit. Recunoștința nu așteaptă zile perfecte; ea descoperă darurile mici din fiecare seară.',
    question: 'Ce dar mic din ziua de azi a trecut aproape neobservat?',
    prayer: 'Doamne, îți mulțumesc pentru darurile mici și mari din ziua aceasta. Binecuvântează odihna mea. Amin.',
  },
  {
    id: 'e6',
    title: 'Aproape de tine',
    reference: 'Psalmul 139:3',
    verse: 'Tu știi când umblu și când mă culc, și cunoști toate căile mele.',
    takeaway: 'Când Iacov a adormit singur pe o piatră în pustie, a visat o scară spre cer și a înțeles că Dumnezeu era deja în locul acela. Nu ești niciodată singur, nici măcar în cele mai tăcute seri.',
    question: 'Cum ai rezuma ziua de azi într-un singur cuvânt sincer?',
    prayer: 'Doamne, Tu cunoști inima mea mai bine decât mine. Rămâi aproape de mine în noaptea aceasta. Amin.',
  },
  {
    id: 'e7',
    title: 'Liniște pentru mâine',
    reference: 'Matei 6:34',
    verse: 'Nu vă îngrijorați dar de ziua de mâine; căci ziua de mâine se va îngrijora de ea însăși.',
    takeaway: 'Isus le-a arătat oamenilor păsările cerului și crinii de pe câmp ca să le amintească cine are grijă de ei. Ziua de azi s-a încheiat; mâine vei primi putere proaspătă pentru ce va veni.',
    question: 'Ce gând despre ziua de mâine poți să îl amâni cu pace până dimineață?',
    prayer: 'Doamne, îți încredințez ziua de mâine. Ajută-mă să adorm cu sufletul împăcat. Amin.',
  },
];

morningDevotionals.push(...extraMorningRo);
middayDevotionals.push(...extraMiddayRo);
eveningDevotionals.push(...extraEveningRo);

export const allDevotionals: DailyDevotional[] = [
  ...morningDevotionals,
  ...middayDevotionals,
  ...eveningDevotionals,
];

export function getDevotionalById(id: string, lang: Lang = 'ro'): DailyDevotional | undefined {
  const pool = lang === 'en'
    ? [...morningDevotionalsEn, ...middayDevotionalsEn, ...eveningDevotionalsEn]
    : allDevotionals;
  return pool.find((item) => item.id === id);
}

export function getDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const dayStartHour = 5;

// A Tova day runs from 05:00 until 04:59, so a moment after midnight still belongs to the evening before.
// The returned date is noon of that day; use it for dates only, never for the current period.
export function getTovaDay(date = new Date()): Date {
  const offset = date.getHours() < dayStartHour ? -1 : 0;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset, 12);
}

export function getTovaDayKey(date = new Date()): string {
  return getDateKey(getTovaDay(date));
}

export function getCurrentPeriod(date = new Date()): MomentKind {
  const hour = date.getHours();
  if (hour >= dayStartHour && hour < 12) return 'morning';
  if (hour >= 12 && hour < 18) return 'midday';
  return 'evening';
}

export function isEveningNow(date = new Date()): boolean {
  return getCurrentPeriod(date) === 'evening';
}

export function getGreeting(date = new Date()): string {
  const period = getCurrentPeriod(date);
  if (period === 'morning') return 'Bună dimineața';
  if (period === 'midday') return 'Bună ziua';
  return 'Bună seara';
}

const dailyRotationStart = Date.UTC(2025, 11, 31);

export function getDailyRotationIndex(date: Date, length: number) {
  // Measure local calendar dates in UTC so daylight saving time cannot shift the rotation.
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const index = Math.floor((day - dailyRotationStart) / 86_400_000);
  return ((index % length) + length) % length;
}

export function getDailyVerseRotation(lang: Lang) {
  const morning = lang === 'en' ? morningDevotionalsEn : morningDevotionals;
  return {
    start: dailyRotationStart,
    verses: morning.map(({ verse, reference }) => ({ verse, reference })),
  };
}

export function getDailyDevotional(kind: MomentKind, lang: Lang = 'ro', date = new Date()): DailyDevotional {
  const list = lang === 'en'
    ? (kind === 'morning' ? morningDevotionalsEn : kind === 'midday' ? middayDevotionalsEn : eveningDevotionalsEn)
    : (kind === 'morning' ? morningDevotionals : kind === 'midday' ? middayDevotionals : eveningDevotionals);
  return list[getDailyRotationIndex(date, list.length)];
}

export function getWeekDays(lang: Lang = 'ro', date = new Date()) {
  const todayKey = getDateKey(date);
  const mondayOffset = (date.getDay() + 6) % 7;
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - mondayOffset);
  return strings[lang].dayLabels.map((label, idx) => {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + idx);
    const key = getDateKey(d);
    return { key, label, date: d, isToday: key === todayKey };
  });
}
