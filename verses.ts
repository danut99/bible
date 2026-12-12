import type { Lang } from './i18n';
import { feedItemsEn } from './verses.en';

export type FeedCategory = 'character' | 'miracle' | 'parable' | 'verse';

export type ScrollBackdrop =
  | 'dawn' | 'trail' | 'homeMorning' | 'homeDay' | 'homeNight'
  | 'firstLight' | 'darkShore' | 'shore' | 'storybookShore' | 'dryLand' | 'thirdDay'
  | 'plants' | 'sun' | 'night' | 'creatures' | 'people';

export type FeedItem = {
  id: string;
  category: FeedCategory;
  title?: string;
  subtitle?: string;
  reference: string;
  body: string;
  thought: string;
  backdrop: ScrollBackdrop;
};

export const categoryFilters: { id: FeedCategory; label: string }[] = [
  { id: 'character', label: 'Personaje' },
  { id: 'miracle', label: 'Minuni' },
  { id: 'parable', label: 'Pilde' },
  { id: 'verse', label: 'Versete' },
];

export const feedItems: FeedItem[] = [
  // Personaje (10 figuri esențiale, în ordine cronologică)
  {
    id: 'c1',
    category: 'character',
    title: 'Noe',
    subtitle: 'Încredere chiar și înainte să cadă ploaia',
    reference: 'Geneza 6:8–9 · 9:13',
    body: 'Într-o lume plină de zgomot și răutate, Noe a ales să rămână un om drept și să asculte de Dumnezeu. A construit o arcă uriașă pe uscat, chiar când nimeni nu înțelegea de ce o face. La finalul potopului, curcubeul de pe cer i-a rămas semn al credincioșiei lui Dumnezeu.',
    thought: 'Merită să faci ce e bine, chiar și atunci când ești singurul care o face.',
    backdrop: 'dryLand',
  },
  {
    id: 'c2',
    category: 'character',
    title: 'Avraam',
    subtitle: 'Pasul curajos spre un drum necunoscut',
    reference: 'Geneza 12:1–4 · 15:5',
    body: 'Dumnezeu l-a chemat pe Avraam să își lase casa și să pornească spre un loc pe care nu îl văzuse încă. Într-o noapte senină, i-a arătat stelele și i-a promis o familie mare. Chiar dacă a avut și momente de așteptare lungă, Avraam a rămas cunoscut ca prietenul lui Dumnezeu.',
    thought: 'Nu trebuie să vezi tot drumul ca să faci primul pas cu încredere.',
    backdrop: 'night',
  },
  {
    id: 'c3',
    category: 'character',
    title: 'Iosif',
    subtitle: 'Din groapă spre iertare',
    reference: 'Geneza 37 · 50:20',
    body: 'Trădat chiar de frații lui și vândut departe de casă, Iosif a trecut prin nedreptate și închisoare fără să își piardă credința. Ani mai târziu, când a ajuns să conducă Egiptul, și-a salvat și și-a iertat familia, spunând că Dumnezeu a întors răul în bine.',
    thought: 'Dumnezeu poate scrie un capitol bun chiar și după o poveste grea.',
    backdrop: 'homeDay',
  },
  {
    id: 'c4',
    category: 'character',
    title: 'Moise',
    subtitle: 'Păstorul care a adus libertate',
    reference: 'Exodul 3:10–12 · 14:21',
    body: 'Moise credea că nu e potrivit și că nu știe să vorbească bine, dar Dumnezeu i-a răspuns simplu: „Eu voi fi cu tine”. A condus un întreg popor din robie spre libertate, prin Marea Roșie și prin pustie, primind pe munte cele Zece Porunci.',
    thought: 'Când simți că nu ești suficient, puterea nu vine doar de la tine.',
    backdrop: 'thirdDay',
  },
  {
    id: 'c5',
    category: 'character',
    title: 'Rut',
    subtitle: 'Loialitate care schimbă generații',
    reference: 'Rut 1:16–17',
    body: 'După ce și-a pierdut soțul, Rut putea să se întoarcă ușor la viața ei de dinainte. A ales însă să rămână lângă soacra ei, Naomi, cu dragoste și grijă. Credincioșia ei simplă a adus-o chiar în familia din care s-a născut regele David.',
    thought: 'Bunătatea tăcută și loialitatea au ecou mult mai departe decât ne imaginăm.',
    backdrop: 'plants',
  },
  {
    id: 'c6',
    category: 'character',
    title: 'David',
    subtitle: 'Păstorul cu inimă sinceră',
    reference: '1 Samuel 16:7 · Psalmul 23',
    body: 'Cel mai mic dintre frați, obișnuit să aibă grijă de oi pe dealuri, David a ajuns regele lui Israel. Nu a fost un om fără greșeli, dar a avut mereu o inimă sinceră înaintea lui Dumnezeu și ne-a lăsat cele mai frumoase rugăciuni și cântări din cartea Psalmilor.',
    thought: 'Oamenii privesc la exterior, dar Dumnezeu privește direct la inimă.',
    backdrop: 'trail',
  },
  {
    id: 'c7',
    category: 'character',
    title: 'Daniel',
    subtitle: 'Curaj liniștit în fiecare zi',
    reference: 'Daniel 6:10–22',
    body: 'Departe de țara lui, Daniel a rămas un om cinstit și s-a rugat zilnic cu fereastra deschisă, chiar și când legea i-a interzis acest lucru. Aruncat în groapa cu lei, a fost păzit în mod minunat, arătând că fidelitatea din lucrurile mici dă curaj în cele mari.',
    thought: 'Obiceiul tău liniștit de fiecare zi îți dă putere când vin vremuri grele.',
    backdrop: 'homeNight',
  },
  {
    id: 'c8',
    category: 'character',
    title: 'Maria',
    subtitle: 'Inima smerită care a spus „da”',
    reference: 'Luca 1:28–38',
    body: 'O tânără simplă din Nazaret a primit cea mai neașteptată veste din istorie: avea să fie mama lui Isus. Deși nu înțelegea tot ce avea să urmeze, a răspuns cu liniște și încredere: „Fie-mi după cuvântul Tău”.',
    thought: 'Dumnezeu alege adesea oameni simpli cu inimi deschise.',
    backdrop: 'homeMorning',
  },
  {
    id: 'c9',
    category: 'character',
    title: 'Simon Petru',
    subtitle: 'Pescarul care a primit un nou început',
    reference: 'Luca 5:1–11',
    body: 'Petru era genul de om sincer, care vorbea înainte să se gândească și se arunca cu toată inima. După o noapte lungă în care nu prinsese nimic, L-a întâlnit pe Isus pe mal. Chiar dacă a mai greșit pe drum, a rămas mereu aproape și a devenit unul dintre stâlpii primilor creștini.',
    thought: 'Nu trebuie să fii perfect ca Dumnezeu să te cheme lângă El.',
    backdrop: 'storybookShore',
  },
  {
    id: 'c10',
    category: 'character',
    title: 'Pavel',
    subtitle: 'Viața schimbată pe drumul Damascului',
    reference: 'Fapte 9:1–18 · Filipeni 4:7',
    body: 'La început, Pavel era cel mai aprig împotrivitor al creștinilor. Într-o zi, pe drumul spre Damasc, o lumină din cer și o întâlnire cu Isus i-au schimbat complet direcția. A călătorit mii de kilometri și a scris scrisori pline de speranță care ne încurajează și azi.',
    thought: 'Nimeni nu este prea departe ca să primească un nou început.',
    backdrop: 'sun',
  },

  // Minuni (10)
  {
    id: 'm_sc1',
    category: 'miracle',
    title: 'Pescuitul minunat',
    reference: 'Luca 5:1–11',
    body: 'Petru muncise toată noaptea pe apă și se întorsese cu mrejele goale, obosit și dezamăgit. La îndemnul lui Isus, a mai încercat o dată în larg. De data asta au prins atât de mult pește încât abia au putut trage bărcile la mal.',
    thought: 'Uneori bucuria apare chiar atunci când credeai că ai încercat degeaba.',
    backdrop: 'creatures',
  },
  {
    id: 'm_sc2',
    category: 'miracle',
    title: 'Nunta din Cana',
    reference: 'Ioan 2:1–11',
    body: 'La o nuntă veselă de familie s-a terminat vinul prea devreme, ceea ce ar fi stricat toată sărbătoarea. Fără să facă zarvă, Isus a prefăcut apa din șase vase de piatră în cel mai bun vin, salvând bucuria mirilor.',
    thought: 'Lui Dumnezeu îi pasă și de momentele mici și frumoase din viața ta.',
    backdrop: 'homeDay',
  },
  {
    id: 'm_sc3',
    category: 'miracle',
    title: 'Potolirea furtunii',
    reference: 'Marcu 4:35–41',
    body: 'Pe lac s-a stârnit o furtună puternică, iar valurile intrau în barcă. Ucenicii s-au speriat și L-au trezit pe Isus. El s-a ridicat, a vorbit vântului și mării cu calm, și într-o clipă totul s-a făcut din nou liniște.',
    thought: 'Oricât de mare ar părea agitația de azi, nu ești singur în barcă.',
    backdrop: 'darkShore',
  },
  {
    id: 'm_sc4',
    category: 'miracle',
    title: 'Cinci pâini și doi pești',
    reference: 'Ioan 6:1–13',
    body: 'Pe un deal plin de oameni flămânzi, un copil a adus tot ce avea la el: cinci pâini și doi pești. Isus a mulțumit pentru puținul acela și a început să împartă. Toți s-au săturat și au mai rămas coșuri pline.',
    thought: 'Când oferi din inimă ce ai, Dumnezeu poate face mult mai mult decât crezi.',
    backdrop: 'creatures',
  },
  {
    id: 'm_sc5',
    category: 'miracle',
    title: 'Vindecarea lui Bartimeu',
    reference: 'Marcu 10:46–52',
    body: 'Bartimeu stătea pe marginea drumului fără să poată vedea, iar mulțimea îi spunea să tacă atunci când L-a strigat pe Isus. Isus însă s-a oprit, l-a chemat aproape și l-a întrebat cu blândețe ce își dorește. În clipa aceea, a văzut din nou lumina.',
    thought: 'Niciun strigăt sincer nu se pierde în zgomotul lumii.',
    backdrop: 'sun',
  },
  {
    id: 'm_sc6',
    category: 'miracle',
    title: 'Umblarea pe apă',
    reference: 'Matei 14:25–31',
    body: 'În mijlocul nopții, pe marea agitată, ucenicii L-au văzut pe Isus venind spre ei pe apă. Petru a pășit curajos spre El, dar când s-a uitat la valuri a început să se scufunde. Imediat, Isus a întins mâna și l-a prins.',
    thought: 'Chiar și atunci când îți pierzi curajul pe drum, mâna Lui e întinsă spre tine.',
    backdrop: 'night',
  },
  {
    id: 'm_sc7',
    category: 'miracle',
    title: 'Prietenul coborât prin acoperiș',
    reference: 'Marcu 2:1–12',
    body: 'Patru prieteni au adus un om paralizat la casa unde era Isus, dar nu puteau intra de mulțime. Nu au renunțat: au urcat pe acoperiș și l-au coborât chiar înaintea lui Isus. Văzând credința lor, Isus l-a iertat și l-a vindecat pe loc.',
    thought: 'Prietenii adevărați te poartă spre lumină atunci când tu nu mai poți merge singur.',
    backdrop: 'people',
  },
  {
    id: 'm_sc8',
    category: 'miracle',
    title: 'Fiica lui Iair',
    reference: 'Marcu 5:35–42',
    body: 'Un tată disperat L-a rugat pe Isus să vină la fetița lui grav bolnavă. Pe drum a primit vestea cea mai grea, dar Isus i-a spus blând: „Nu te teme, crede numai”. A luat-o pe fetiță de mână și a ridicat-o vie, spre uimirea tuturor.',
    thought: 'Acolo unde oamenii spun că e prea târziu, Dumnezeu încă poate lucra.',
    backdrop: 'homeMorning',
  },
  {
    id: 'm_sc9',
    category: 'miracle',
    title: 'Cei zece leproși',
    reference: 'Luca 17:11–19',
    body: 'Zece oameni izolați de boală au strigat de departe după ajutor, iar Isus i-a vindecat pe toți pe drum. Dintre toți, unul singur s-a întors cu bucurie să îi mulțumească din inimă.',
    thought: 'Recunoștința transformă un dar primit într-o întâlnire adevărată cu Dumnezeu.',
    backdrop: 'trail',
  },
  {
    id: 'm_sc10',
    category: 'miracle',
    title: 'Învierea lui Lazăr',
    reference: 'Ioan 11:35–44',
    body: 'Când prietenul Său Lazăr a murit, Isus a plâns alături de surorile lui, Marta și Maria. Apoi, în fața mormântului, L-a chemat pe nume cu voce tare, iar Lazăr a ieșit afară viu, aducând speranță într-o zi de durere.',
    thought: 'Dumnezeu nu rămâne rece la lacrimile tale; El plânge cu tine și aduce viață.',
    backdrop: 'sun',
  },

  // Pilde (10)
  {
    id: 'p1',
    category: 'parable',
    title: 'Oaia pierdută',
    reference: 'Luca 15:3–7',
    body: 'Imaginează-ți un păstor care are o sută de oi și vede că una lipsește. Nu spune „lasă, am destule”, ci pleacă s-o caute prin văi până o găsește, o ia cu drag pe umeri și se bucură cu toți prietenii când ajunge acasă.',
    thought: 'Pentru Dumnezeu contezi tu, personal, nu doar ca parte dintr-o mulțime.',
    backdrop: 'dawn',
  },
  {
    id: 'p2',
    category: 'parable',
    title: 'Fiul risipitor',
    reference: 'Luca 15:11–24',
    body: 'Un băiat pleacă departe de casă, risipește tot ce avea și rămâne singur. Când își face curaj să se întoarcă, temându-se de ce va spune tatăl lui, tatăl îl zărește de departe, aleargă spre el și îl strânge în brațe cu bucurie.',
    thought: 'Oricât de departe ai simți că ai ajuns, drumul spre casă rămâne deschis.',
    backdrop: 'people',
  },
  {
    id: 'p3',
    category: 'parable',
    title: 'Samariteanul milostiv',
    reference: 'Luca 10:25–37',
    body: 'Un om rănit pe marginea drumului a fost ocolit de cei care se grăbeau. Doar un străin s-a oprit, și-a făcut timp, i-a îngrijit rănile și l-a dus la adăpost. Așa ne-a arătat Isus cum arată iubirea adevărată.',
    thought: 'Un gest bun făcut la timp spune mai mult decât o mie de cuvinte frumoase.',
    backdrop: 'trail',
  },
  {
    id: 'p4',
    category: 'parable',
    title: 'Mărgăritarul de mare preț',
    reference: 'Matei 13:45–46',
    body: 'Un negustor căuta de ani buni pietre frumoase. În ziua în care a găsit un mărgăritar cu adevărat rar, a vândut cu bucurie tot ce avea ca să îl păstreze. Când găsești ce îți împlinește cu adevărat inima, restul devine ușor.',
    thought: 'Liniștea sufletului valorează mai mult decât lucrurile după care alergăm zilnic.',
    backdrop: 'storybookShore',
  },
  {
    id: 'p5',
    category: 'parable',
    title: 'Casa zidită pe stâncă',
    reference: 'Matei 7:24–27',
    body: 'Două case arată la fel într-o zi senină, dar una e pusă pe nisip și alta pe stâncă. Abia când vin ploaia și vântul se vede diferența. Când îți așezi viața pe lucruri bune și curate, furtunile nu te doboară.',
    thought: 'Pașii mici și buni de azi îți dau stabilitate în zilele grele.',
    backdrop: 'dryLand',
  },
  {
    id: 'p6',
    category: 'parable',
    title: 'Semănătorul',
    reference: 'Matei 13:3–9',
    body: 'Un semănător aruncă semințe pe drum, printre pietre, printre spini și pe pământ bun. Doar acolo unde pământul e curat și pregătit, sămânța prinde rădăcini și aduce rod bogat.',
    thought: 'Fă-ți puțin loc liniștit în inimă ca lucrurile bune să poată crește.',
    backdrop: 'plants',
  },
  {
    id: 'p7',
    category: 'parable',
    title: 'Grăuntele de muștar',
    reference: 'Matei 13:31–32',
    body: 'Grăuntele de muștar este una dintre cele mai mici semințe, abia îl vezi în palmă. Dar odată plantat, crește atât de mare încât păsările cerului vin să își facă cuib în ramurile lui.',
    thought: 'Nu subestima niciodată un început mic făcut cu credință.',
    backdrop: 'homeDay',
  },
  {
    id: 'p8',
    category: 'parable',
    title: 'Moneda pierdută',
    reference: 'Luca 15:8–10',
    body: 'O femeie pierde o singură monedă prin casă. Aprinde imediat lampa, mătură cu grijă fiecare colț și caută până o găsește, apoi își cheamă vecinele să se bucure împreună cu ea.',
    thought: 'Ești căutat și iubit cu o grijă care nu obosește.',
    backdrop: 'night',
  },
  {
    id: 'p9',
    category: 'parable',
    title: 'Talanții încredințați',
    reference: 'Matei 25:14–23',
    body: 'Un stăpân pleacă la drum și le lasă slujitorilor lui daruri diferite pe care să le folosească cu înțelepciune. Cei care au lucrat cu curaj și grijă au adus rod și au auzit: „Bine, rob bun și credincios”.',
    thought: 'Nu contează cât ai primit față de alții, ci ce faci cu darul tău.',
    backdrop: 'sun',
  },
  {
    id: 'p10',
    category: 'parable',
    title: 'Comoara din țarină',
    reference: 'Matei 13:44',
    body: 'Un om care lucra pe un câmp dă peste o comoară ascunsă. Plin de bucurie, merge și vinde tot ce avea ca să cumpere acel ogor. Adevărata bucurie te face să lași ușor în urmă lucrurile fără valoare.',
    thought: 'Când descoperi dragostea lui Dumnezeu, inima ta găsește în sfârșit odihnă.',
    backdrop: 'dawn',
  },

  // Versete (10)
  {
    id: 'v1',
    category: 'verse',
    reference: 'Ioan 14:27',
    body: '„Vă las pacea, vă dau pacea Mea. Să nu vi se tulbure inima, nici să nu se înspăimânte.”',
    thought: 'Poți purta pacea cu tine chiar și într-o zi agitată.',
    backdrop: 'shore',
  },
  {
    id: 'v2',
    category: 'verse',
    reference: 'Isaia 41:10',
    body: '„Nu te teme, căci Eu sunt cu tine; nu te uita cu îngrijorare, căci Eu sunt Dumnezeul tău.”',
    thought: 'Nu trebuie să duci singur ce ai pe umeri astăzi.',
    backdrop: 'sun',
  },
  {
    id: 'v3',
    category: 'verse',
    reference: 'Iacov 1:17',
    body: '„Orice ni se dă bun și orice dar desăvârșit este de sus, coborând de la Tatăl luminilor.”',
    thought: 'Oprește-te o clipă și bucură-te de un dar simplu din ziua ta.',
    backdrop: 'firstLight',
  },
  {
    id: 'v4',
    category: 'verse',
    reference: 'Psalmul 62:1',
    body: '„Da, numai în Dumnezeu mi se încrede sufletul; de la El îmi vine ajutorul.”',
    thought: 'Când mintea aleargă în toate părțile, aici găsești liniște.',
    backdrop: 'night',
  },
  {
    id: 'v5',
    category: 'verse',
    reference: '1 Petru 5:7',
    body: '„Aruncați asupra Lui toate îngrijorările voastre, căci El Însuși îngrijește de voi.”',
    thought: 'Nicio grijă nu e prea mică ca să o lași în mâna Lui.',
    backdrop: 'plants',
  },
  {
    id: 'v6',
    category: 'verse',
    reference: 'Coloseni 3:15',
    body: '„Pacea lui Hristos, la care ați fost chemați, să stăpânească în inimile voastre; și fiți recunoscători.”',
    thought: 'Recunoștința schimbă imediat felul în care privești ziua.',
    backdrop: 'creatures',
  },
  {
    id: 'v7',
    category: 'verse',
    reference: 'Psalmul 34:18',
    body: '„Domnul este aproape de cei cu inima înfrântă și mântuiește pe cei cu duhul zdrobit.”',
    thought: 'În zilele grele, Dumnezeu nu e departe, ci chiar lângă tine.',
    backdrop: 'homeNight',
  },
  {
    id: 'v8',
    category: 'verse',
    reference: 'Romani 8:28',
    body: '„Toate lucrurile lucrează împreună spre binele celor ce iubesc pe Dumnezeu.”',
    thought: 'Chiar și piesele pe care nu le înțelegi acum își vor găsi rostul.',
    backdrop: 'dawn',
  },
  {
    id: 'v9',
    category: 'verse',
    reference: 'Matei 5:14',
    body: '„Voi sunteți lumina lumii. O cetate așezată pe un munte nu poate să rămână ascunsă.”',
    thought: 'Un singur gest cald de azi poate lumina ziua cuiva.',
    backdrop: 'sun',
  },
  {
    id: 'v10',
    category: 'verse',
    reference: 'Proverbe 17:17',
    body: '„Prietenul adevărat iubește oricând, și în nenorocire ajunge ca un frate.”',
    thought: 'Gândește-te la un prieten drag și trimite-i un gând bun astăzi.',
    backdrop: 'people',
  },
];

export function getFeedItems(lang: Lang = 'ro'): FeedItem[] {
  return lang === 'en' ? feedItemsEn : feedItems;
}

export function getFeedItemById(id: string, lang: Lang = 'ro'): FeedItem | undefined {
  return getFeedItems(lang).find((item) => item.id === id);
}
