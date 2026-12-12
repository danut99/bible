import type { Lang, strings } from './i18n';

type MoodMoment = {
  devotionalId: string;
  explanation: Record<Lang, string>;
  prayer: Record<Lang, string>;
};

const moodMoments = {
  stressed: [
    {
      devotionalId: 'd5',
      explanation: {
        ro: 'Când grijile îți ocupă mintea, poți să-I spui lui Dumnezeu ce te apasă. Versetul leagă pacea de încrederea că El îți poartă de grijă.',
        en: 'When worries fill your mind, you can tell God what is weighing on you. This verse connects peace with trusting that He cares for you.',
      },
      prayer: {
        ro: 'Doamne, Îți încredințez grijile care mă apasă. Liniștește-mi gândurile și ajută-mă să fac un singur pas, cu răbdare și cu încredere că ești alături de mine. Amin.',
        en: 'Lord, I place the worries weighing on me in Your hands. Quiet my thoughts and help me take one step with patience and trust that You are beside me. Amen.',
      },
    },
    {
      devotionalId: 'e2',
      explanation: {
        ro: 'Pavel te încurajează să vorbești cu Dumnezeu chiar despre lucrurile care te neliniștesc. Poți începe cu o grijă anume și cu un lucru pentru care vrei să mulțumești.',
        en: 'Paul encourages you to talk to God about the very things that worry you. You can start with one specific concern and one thing you want to give thanks for.',
      },
      prayer: {
        ro: 'Doamne, Îți spun ce mă neliniștește astăzi. Primește rugăciunea mea și ajută-mă să văd și binele din ziua asta, chiar dacă acum grijile par mari. Amin.',
        en: 'Lord, I bring You what is troubling me today. Hear my prayer and help me notice the good in this day, even while my worries feel big. Amen.',
      },
    },
    {
      devotionalId: 'e7',
      explanation: {
        ro: 'Isus te îndeamnă să te ocupi de ceea ce ai de făcut azi. Dacă gândurile fug spre mâine, poți reveni la singurul lucru pe care îl poți face acum.',
        en: 'Jesus invites you to deal with what is in front of you today. When your mind races ahead to tomorrow, you can come back to the one thing you can do right now.',
      },
      prayer: {
        ro: 'Doamne, mintea mea aleargă spre ziua de mâine. Ajută-mă să mă ocup cu răbdare de ce am în față acum și să las restul în grija Ta. Amin.',
        en: 'Lord, my mind is racing toward tomorrow. Help me give patient attention to what is in front of me now and leave the rest in Your care. Amen.',
      },
    },
  ],
  tired: [
    {
      devotionalId: 'e3',
      explanation: {
        ro: 'Isus îi cheamă la El pe cei obosiți și împovărați. Poți veni la El cu tot ce ai pe umeri și poți lua o pauză chiar dacă mai ai lucruri de făcut.',
        en: 'Jesus invites people who are tired and carrying heavy burdens to come to Him. You can bring Him what is weighing you down and take a break even when there is more to do.',
      },
      prayer: {
        ro: 'Doamne, vin la Tine cu toată oboseala mea. Dă-mi pace să las treburile neterminate în grija Ta și ajută-mă să primesc odihna de care am nevoie. Amin.',
        en: 'Lord, I come to You feeling worn out. Give me peace to leave unfinished things in Your care and help me receive the rest I need. Amen.',
      },
    },
    {
      devotionalId: 'e1',
      explanation: {
        ro: 'Psalmistul se poate culca în pace pentru că se încrede în ocrotirea lui Dumnezeu. Și tu poți lăsa treburile neterminate deoparte când vine vremea odihnei.',
        en: 'The psalmist can lie down in peace because he trusts in God’s care. You can set unfinished tasks aside when it is time to rest.',
      },
      prayer: {
        ro: 'Doamne, Îți las în grijă ce a rămas neterminat. Liniștește-mi gândurile și ajută-mă să mă odihnesc cu încredere că Tu veghezi asupra mea și a celor dragi. Amin.',
        en: 'Lord, I leave what is unfinished in Your care. Quiet my thoughts and help me rest, trusting that You are watching over me and the people I love. Amen.',
      },
    },
    {
      devotionalId: 'd2',
      explanation: {
        ro: 'Isaia spune că Dumnezeu le dă putere celor care își pun nădejdea în El. Când puterile îți scad, poți să-I spui de ce ai nevoie și să primești ajutor.',
        en: 'Isaiah says that God renews the strength of those who put their hope in Him. When your energy runs low, you can tell Him what you need and accept help.',
      },
      prayer: {
        ro: 'Doamne, simt că mi s-au împuținat puterile. Ajută-mă să-mi recunosc oboseala, să primesc sprijin când am nevoie și să fac următorul pas în ritmul pe care îl pot duce. Amin.',
        en: 'Lord, I feel my strength running low. Help me acknowledge how tired I am, accept support when I need it, and take my next step at a pace I can manage. Amen.',
      },
    },
  ],
  lonely: [
    {
      devotionalId: 'm5',
      explanation: {
        ro: 'Dumnezeu îi spune lui Iosua că va fi cu el oriunde merge. Când te simți singur, îți poți aminti că Dumnezeu rămâne aproape și că Îi poți spune ce simți.',
        en: 'God tells Joshua that He will be with him wherever he goes. When you feel lonely, you can remember that God stays close and that you can tell Him how you feel.',
      },
      prayer: {
        ro: 'Doamne, în clipa asta mă simt singur. Rămâi aproape de mine și dă-mi curaj să caut pe cineva cu care să pot vorbi deschis. Mulțumesc că mă asculți. Amin.',
        en: 'Lord, I feel alone right now. Stay close to me and give me the courage to reach out to someone I can talk to honestly. Thank You for hearing me. Amen.',
      },
    },
    {
      devotionalId: 'e6',
      explanation: {
        ro: 'Psalmistul spune că Dumnezeu îi cunoaște până și mersul și odihna. Când te simți nevăzut, îți poți aminti că pentru Dumnezeu contează și lucrurile obișnuite din ziua ta.',
        en: 'The psalmist says that God knows even when he walks and when he rests. When you feel unseen, remember that even the ordinary parts of your day matter to God.',
      },
      prayer: {
        ro: 'Doamne, Tu știi cum mi-a fost ziua. Primește și lucrurile pe care încă nu știu cum să le spun. Ajută-mă să simt că sunt ascultat și înțeles. Amin.',
        en: 'Lord, You know what my day has been like. Hear even the things I do not yet know how to say. Help me feel heard and understood. Amen.',
      },
    },
    {
      devotionalId: 'm7',
      explanation: {
        ro: 'Psalmul Îl descrie pe Dumnezeu ca pe un păstor care rămâne lângă turma lui și o duce la odihnă. Imaginea aceasta îți poate aminti că ai pe Cineva care îți poartă de grijă.',
        en: 'The psalm pictures God as a shepherd who stays with his flock and leads it to rest. That picture can remind you that Someone is there to care for you.',
      },
      prayer: {
        ro: 'Doamne, fii aproape de mine în clipa asta. Condu-mă spre un loc de liniște și ajută-mă să primesc grija Ta și bunătatea celor care se apropie de mine. Amin.',
        en: 'Lord, stay close to me right now. Lead me to a place of quiet and help me receive Your care and the kindness of people who reach out to me. Amen.',
      },
    },
  ],
  decision: [
    {
      devotionalId: 'd6',
      explanation: {
        ro: 'Iacov te încurajează să-I ceri lui Dumnezeu înțelepciune când ai de luat o decizie grea. Poți să-I spui ce te pune pe gânduri și să-I ceri să te ajute să vezi ce contează.',
        en: 'James encourages you to ask God for wisdom when you face a hard decision. You can tell Him what you are weighing and ask Him to help you see what matters.',
      },
      prayer: {
        ro: 'Doamne, dă-mi înțelepciune pentru alegerea din fața mea. Ajută-mă să ascult cu răbdare, să cântăresc ce contează și să fac următorul pas cu pace. Amin.',
        en: 'Lord, give me wisdom for the choice in front of me. Help me listen patiently, weigh what matters, and take the next step with a peaceful heart. Amen.',
      },
    },
    {
      devotionalId: 'm3',
      explanation: {
        ro: 'Proverbele te îndeamnă să-L cauți pe Dumnezeu pe drumul pe care îl alegi. Înainte să hotărăști, poți întreba dacă alegerea ta se potrivește cu lucrurile pe care le prețuiești.',
        en: 'Proverbs urges you to seek God as you choose a path. Before deciding, you can ask whether your choice fits what you know to be worth holding on to.',
      },
      prayer: {
        ro: 'Doamne, Îți încredințez opțiunile din fața mea. Ajută-mă să caut ce este drept, să ascult un sfat bun și să aleg cu o inimă liniștită. Amin.',
        en: 'Lord, I place the options before me in Your hands. Help me look for what is right, listen to wise advice, and make my choice with a calm heart. Amen.',
      },
    },
    {
      devotionalId: 'm4',
      explanation: {
        ro: 'O candelă luminează locul unde urmează să calci. Când ai o alegere de făcut, poți căuta în Scriptură ceva care să te călăuzească la următorul pas.',
        en: 'A lamp lights the ground where you are about to step. When you have a choice to make, you can look to Scripture for guidance on your next step.',
      },
      prayer: {
        ro: 'Doamne, arată-mi următorul pas bun. Ajută-mă să primesc îndrumare din Cuvântul Tău și să merg mai departe cu răbdare, chiar dacă încă am multe întrebări. Amin.',
        en: 'Lord, show me the next good step. Help me receive guidance from Your Word and move forward patiently, even while I still have many questions. Amen.',
      },
    },
  ],
  grateful: [
    {
      devotionalId: 'd7',
      explanation: {
        ro: 'Psalmul te invită să-ți aduci aminte de binele pe care l-ai primit. Poți numi un lucru concret din ziua de azi și să-I mulțumești lui Dumnezeu pentru el.',
        en: 'This psalm invites you to remember the good you have received. You can name one specific thing from today and thank God for it.',
      },
      prayer: {
        ro: 'Doamne, Îți mulțumesc pentru binele pe care l-am primit azi și pentru oamenii care mi-au fost aproape. Ajută-mă să țin minte aceste daruri și să dau mai departe din ele. Amin.',
        en: 'Lord, thank You for the good I received today and for the people who showed up for me. Help me remember these gifts and share them with others. Amen.',
      },
    },
    {
      devotionalId: 'm1',
      explanation: {
        ro: 'Psalmul vorbește despre ziua de azi ca despre un dar. Poți să te bucuri de un lucru simplu din ea, cum ar fi o conversație bună sau o clipă de liniște.',
        en: 'The psalm speaks of today as a gift. You can enjoy one simple thing in it, like a good conversation or a moment of quiet.',
      },
      prayer: {
        ro: 'Doamne, Îți mulțumesc pentru ziua aceasta. Ajută-mă să mă bucur de lucrurile simple și să împart cu cineva din binele pe care l-am primit astăzi. Amin.',
        en: 'Lord, thank You for this day. Help me enjoy the simple things and share with someone else a little of the good I have received today. Amen.',
      },
    },
    {
      devotionalId: 'e5',
      explanation: {
        ro: 'Pavel te invită să cauți motive de mulțumire în orice împrejurare. Într-o zi grea, poate fi de ajuns să-ți amintești un gest bun sau un moment care ți-a adus pace.',
        en: 'Paul invites you to find reasons for thanks in any circumstance. On a hard day, it may be enough to remember one kind gesture or a moment that brought you peace.',
      },
      prayer: {
        ro: 'Doamne, Îți mulțumesc pentru sprijinul primit azi, chiar și în lucrurile mici. Ajută-mă să văd bunătatea din jur și să o duc mai departe. Amin.',
        en: 'Lord, thank You for the support I received today, even in small things. Help me see the kindness around me and pass it on to someone else. Amen.',
      },
    },
  ],
} satisfies Record<keyof typeof strings.ro.moods, [MoodMoment, ...MoodMoment[]]>;

export type Mood = keyof typeof moodMoments;
export const moods = Object.keys(moodMoments) as Mood[];

export function getMoodMoment(mood: Mood, dateKey: string): MoodMoment {
  const variants = moodMoments[mood];
  const day = Math.floor(Date.parse(dateKey) / 86_400_000);
  const index = ((day % variants.length) + variants.length) % variants.length;
  return variants[index];
}
