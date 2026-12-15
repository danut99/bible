import type { Lang } from './i18n';

type Question = [prompt: string, correct: string, other: string, another: string];
type Quiz = { questions: Question[]; reflection: string };

export const lessonQuizzes: Record<string, Record<Lang, Quiz>> = {
  p1: {
    ro: {
      questions: [
        ['Ce a făcut păstorul când a observat că lipsește o oaie?', 'A plecat s-o caute.', 'A așteptat să se întoarcă singură.', 'A chemat prietenii la masă.'],
        ['Cum a reacționat când a găsit-o?', 'A luat-o în brațe și s-a bucurat.', 'A grăbit-o să ajungă singură acasă.', 'A plecat înaintea ei.'],
        ['Ce ne arată alegerea păstorului?', 'Fiecare persoană contează, chiar și într-un grup mare.', 'Grija contează mai ales pentru cei care stau aproape.', 'Cel mai bine e să observi problema și apoi să aștepți.'],
      ],
      reflection: 'Cum poți arăta unui copil care pare uitat de ceilalți că este important pentru tine?',
    },
    en: {
      questions: [
        ['What did the shepherd do when he noticed a sheep was missing?', 'He went looking for it.', 'He waited for it to come back on its own.', 'He invited his friends over.'],
        ['How did he respond when he found it?', 'He carried it home and rejoiced.', 'He hurried it along on its own.', 'He went home ahead of it.'],
        ['What does the shepherd’s choice show?', 'Each person matters, even in a big group.', 'It matters most to care for people who stay close.', 'The best thing is to notice a problem and then wait.'],
      ],
      reflection: 'How could you show a child who seems left out that they matter to you?',
    },
  },
  p2: {
    ro: {
      questions: [
        ['De ce i-a fost greu fiului să se întoarcă?', 'Se temea de ce va spune tatăl lui.', 'Nu mai știa drumul spre casă.', 'Tatăl îi spusese să aștepte.'],
        ['Ce a făcut tatăl când l-a văzut?', 'A alergat să-l îmbrățișeze.', 'A așteptat în casă să audă explicația.', 'A trecut mai departe.'],
        ['Ce ne arată întoarcerea fiului?', 'Poți recunoaște o greșeală și poți face un pas spre împăcare.', 'E mai ușor să aștepți până uită toată lumea.', 'Ai nevoie de o explicație perfectă înainte să te întorci.'],
        ['Cum primești un prieten care vine sincer să-și ceară iertare?', 'Îl ascult și îi dau ocazia să repare ce s-a întâmplat.', 'Îi amintesc de greșeală ori de câte ori îl văd.', 'Îi cer să dovedească imediat că nu va mai greși niciodată.'],
      ],
      reflection: 'Ce ai putea spune când vrei să faci primul pas spre împăcare cu cineva?',
    },
    en: {
      questions: [
        ['Why was it hard for the son to return?', 'He was afraid of what his father might say.', 'He had forgotten the way home.', 'His father had told him to wait.'],
        ['What did the father do when he saw him?', 'He ran to hug him.', 'He waited inside to hear an explanation.', 'He walked past him.'],
        ['What does the son’s return show?', 'You can admit a mistake and take a step toward making peace.', 'It is easier to wait until everyone forgets.', 'You need a perfect explanation before you can go back.'],
        ['How could you welcome a friend who sincerely says they are sorry?', 'Listen and give them a chance to make things right.', 'Bring up the mistake every time you see them.', 'Ask them to prove they will never make a mistake again.'],
      ],
      reflection: 'What could you say to take the first step toward making peace with someone?',
    },
  },
  p3: {
    ro: {
      questions: [
        ['Cine s-a oprit lângă omul rănit?', 'Un samaritean.', 'Primul om care a trecut pe drum.', 'Omul care îl însoțea.'],
        ['Ce a însemnat ajutorul lui?', 'A făcut ceva concret pentru omul rănit.', 'I-a spus doar unde ar putea găsi ajutor.', 'A așteptat să vină cineva cunoscut.'],
        ['De ce este important că samariteanul era un străin?', 'Poți avea grijă de cineva chiar dacă nu îl cunoști.', 'Ar trebui să ajuți doar dacă nu cunoști pe nimeni în jur.', 'Un străin poate ajuta numai dacă i se cere.'],
        ['Ce alegi dacă un coleg scapă toate caietele?', 'Mă opresc și îl ajut să le adune.', 'Îi spun că ar trebui să fie mai atent.', 'Aștept să le adune cineva din grupul lui.'],
        ['Ce contează mai mult în această pildă?', 'Ce faci când cineva are nevoie de tine.', 'Cât de frumos poți explica ce ai fi făcut.', 'Cât de bine cunoști persoana care are nevoie.'],
      ],
      reflection: 'Descrie un gest mic pe care îl poți face săptămâna asta pentru cineva care are nevoie de ajutor.',
    },
    en: {
      questions: [
        ['Who stopped beside the injured man?', 'A Samaritan.', 'The first person walking by.', 'The man travelling with him.'],
        ['What did his help involve?', 'He did something practical for the injured man.', 'He only told him where he might find help.', 'He waited for someone he knew.'],
        ['Why does it matter that the Samaritan was a stranger?', 'You can care for someone even if you do not know them.', 'You should help only if there are no familiar people around.', 'A stranger can help only after being asked.'],
        ['What would you do if a classmate dropped all their notebooks?', 'Stop and help to pick them up.', 'Tell them they should be more careful.', 'Wait for someone in their group to do it.'],
        ['What matters most in this parable?', 'What you do when someone needs you.', 'How well you can explain what you would have done.', 'How well you know the person who needs help.'],
      ],
      reflection: 'Describe a small thing you could do this week for someone who needs help.',
    },
  },
  p5: {
    ro: {
      questions: [
        ['Pe ce și-a construit casa omul înțelept?', 'Pe stâncă.', 'Pe nisip.', 'Pe pământul cel mai moale.'],
        ['Ce a scos la iveală furtuna?', 'Cât de tare era temelia fiecărei case.', 'Care casă arăta mai frumos.', 'Care om locuia mai aproape de drum.'],
        ['Cum îți poți face și tu o „temelie” bună?', 'Practic lucrurile bune des, chiar și când sunt mici.', 'Aștept să apară o problemă mare și învăț atunci.', 'Fac un lucru bun o singură dată și mă opresc.'],
      ],
      reflection: 'Care este un obicei bun, mic, pe care ai putea să-l exersezi în fiecare zi?',
    },
    en: {
      questions: [
        ['What did the wise builder build on?', 'Rock.', 'Sand.', 'The softest soil.'],
        ['What did the storm reveal?', 'How strong each house’s foundation was.', 'Which house looked nicer.', 'Which builder lived nearer the road.'],
        ['How could you build a strong foundation of your own?', 'Practise doing good often, even in small ways.', 'Wait for a big problem and learn only then.', 'Do one good thing once and stop there.'],
      ],
      reflection: 'What small, good habit could you practise every day?',
    },
  },
  p6: {
    ro: {
      questions: [
        ['Ce împrăștia semănătorul?', 'Semințe.', 'Pietre.', 'Frunze.'],
        ['De ce au crescut diferit semințele?', 'Au căzut în locuri diferite.', 'Semănătorul le-a adunat în fiecare dimineață.', 'Doar câteva au fost aruncate la început.'],
        ['Ce putem învăța din imaginea pământului bun?', 'O idee bună are nevoie de atenție și de timp ca să crească.', 'E de ajuns să auzim o idee o singură dată.', 'Lucrurile bune cresc mai bine când facem cât mai multe deodată.'],
        ['Ce e asemănător cu a avea grijă de o sămânță?', 'Încerc din nou să pun în practică un sfat bun.', 'Uit sfatul dacă rezultatul nu vine în aceeași zi.', 'Repet sfatul altora înainte să-l încerc eu.'],
      ],
      reflection: 'Alege un lucru bun pe care l-ai auzit recent. Cum i-ai putea face loc în ziua ta?',
    },
    en: {
      questions: [
        ['What was the sower scattering?', 'Seeds.', 'Stones.', 'Leaves.'],
        ['Why did the seeds grow differently?', 'They landed in different places.', 'The sower gathered them up every morning.', 'Only a few were scattered at first.'],
        ['What can the good soil teach us?', 'A good idea needs attention and time to grow.', 'Hearing a good idea once is enough.', 'Good things grow better when we do as much as possible at once.'],
        ['What is like taking care of a seed?', 'Trying again to put a good piece of advice into practice.', 'Forgetting the advice if it does not work on the same day.', 'Repeating the advice to others before trying it yourself.'],
      ],
      reflection: 'Think of something good you heard recently. How could you make room for it in your day?',
    },
  },
  p7: {
    ro: {
      questions: [
        ['Cum începe povestea grăuntelui de muștar?', 'Cu o sămânță foarte mică.', 'Cu un copac deja înalt.', 'Cu o pasăre care își face cuib.'],
        ['Ce se schimbă în timp?', 'Sămânța crește și face loc și pentru alții.', 'Sămânța rămâne mică și ascunsă pentru totdeauna.', 'Creșterea se oprește când sămânța răsare.'],
        ['Ce alegi dacă un gest bun pare prea mic?', 'Îl fac și îi dau timp să aibă urmări.', 'Îl amân până îl pot face într-un mod spectaculos.', 'Îl fac doar dacă știu cine mă va vedea.'],
      ],
      reflection: 'Ce lucru bun ai putea începe azi, chiar dacă primul pas e foarte mic?',
    },
    en: {
      questions: [
        ['How does the story of the mustard seed begin?', 'With a very tiny seed.', 'With a tree that is already tall.', 'With a bird building a nest.'],
        ['What changes over time?', 'The seed grows and makes room for others.', 'The seed stays small and hidden forever.', 'It stops growing as soon as it sprouts.'],
        ['What can you do if a kind act seems too small?', 'Do it and give it time to make a difference.', 'Put it off until you can do it in a spectacular way.', 'Do it only if you know who will see it.'],
      ],
      reflection: 'What good thing could you start today, even if the first step is very small?',
    },
  },
  p9: {
    ro: {
      questions: [
        ['Ce a făcut slujitorul care s-a temut?', 'A ascuns ce i se încredințase.', 'A împărțit ce primise cu ceilalți.', 'A învățat de la ceilalți cum să-l folosească.'],
        ['Ce au făcut ceilalți slujitori?', 'Au folosit ce primiseră.', 'Au așteptat să primească toți aceeași sumă.', 'Au lăsat lucrurile neatinse.'],
        ['Care este o idee pe care o putem lua din pildă?', 'Contează să faci ceva bun cu ceea ce ai primit.', 'Contează să ai din prima mai mult decât ceilalți.', 'Contează mai ales să te ferești de orice greșeală.'],
        ['Ce poți face cu o abilitate pe care abia o descoperi?', 'O exersez și caut un mod de a ajuta pe cineva cu ea.', 'O ascund până devin cel mai bun.', 'O folosesc doar dacă ceilalți o laudă.'],
      ],
      reflection: 'La ce lucru te pricepi sau ai vrea să te pricepi mai bine? Cum l-ai putea folosi pentru cineva?',
    },
    en: {
      questions: [
        ['What did the servant who was afraid do?', 'He hid what had been entrusted to him.', 'He shared it with the other servants.', 'He learned from the others how to use it.'],
        ['What did the other servants do?', 'They put what they received to use.', 'They waited until everyone received the same amount.', 'They left everything untouched.'],
        ['What is one idea we can take from this parable?', 'It matters what good you do with what you receive.', 'It matters that you start with more than everyone else.', 'It matters most to avoid every possible mistake.'],
        ['What could you do with a skill you are just discovering?', 'Practise it and find a way to help someone with it.', 'Hide it until you become the best.', 'Use it only if other people praise you.'],
      ],
      reflection: 'What are you good at, or what would you like to get better at? How could you use it to help someone?',
    },
  },
  p12: {
    ro: {
      questions: [
        ['Ce i se întâmplă slujitorului la început?', 'I se iartă o datorie mare.', 'Primește o datorie mai mare.', 'I se cere să încaseze o datorie pentru stăpân.'],
        ['Cum se poartă cu omul care îi datora lui ceva?', 'Îi cere în continuare să plătească, fără milă.', 'Îi oferă aceeași iertare pe care o primise.', 'Îl întreabă întâi dacă are nevoie de ajutor.'],
        ['De unde vine nedreptatea în pildă?', 'Slujitorul cere pentru el o înțelegere pe care nu o oferă altuia.', 'Cei doi au cerut iertare în momente diferite.', 'Cei doi îi datorau bani aceleiași persoane.'],
        ['Ce răspuns se potrivește cu învățătura?', 'Îmi amintesc când am primit iertare și încerc să fac loc împăcării.', 'Îi cer celuilalt ceva mai greu decât mi s-a cerut mie.', 'Spun că iert doar dacă nimeni nu află că am greșit și eu.'],
      ],
      reflection: 'Când te-a ajutat cineva să repari o greșeală? Cum te-a făcut să te simți?',
    },
    en: {
      questions: [
        ['What happens to the servant at the start?', 'A large debt of his is forgiven.', 'He is given an even larger debt.', 'He is asked to collect a debt for his master.'],
        ['How does he treat the person who owes him something?', 'He keeps demanding payment without mercy.', 'He offers the same forgiveness he received.', 'He first asks whether the person needs help.'],
        ['What makes his actions unfair?', 'He asks for kindness himself that he will not offer to someone else.', 'The two people ask for forgiveness at different times.', 'The two people owe money to the same person.'],
        ['What response fits the lesson?', 'Remember when I was forgiven and try to make room for peace.', 'Ask for something harder than what was asked of me.', 'Say I forgive only if nobody learns I made a mistake too.'],
      ],
      reflection: 'When has someone helped you make things right after a mistake? How did it make you feel?',
    },
  },
  c1: {
    ro: {
      questions: [
        ['Ce a ales Noe într-o lume în care era greu să facă binele?', 'Să asculte de Dumnezeu și să rămână drept.', 'Să aștepte să se schimbe cei din jur.', 'Să facă ce făceau toți ca să fie acceptat.'],
        ['Ce a construit Noe înainte de potop?', 'O arcă.', 'Un pod peste apă.', 'Un adăpost pe un munte.'],
        ['Ce i-a rămas lui Noe ca semn la final?', 'Curcubeul.', 'O corabie mai mare.', 'Ploaia care a continuat.'],
        ['Ce ai putea face dacă ceilalți se poartă urât cu un coleg?', 'Îl tratez cu respect și îi cer ajutor unui adult dacă e nevoie.', 'Aștept să văd dacă ceilalți se poartă mai bine mâine.', 'Fac la fel ca grupul ca să nu ies în evidență.'],
      ],
      reflection: 'Când ți-a fost greu să faci ce credeai că e bine? Ce te-ar ajuta data viitoare?',
    },
    en: {
      questions: [
        ['What did Noah choose when doing good was hard?', 'To listen to God and keep doing what was right.', 'To wait for the people around him to change.', 'To copy everyone else so he would fit in.'],
        ['What did Noah build before the flood?', 'An ark.', 'A bridge across the water.', 'A shelter on a mountain.'],
        ['What sign did Noah have at the end?', 'The rainbow.', 'A bigger boat.', 'Rain that carried on.'],
        ['What could you do if others are unkind to a classmate?', 'Treat them with respect and get help from an adult if needed.', 'Wait to see if everyone is kinder tomorrow.', 'Copy the group so you do not stand out.'],
      ],
      reflection: 'When was it hard for you to do what you thought was right? What could help next time?',
    },
  },
  c5: {
    ro: {
      questions: [
        ['Ce a ales Rut în relația cu Naomi?', 'Să-i rămână aproape când îi era greu.', 'Să aștepte până când Naomi nu mai avea nevoie de sprijin.', 'Să se vadă cu ea doar în zilele ușoare.'],
        ['Ce calitate a dovedit alegerea ei?', 'Loialitate.', 'Dorința de a impresiona.', 'Graba de a ajunge prima.'],
        ['Cum poți arăta loialitate unui prieten?', 'Îi sunt aproape și îl ascult când trece printr-o zi grea.', 'Îi promit mereu lucruri pe care nu am timp să le fac.', 'Îl sun doar când am eu nevoie de ajutor.'],
      ],
      reflection: 'Cine ți-a fost aproape într-o zi grea? Cum ai putea să fii și tu aproape de cineva?',
    },
    en: {
      questions: [
        ['What did Ruth choose to do for Naomi?', 'Stay by her side when things were hard.', 'Wait until Naomi no longer needed support.', 'See her only on easy days.'],
        ['What quality did her choice show?', 'Loyalty.', 'Wanting to impress people.', 'Hurrying to be first.'],
        ['How could you show loyalty to a friend?', 'Stay close and listen on a hard day.', 'Keep promising things you do not have time to do.', 'Call them only when you need help.'],
      ],
      reflection: 'Who stayed close to you on a hard day? How could you be there for someone else?',
    },
  },
  m_sc4: {
    ro: {
      questions: [
        ['Ce hrană era disponibilă la început?', 'Cinci pâini și doi pești.', 'Două pâini și cinci pești.', 'Câte un coș întreg pentru fiecare om.'],
        ['Ce au ales să facă cu ce aveau?', 'Au pus hrana la dispoziția celor adunați.', 'Au păstrat totul pentru drumul de întoarcere.', 'Au așteptat să vină altcineva cu hrană.'],
        ['Ce putem învăța despre un dar mic?', 'Poate face o diferență când îl oferi cu drag.', 'Merită oferit doar dacă rezolvă toată problema.', 'Contează mai ales când ceilalți văd cine l-a adus.'],
        ['Ce faci dacă ai puțin de oferit cuiva?', 'Mă gândesc ce aș putea împărți în siguranță și cu bucurie.', 'Renunț, pentru că ajutorul trebuie să fie mare.', 'Ofer doar dacă mi se promite ceva în schimb.'],
      ],
      reflection: 'Ce ai putea împărți, din ceea ce ai deja, cu cineva care ar avea nevoie?',
    },
    en: {
      questions: [
        ['What food was available at first?', 'Five loaves and two fish.', 'Two loaves and five fish.', 'A full basket for every person.'],
        ['What did they choose to do with what they had?', 'They made the food available to the people gathered there.', 'They saved it all for the journey home.', 'They waited for someone else to bring food.'],
        ['What can this story teach us about a small gift?', 'It can make a difference when you give it with care.', 'It is worth giving only if it solves the whole problem.', 'It matters most when others can see who brought it.'],
        ['What could you do if you have only a little to offer?', 'Think about what you can share safely and gladly.', 'Give up because help has to be big.', 'Give only if someone promises you something in return.'],
      ],
      reflection: 'What could you share from what you already have with someone who might need it?',
    },
  },
  m_sc9: {
    ro: {
      questions: [
        ['Câți dintre cei vindecați s-au întors să mulțumească?', 'Unul.', 'Toți zece.', 'Niciunul.'],
        ['Ce a făcut omul întors?', 'I-a mulțumit lui Isus.', 'Le-a spus celorlalți să aștepte.', 'A cerut să primească mai mult.'],
        ['Ce ne ajută să facem recunoștința?', 'Să observăm binele primit și să-l recunoaștem.', 'Să cerem mereu încă un dar.', 'Să așteptăm să ne amintească cineva ce am primit.'],
      ],
      reflection: 'Pentru ce lucru primit azi ai vrea să îi mulțumești cuiva? Ce i-ai spune?',
    },
    en: {
      questions: [
        ['How many of the people who were healed returned to say thanks?', 'One.', 'All ten.', 'None.'],
        ['What did the person who came back do?', 'He thanked Jesus.', 'He told the others to wait.', 'He asked to receive more.'],
        ['What does gratitude help us to do?', 'Notice and acknowledge the good we receive.', 'Keep asking for one more gift.', 'Wait for someone to remind us what we received.'],
      ],
      reflection: 'What is something you received today that you would like to thank someone for? What would you say?',
    },
  },
};
