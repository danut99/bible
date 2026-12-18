import type { Lang } from './i18n';

// [prompt, correct answer, wrong answer, wrong answer]
export type OverviewQuestion = readonly [string, string, string, string];

export const overviewQuizzes: Record<string, Record<Lang, readonly [OverviewQuestion, OverviewQuestion]>> = {
  'creation-and-eden': {
    ro: [
      ['Ce face Dumnezeu în ziua a șaptea?', 'Se odihnește și binecuvântează ziua', 'Sădește o grădină nouă', 'Trimite ploaie pe pământ'],
      ['De ce o creează Dumnezeu pe Eva?', 'Omul are nevoie de un însoțitor', 'Grădina are nevoie de mai mulți lucrători', 'Animalele au nevoie de un păstor'],
    ],
    en: [
      ['What does God do on the seventh day?', 'He rests and blesses the day', 'He plants a new garden', 'He sends rain on the earth'],
      ['Why does God make Eve?', 'The man needs a companion', 'The garden needs more workers', 'The animals need a shepherd'],
    ],
  },
  'outside-eden': {
    ro: [
      ['Ce face Adam când Dumnezeu îl întreabă ce s-a întâmplat?', 'Dă vina pe Eva', 'Dă vina pe șarpe', 'Spune că n-a mâncat nimic'],
      ['Ce îi dă Dumnezeu lui Cain ca să-l apere?', 'Un semn pus asupra lui', 'O sabie ascuțită', 'Un cort în pustiu'],
    ],
    en: [
      ['What does Adam do when God asks what happened?', 'He blames Eve', 'He blames the serpent', 'He says he ate nothing'],
      ['What does God give Cain to protect him?', 'A mark placed on him', 'A sharp sword', 'A tent in the wilderness'],
    ],
  },
  'noah-and-babel': {
    ro: [
      ['Care este semnul promisiunii lui Dumnezeu după potop?', 'Curcubeul de pe cer', 'Un porumbel alb', 'O stea nouă pe cer'],
      ['Ce face Dumnezeu când oamenii zidesc turnul?', 'Le încurcă limbile', 'Trimite un potop peste cetate', 'Dărâmă turnul cu un cutremur'],
    ],
    en: [
      ['What is the sign of God’s promise after the flood?', 'The rainbow in the sky', 'A white dove', 'A new star in the sky'],
      ['What does God do when the people build the tower?', 'He confuses their languages', 'He sends a flood on the city', 'He topples the tower with an earthquake'],
    ],
  },
  'abram-leaves-haran': {
    ro: [
      ['Cu cine pleacă Avram din Haran?', 'Cu soția lui, Sarai, și cu nepotul său, Lot', 'Cu tatăl și cu frații lui', 'Cu fiii lui, Isaac și Ismael'],
      ['Ce face Avram când păstorii se ceartă pentru pășuni?', 'Îl lasă pe Lot să aleagă primul', 'Îl trimite pe Lot înapoi în Haran', 'Alege el cel mai bun pământ'],
    ],
    en: [
      ['Who leaves Haran with Abram?', 'His wife Sarai and his nephew Lot', 'His father and his brothers', 'His sons Isaac and Ishmael'],
      ['What does Abram do when the herdsmen argue over land?', 'He lets Lot choose first', 'He sends Lot back to Haran', 'He takes the best land himself'],
    ],
  },
  'abraham-covenant': {
    ro: [
      ['Ce îi cere Dumnezeu lui Avram să numere?', 'Stelele de pe cer', 'Oile din turmă', 'Copacii din câmpie'],
      ['Ce nume noi le dă Dumnezeu lui Avram și lui Sarai?', 'Avraam și Sara', 'Israel și Rahela', 'Isaac și Rebeca'],
    ],
    en: [
      ['What does God ask Abram to count?', 'The stars in the sky', 'The sheep in his flock', 'The trees on the plain'],
      ['What new names does God give Abram and Sarai?', 'Abraham and Sarah', 'Israel and Rachel', 'Isaac and Rebekah'],
    ],
  },
  'visitors-at-mamre': {
    ro: [
      ['Ce face Sara când aude că va avea un fiu?', 'Râde în sine', 'Iese să le mulțumească', 'Plânge de teamă'],
      ['Ce face Avraam când află că Sodoma va fi judecată?', 'Se roagă lui Dumnezeu pentru cetăți', 'Aleargă singur să-l avertizeze pe Lot', 'Își mută corturile departe'],
    ],
    en: [
      ['What does Sarah do when she hears she will have a son?', 'She laughs to herself', 'She runs out to thank them', 'She cries out in fear'],
      ['What does Abraham do when he learns Sodom will be judged?', 'He pleads with God for the cities', 'He hurries off alone to warn Lot', 'He moves his tents far away'],
    ],
  },
  'isaac-and-the-test': {
    ro: [
      ['Ce face Dumnezeu când aude plânsul lui Ismael în pustiu?', 'Îi deschide Agarei ochii spre o fântână', 'Trimite ploaie din cer', 'Trimite un păstor cu apă'],
      ['Ce îi răspunde Avraam lui Isaac când întreabă unde este mielul?', 'Dumnezeu Se va îngriji', 'Vom găsi unul pe drum', 'Îl aduc slujitorii mai târziu'],
    ],
    en: [
      ['What does God do when He hears Ishmael crying in the wilderness?', 'He opens Hagar’s eyes to a well', 'He sends rain from the sky', 'He sends a shepherd with water'],
      ['What does Abraham answer when Isaac asks where the lamb is?', 'God will provide', 'We will find one on the way', 'The servants will bring it later'],
    ],
  },
  'rebekah-at-the-well': {
    ro: [
      ['De ce își trimite Avraam slujitorul cel mai vechi la rudele lui?', 'Ca să găsească o soție pentru Isaac', 'Ca să cumpere un mormânt pentru Sara', 'Ca să le spună că Sara a murit'],
      ['Ce semn Îi cere slujitorul lui Dumnezeu la fântână?', 'Fata să-i dea apă lui și cămilelor', 'Fata să vină la fântână cu fratele ei', 'Fata să-i aducă pâine și fructe'],
    ],
    en: [
      ['Why does Abraham send his oldest servant to his relatives?', 'To find a wife for Isaac', 'To buy a grave for Sarah', 'To tell them that Sarah has died'],
      ['What sign does the servant ask God for at the well?', 'The girl will water him and his camels', 'The girl will come with her brother', 'The girl will bring him bread and fruit'],
    ],
  },
  'esau-and-jacob': {
    ro: [
      ['Pentru ce își vinde Esau dreptul de întâi născut?', 'Pentru o strachină de linte', 'Pentru un arc nou de vânătoare', 'Pentru o turmă de oi'],
      ['Ce face Isaac când păstorii se ceartă cu ai lui pentru fântâni?', 'Se mută și sapă alte fântâni', 'Se luptă cu ei pentru fântâni', 'Le cere bani pentru apă'],
    ],
    en: [
      ['What does Esau sell his birthright for?', 'A bowl of stew', 'A new hunting bow', 'A flock of sheep'],
      ['What does Isaac do when the herdsmen quarrel over wells?', 'He moves on and digs other wells', 'He fights them for the wells', 'He makes them pay for the water'],
    ],
  },
  'jacob-at-bethel': {
    ro: [
      ['Cum îl ajută Rebeca pe Iacov să primească binecuvântarea?', 'Îl îmbracă în hainele lui Esau', 'Îl ascunde în cortul ei', 'Îi dă arcul lui Esau'],
      ['Ce visează Iacov când doarme cu capul pe o piatră?', 'O scară până la cer, cu îngeri', 'Un râu care curge din cer', 'Stele care i se închină'],
    ],
    en: [
      ['How does Rebekah help Jacob get the blessing?', 'She dresses him in Esau’s clothes', 'She hides him in her tent', 'She gives him Esau’s bow'],
      ['What does Jacob dream with his head on a stone?', 'A stairway to heaven, with angels', 'A river flowing down from heaven', 'Stars bowing down to him'],
    ],
  },
  'jacob-and-laban': {
    ro: [
      ['Pe cine i-o dă Laban lui Iacov în noaptea nunții?', 'Pe Lea, sora mai mare', 'Pe Rahela, sora mai mică', 'O slujitoare din casa lui'],
      ['Cum îl apără Dumnezeu pe Iacov când Laban îl ajunge din urmă?', 'Îl avertizează pe Laban în vis', 'Trimite o furtună peste Laban', 'Îl ascunde pe Iacov într-o peșteră'],
    ],
    en: [
      ['Who does Laban give Jacob on the wedding night?', 'Leah, the older sister', 'Rachel, the younger sister', 'A servant from his house'],
      ['How does God protect Jacob when Laban catches up with him?', 'He warns Laban in a dream', 'He sends a storm against Laban', 'He hides Jacob in a cave'],
    ],
  },
  'jacob-becomes-israel': {
    ro: [
      ['Ce nume nou primește Iacov după lupta din timpul nopții?', 'Israel', 'Avraam', 'Beniamin'],
      ['Cum îl întâmpină Esau pe Iacov a doua zi?', 'Aleargă la el și îl îmbrățișează', 'Vine să se lupte cu el', 'Refuză să-i vorbească'],
    ],
    en: [
      ['What new name does Jacob receive after wrestling all night?', 'Israel', 'Abraham', 'Benjamin'],
      ['How does Esau greet Jacob the next day?', 'He runs to meet him and hugs him', 'He comes to fight against him', 'He refuses to speak to him'],
    ],
  },
  'joseph-and-his-brothers': {
    ro: [
      ['Ce visează Iosif despre snopii fraților lui?', 'Se pleacă înaintea snopului său', 'Ard într-un foc mare', 'Sunt împrăștiați de vânt'],
      ['Ce îi arată frații tatălui lor după ce îl vând pe Iosif?', 'Haina lui înmuiată în sânge', 'Banii primiți de la negustori', 'O scrisoare de la Iosif'],
    ],
    en: [
      ['What does Joseph dream about his brothers’ sheaves?', 'They bow down to his sheaf', 'They burn up in a great fire', 'They are scattered by the wind'],
      ['What do the brothers show their father after selling Joseph?', 'His robe dipped in blood', 'The money from the traders', 'A letter from Joseph'],
    ],
  },
  'joseph-in-egypt': {
    ro: [
      ['De ce ajunge Iosif la închisoare?', 'Soția lui Potifar îl acuză pe nedrept', 'Fură argint din casa lui Potifar', 'Se ceartă cu paharnicul faraonului'],
      ['Ce spune Iosif că înseamnă visele faraonului?', 'Șapte ani de belșug, apoi șapte de foamete', 'Șapte ani de război, apoi șapte de pace', 'Șapte ani de ploi, apoi un mare potop'],
    ],
    en: [
      ['Why does Joseph end up in prison?', 'Potiphar’s wife falsely accuses him', 'He steals silver from Potiphar', 'He quarrels with Pharaoh’s cupbearer'],
      ['What does Joseph say Pharaoh’s dreams mean?', 'Seven years of plenty, then seven of famine', 'Seven years of war, then seven of peace', 'Seven years of rain, then a great flood'],
    ],
  },
  'joseph-reveals-himself': {
    ro: [
      ['Ce pune Iosif să se ascundă în sacul lui Beniamin?', 'Paharul lui de argint', 'Un inel de aur', 'Haina lui deosebită'],
      ['Ce le spune Iosif fraților lui îngroziți?', 'Că Dumnezeu l-a trimis să păstreze viața', 'Că de acum îi vor fi robi', 'Că trebuie să plece și să nu revină'],
    ],
    en: [
      ['What does Joseph have hidden in Benjamin’s sack?', 'His silver cup', 'A gold ring', 'His special robe'],
      ['What does Joseph tell his terrified brothers?', 'That God sent him ahead to save lives', 'That they will now be his slaves', 'That they must leave and never return'],
    ],
  },
  'jacob-in-egypt': {
    ro: [
      ['Ce îi spune Dumnezeu lui Iacov despre Egipt?', 'Să nu se teamă să coboare acolo', 'Să rămână în Canaan și să aștepte', 'Să-și trimită doar fiii acolo'],
      ['Ce le spune Iosif fraților care se tem de răzbunare?', 'Că Dumnezeu a schimbat răul în bine', 'Că faraonul îi va judeca', 'Că trebuie să-i plătească datoria'],
    ],
    en: [
      ['What does God tell Jacob about Egypt?', 'Not to be afraid to go down there', 'To stay in Canaan and wait', 'To send only his sons there'],
      ['What does Joseph tell his brothers when they fear revenge?', 'That God intended it for good', 'That Pharaoh will judge them', 'That they must pay him back'],
    ],
  },
  'gabriel-announces-two-births': {
    ro: [
      ['Ce veste îi aduce îngerul Gabriel lui Zaharia?', 'Că el și Elisabeta vor avea un fiu', 'Că va deveni marele preot', 'Că trebuie să plece în Nazaret'],
      ['Ce se întâmplă când Elisabeta aude salutul Mariei?', 'Copilul din pântecele ei se mișcă de bucurie', 'Un înger se arată în casa ei', 'Zaharia începe să cânte de bucurie'],
    ],
    en: [
      ['What news does the angel Gabriel bring Zechariah?', 'That he and Elizabeth will have a son', 'That he will become the high priest', 'That he must travel to Nazareth'],
      ['What happens when Elizabeth hears Mary’s greeting?', 'The baby leaps for joy in her womb', 'An angel appears in her house', 'Zechariah starts singing for joy'],
    ],
  },
  'jesus-born-in-bethlehem': {
    ro: [
      ['Unde Îl culcă Maria pe pruncul Isus?', 'Într-o iesle, înfășat', 'Într-un pat din casa de poposire', 'Într-o cameră din templu'],
      ['Unde Îl găsesc părinții pe Isus când are doisprezece ani?', 'În templu, ascultându-i pe învățători', 'La piață, ajutându-i pe negustori', 'Pe drum, jucându-Se cu prietenii'],
    ],
    en: [
      ['Where does Mary lay baby Jesus?', 'In a manger, wrapped in cloths', 'In a bed at the inn', 'In a room at the temple'],
      ['Where do His parents find Jesus when He is twelve?', 'In the temple, listening to the teachers', 'At the market, helping the merchants', 'On the road, playing with friends'],
    ],
  },
  'baptism-in-the-jordan': {
    ro: [
      ['Ce le spune Ioan celor care vor să-și schimbe viața?', 'Să împartă hrana și hainele cu cei lipsiți', 'Să-și dea toți banii la templu', 'Să-și lase casele și să-l urmeze'],
      ['Ce se întâmplă când Isus Se roagă după botez?', 'Duhul Sfânt coboară peste El ca un porumbel', 'Cade foc din cer peste râu', 'Un cutremur zguduie malul Iordanului'],
    ],
    en: [
      ['What does John tell people who want to change their lives?', 'To share food and clothes with those in need', 'To give all their money to the temple', 'To leave their homes and follow him'],
      ['What happens as Jesus prays after His baptism?', 'The Holy Spirit comes down on Him like a dove', 'Fire falls from heaven onto the river', 'An earthquake shakes the Jordan’s banks'],
    ],
  },
  'wilderness-and-galilee': {
    ro: [
      ['Cum îi răspunde Isus diavolului de fiecare dată?', 'Cu vorbe din Scriptură', 'Făcând o minune', 'Tăcând și plecând'],
      ['Ce citește Isus în sinagoga din Nazaret?', 'Din Isaia, despre vestea bună pentru săraci', 'Din Legea lui Moise, despre Sabat', 'Un psalm despre împăratul David'],
    ],
    en: [
      ['How does Jesus answer the devil each time?', 'With words from Scripture', 'By performing a miracle', 'By staying silent'],
      ['What does Jesus read in the synagogue in Nazareth?', 'Isaiah, on good news for the poor', 'The law of Moses, on the Sabbath', 'A psalm about King David'],
    ],
  },
  'jesus-calls-the-fishermen': {
    ro: [
      ['Ce se întâmplă când Simon aruncă din nou plasele?', 'Prind o mulțime de pești', 'Plasele rămân iar goale', 'Se stârnește o furtună'],
      ['Cum îl aduc oamenii pe bărbatul paralizat la Isus?', 'Îl coboară prin acoperiș', 'Intră pe o ușă din spate', 'Așteaptă să plece mulțimea'],
    ],
    en: [
      ['What happens when Simon lowers the nets again?', 'They catch a huge number of fish', 'The nets come up empty again', 'A storm sweeps over the lake'],
      ['How do the men bring the paralyzed man to Jesus?', 'They lower him through the roof', 'They use a back door', 'They wait for the crowd to leave'],
    ],
  },
  'sermon-on-the-plain': {
    ro: [
      ['Cu cine seamănă cel care ascultă cuvintele lui Isus și le face?', 'Cu un om care zidește casa pe stâncă', 'Cu un om care zidește casa pe nisip', 'Cu un om care sădește un pom lângă râu'],
      ['Ce Îi spune sutașul roman lui Isus?', '„Zi o vorbă”', '„Vino repede în casa mea”', '„Trimite-mi un ucenic”'],
    ],
    en: [
      ['Jesus says whoever hears and obeys is like whom?', 'A man who builds his house on rock', 'A man who builds his house on sand', 'A man who plants a tree by a river'],
      ['What does the Roman centurion say to Jesus?', '“Just say the word.”', '“Come quickly to my house.”', '“Send me one of Your disciples.”'],
    ],
  },
  'calming-the-storm': {
    ro: [
      ['Ce îi întreabă Isus pe ucenici după ce potolește furtuna?', '„Unde vă este credința?”', '„De ce M-ați trezit?”', '„Cine a condus corabia?”'],
      ['Ce îi spune Isus lui Iair când vine vestea că fata a murit?', '„Nu te teme; crede numai”', '„Așteaptă-Mă până mâine”', '„Cheamă repede un doctor”'],
    ],
    en: [
      ['What does Jesus ask the disciples after calming the storm?', '“Where is your faith?”', '“Why did you wake Me?”', '“Who was steering the boat?”'],
      ['What does Jesus tell Jairus when news comes that the girl has died?', '“Don’t be afraid; just believe.”', '“Wait for Me until tomorrow.”', '“Quickly, call for a doctor.”'],
    ],
  },
  'loaves-and-transfiguration': {
    ro: [
      ['Câte coșuri cu firimituri rămân după ce mănâncă toți?', 'Douăsprezece coșuri', 'Cinci coșuri', 'Două coșuri'],
      ['Cine vorbește cu Isus pe munte?', 'Moise și Ilie', 'Avraam și Iacov', 'Noe și Iosif'],
    ],
    en: [
      ['How many baskets of leftovers are gathered after everyone eats?', 'Twelve baskets', 'Five baskets', 'Two baskets'],
      ['Who talks with Jesus on the mountain?', 'Moses and Elijah', 'Abraham and Jacob', 'Noah and Joseph'],
    ],
  },
  'good-samaritan': {
    ro: [
      ['Cine se oprește să-l ajute pe omul rănit?', 'Un samaritean', 'Un preot', 'Un levit'],
      ['Ce îi spune Isus Martei despre Maria?', 'Că Maria a ales partea cea bună', 'Că Maria trebuie s-o ajute la treabă', 'Că Maria ar trebui să plece acasă'],
    ],
    en: [
      ['Who stops to help the wounded man?', 'A Samaritan', 'A priest', 'A Levite'],
      ['What does Jesus tell Martha about Mary?', 'That Mary has chosen what is better', 'That Mary should help with the work', 'That Mary should go back home'],
    ],
  },
  'lilies-and-the-banquet': {
    ro: [
      ['Ce le spune Isus ucenicilor să privească, ca să nu-și facă griji?', 'Corbii și crinii', 'Stelele și luna', 'Oile și păstorii'],
      ['Ce face stăpânul ospățului când invitații se scuză?', 'Îi cheamă pe săraci, pe orbi și pe șchiopi', 'Renunță la tot ospățul', 'Mănâncă singur cu slujitorii'],
    ],
    en: [
      ['What does Jesus tell His disciples to consider so they won’t worry?', 'The ravens and the lilies', 'The stars and the moon', 'The sheep and the shepherds'],
      ['What does the master of the banquet do when the guests make excuses?', 'He invites the poor, the blind, and the lame', 'He calls off the whole banquet', 'He eats alone with his servants'],
    ],
  },
  'the-lost-son': {
    ro: [
      ['Ce ajunge să facă fiul cel mic după ce își risipește partea?', 'Să păzească porci', 'Să vândă pește la piață', 'Să slujească la un templu'],
      ['Ce face tatăl când își vede fiul venind de departe?', 'Aleargă spre el și îl îmbrățișează', 'Așteaptă ca fiul să-și ceară iertare', 'Trimite un slujitor să-l alunge'],
    ],
    en: [
      ['What does the younger son end up doing after wasting his share?', 'Feeding pigs', 'Selling fish at a market', 'Serving at a temple'],
      ['What does the father do when he sees his son far away?', 'He runs to him and embraces him', 'He waits for his son to apologize', 'He sends a servant to turn him away'],
    ],
  },
  'zacchaeus': {
    ro: [
      ['Câți dintre cei zece leproși vindecați se întorc să-I mulțumească?', 'Doar unul, un samaritean', 'Toți cei zece', 'Niciunul dintre ei'],
      ['Ce promite Zacheu când Isus vrea să stea în casa lui?', 'Să dea săracilor jumătate din avere', 'Să-și lase slujba și să plece', 'Să construiască o sinagogă nouă'],
    ],
    en: [
      ['How many of the ten healed lepers come back to thank Jesus?', 'Only one, a Samaritan', 'All ten of them', 'None of them'],
      ['What does Zacchaeus promise when Jesus wants to stay at his house?', 'To give half his possessions to the poor', 'To quit his job and leave town', 'To build a new synagogue'],
    ],
  },
  'teaching-in-the-temple': {
    ro: [
      ['Ce răspunde Isus când e întrebat despre birul cezarului?', 'Cezarului ce e al lui, lui Dumnezeu ce e al Lui', 'Nimeni nu trebuie să plătească bir', 'Toți banii trebuie dați la templu'],
      ['De ce spune Isus că văduva săracă a dat mai mult decât toți?', 'Pentru că a dat tot ce avea', 'Pentru că bănuții ei erau de aur', 'Pentru că dădea în fiecare zi'],
    ],
    en: [
      ['What does Jesus answer when asked about taxes to Caesar?', 'Give Caesar what is his, and God what is His', 'No one should pay taxes to Caesar', 'All money should go to the temple'],
      ['Why does Jesus say the poor widow gave more than all the others?', 'Because she gave all she had', 'Because her coins were made of gold', 'Because she gave every single day'],
    ],
  },
  'the-last-supper': {
    ro: [
      ['Ce le spune Isus ucenicilor care se ceartă cine e cel mai mare?', 'Că El e între ei ca unul care slujește', 'Că Petru este cel mai mare dintre ei', 'Că cel mai în vârstă e cel mai mare'],
      ['Ce face Petru după ce cântă cocoșul și Isus Se uită la el?', 'Iese afară și plânge cu amar', 'Aleargă să-L apere pe Isus', 'Spune tuturor că e ucenicul Lui'],
    ],
    en: [
      ['What does Jesus tell the disciples arguing about who is greatest?', 'That He is among them as one who serves', 'That Peter is the greatest of them', 'That the oldest of them is the greatest'],
      ['What does Peter do after the rooster crows and Jesus looks at him?', 'He goes outside and weeps bitterly', 'He runs to defend Jesus', 'He tells everyone he is His disciple'],
    ],
  },
  'the-cross': {
    ro: [
      ['Ce cere Isus în rugăciune pentru cei care Îl răstignesc?', 'Ca Tatăl să-i ierte', 'Ca Tatăl să-i pedepsească', 'Ca îngerii să-L coboare de pe cruce'],
      ['Ce îi promite Isus tâlharului care Îi cere să-Și aducă aminte de el?', '„Astăzi vei fi cu Mine în rai”', '„Mâine vei fi eliberat”', '„Vei mai trăi încă mulți ani”'],
    ],
    en: [
      ['What does Jesus pray for the people crucifying Him?', 'That the Father will forgive them', 'That the Father will punish them', 'That angels will take Him down'],
      ['What does Jesus promise the criminal who asks Him to remember him?', '“Today you will be with Me in paradise.”', '“Tomorrow you will be set free.”', '“You will live for many more years.”'],
    ],
  },
  'he-is-risen': {
    ro: [
      ['Ce le spun femeilor cei doi bărbați în haine strălucitoare?', 'Că Isus nu este aici, ci a înviat', 'Că trupul Lui a fost dus în Galileea', 'Că trebuie să revină peste trei zile'],
      ['Când Îl recunosc pe Isus cei doi ucenici care merg spre Emaus?', 'Când frânge pâinea la masă', 'Când ajung la porțile cetății', 'Când le spune un înger'],
    ],
    en: [
      ['What do the two men in gleaming clothes tell the women?', 'That Jesus is not here; He has risen', 'That His body was taken to Galilee', 'That they should come back in three days'],
      ['When do the two disciples walking to Emmaus recognize Jesus?', 'When He breaks bread at the table', 'When they reach the city gate', 'When an angel tells them'],
    ],
  },
  'pentecost': {
    ro: [
      ['De ce le spune Isus ucenicilor să aștepte în Ierusalim?', 'Ca să primească putere prin Duhul Sfânt', 'Ca să construiască o biserică mare', 'Ca să se ascundă de soldați'],
      ['Ce se așază peste fiecare ucenic în ziua Cincizecimii?', 'Limbi ca de foc', 'Un nor luminos', 'Un porumbel alb'],
    ],
    en: [
      ['Why does Jesus tell the disciples to wait in Jerusalem?', 'To receive power from the Holy Spirit', 'To build a large church building', 'To hide from the soldiers'],
      ['What rests on each disciple on the day of Pentecost?', 'Tongues like fire', 'A bright cloud', 'A white dove'],
    ],
  },
  'beautiful-gate': {
    ro: [
      ['Ce îi dă Petru omului olog de la Poarta Frumoasă?', 'Vindecare, în Numele lui Isus', 'Câțiva bani de argint', 'Pâine și apă pentru o zi'],
      ['Ce răspund Petru și Ioan când li se interzice să vorbească despre Isus?', 'Că nu pot tăcea despre ce au văzut', 'Că vor pleca din Ierusalim', 'Că vor vorbi doar în secret'],
    ],
    en: [
      ['What does Peter give the lame man at the Beautiful Gate?', 'Healing in the name of Jesus', 'A few silver coins', 'Bread and water for the day'],
      ['What do Peter and John answer when told not to speak about Jesus?', 'They can’t stop telling what they saw', 'They will leave Jerusalem for good', 'They will speak only in secret'],
    ],
  },
  'stephen': {
    ro: [
      ['Ce se întâmplă după ce apostolii sunt băgați în temniță?', 'Un înger le deschide ușile noaptea', 'Un cutremur dărâmă zidurile', 'Paznicii îi lasă să fugă'],
      ['Pentru ce se roagă Ștefan când este omorât cu pietre?', 'Ca Domnul să nu le țină în seamă păcatul', 'Ca Dumnezeu să-l scape din mâinile lor', 'Ca Saul să fie pedepsit pentru asta'],
    ],
    en: [
      ['What happens after the apostles are put in jail?', 'An angel opens the doors at night', 'An earthquake knocks down the walls', 'The guards let them escape'],
      ['What does Stephen pray for as he is being stoned?', 'That the Lord won’t hold this sin against them', 'That God will rescue him from their hands', 'That Saul will be punished for it'],
    ],
  },
  'road-to-damascus': {
    ro: [
      ['Ce cere famenul etiopian când ajung la o apă?', 'Să fie botezat acolo', 'Să se odihnească puțin', 'Să-și adape caii'],
      ['Ce i se întâmplă lui Saul după lumina din cer?', 'Rămâne orb trei zile', 'Rămâne mut trei zile', 'Doarme trei zile'],
    ],
    en: [
      ['What does the Ethiopian official ask for when they reach some water?', 'To be baptized right there', 'To rest for a while', 'To water his horses'],
      ['What happens to Saul after the light from heaven?', 'He is blind for three days', 'He cannot speak for three days', 'He sleeps for three days'],
    ],
  },
  'peter-and-cornelius': {
    ro: [
      ['Ce le spune Petru celor adunați în casa lui Corneliu?', '„Dumnezeu nu este părtinitor”', '„Doar iudeii pot fi botezați”', '„Trebuie să mergeți la Ierusalim”'],
      ['Ce face slujnica Roda când Petru bate la ușă?', 'De bucurie, uită să-i deschidă', 'Fuge speriată și se ascunde', 'Îi deschide și îl duce înăuntru'],
    ],
    en: [
      ['What does Peter tell the people gathered at Cornelius’s house?', '“God does not show favoritism.”', '“Only Jews can be baptized.”', '“You must all go to Jerusalem.”'],
      ['What does the servant girl Rhoda do when Peter knocks?', 'She’s so happy she forgets to open it', 'She runs away and hides in fear', 'She opens it and brings him inside'],
    ],
  },
  'first-journey': {
    ro: [
      ['Pe cine le spune Duhul Sfânt să pună deoparte în Antiohia?', 'Pe Barnaba și pe Saul', 'Pe Petru și pe Ioan', 'Pe Sila și pe Timotei'],
      ['Ce cred oamenii din Listra despre Barnaba și Pavel?', 'Că sunt zei', 'Că sunt iscoade', 'Că sunt împărați'],
    ],
    en: [
      ['Whom does the Holy Spirit tell the church in Antioch to set apart?', 'Barnabas and Saul', 'Peter and John', 'Silas and Timothy'],
      ['What does the crowd in Lystra think about Barnabas and Paul?', 'That they are gods', 'That they are spies', 'That they are kings'],
    ],
  },
  'philippi-jail': {
    ro: [
      ['Ce îi cere lui Pavel bărbatul din Macedonia, în vedenie?', 'Să treacă în Macedonia să-i ajute', 'Să le trimită o scrisoare lungă', 'Să nu vină niciodată la ei'],
      ['Ce fac Pavel și Sila la miezul nopții, în temniță?', 'Se roagă și cântă', 'Dorm liniștiți', 'Încearcă să fugă'],
    ],
    en: [
      ['What does the man from Macedonia ask Paul in the vision?', 'To come over and help them', 'To send them a long letter', 'To stay away from their land'],
      ['What are Paul and Silas doing at midnight in prison?', 'Praying and singing hymns', 'Sleeping peacefully', 'Trying to escape'],
    ],
  },
  'athens-and-corinth': {
    ro: [
      ['Ce scrie pe altarul pe care îl vede Pavel în Atena?', '„Unui Dumnezeu necunoscut”', '„Zeului mării și al vântului”', '„Împăratului de la Roma”'],
      ['Ce lucrează Pavel împreună cu Acuila și Priscila?', 'Fac corturi', 'Prind pești', 'Construiesc case'],
    ],
    en: [
      ['What is written on the altar Paul sees in Athens?', '“To an unknown god”', '“To the god of sea and wind”', '“To the emperor in Rome”'],
      ['What work does Paul do with Aquila and Priscilla?', 'They make tents', 'They catch fish', 'They build houses'],
    ],
  },
  'ephesus': {
    ro: [
      ['Ce fac cu cărțile lor cei care practicau vrăjitoria?', 'Le ard în fața tuturor', 'Le vând la piață', 'Le ascund în case'],
      ['Ce se întâmplă cu Eutih după ce cade de la fereastră?', 'Pavel îl îmbrățișează, iar el trăiește', 'Rămâne rănit multe zile', 'Se ridică și pleacă singur acasă'],
    ],
    en: [
      ['What do those who practiced sorcery do with their scrolls?', 'They burn them in front of everyone', 'They sell them at the market', 'They hide them in their homes'],
      ['What happens to Eutychus after he falls from the window?', 'Paul embraces him, and he is alive', 'He stays injured for many days', 'He gets up and walks home alone'],
    ],
  },
  'arrested-in-jerusalem': {
    ro: [
      ['Cine îl smulge pe Pavel din mâinile celor care vor să-l omoare?', 'Soldații romani', 'Prietenii lui din Ierusalim', 'Preoții din templu'],
      ['Cine află de planul celor peste patruzeci de oameni de a-l omorî?', 'Nepotul lui Pavel', 'Guvernatorul Felix', 'Un soldat roman'],
    ],
    en: [
      ['Who pulls Paul away from the people trying to kill him?', 'Roman soldiers', 'His friends from Jerusalem', 'The priests of the temple'],
      ['Who hears about the plot of more than forty men to kill Paul?', 'Paul’s nephew', 'Governor Felix', 'A Roman soldier'],
    ],
  },
  'paul-before-agrippa': {
    ro: [
      ['Ce cere Pavel, ca să nu fie dat pe mâna conducătorilor?', 'Să fie judecat de Cezar', 'Să fie eliberat pe loc', 'Să fie judecat la Ierusalim'],
      ['Ce recunoaște regele Agripa despre Pavel?', 'Că ar fi putut fi eliberat', 'Că merita să fie pedepsit', 'Că trebuia să rămână închis'],
    ],
    en: [
      ['What does Paul ask for so he won’t be handed over to the leaders?', 'To be tried by Caesar', 'To be set free at once', 'To be tried in Jerusalem'],
      ['What does King Agrippa admit about Paul?', 'That he could have been set free', 'That he deserved to be punished', 'That he should stay in prison'],
    ],
  },
  'shipwreck-and-rome': {
    ro: [
      ['Ce i-a promis îngerul lui Pavel în timpul furtunii?', 'Că nimeni nu va pieri', 'Că furtuna se oprește a doua zi', 'Că corabia va ajunge întreagă la Roma'],
      ['Ce se întâmplă când o năpârcă îl mușcă pe Pavel în Malta?', 'O scutură în foc și nu pățește nimic', 'Se îmbolnăvește grav câteva zile', 'Îl vindecă tatăl lui Publius'],
    ],
    en: [
      ['What has an angel promised Paul during the storm?', 'That no one will be lost', 'That the storm will end the next day', 'That the ship will reach Rome intact'],
      ['What happens when a viper bites Paul on Malta?', 'He shakes it into the fire, unharmed', 'He becomes very ill for several days', 'Publius’s father heals him'],
    ],
  },
};
