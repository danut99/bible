import type { Lang } from './i18n';

type OverviewEpisode = {
  id: string;
  chapters: readonly (readonly number[])[];
  ro: { title: string; paragraphs: readonly string[] };
  en: { title: string; paragraphs: readonly string[] };
};

const genesisEpisodes: readonly OverviewEpisode[] = [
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
  {
    id: 'visitors-at-mamre',
    chapters: [[18, 19]],
    ro: {
      title: 'Oaspeții de la Mamre',
      paragraphs: [
        'Într-o zi călduroasă, trei bărbați se opresc lângă cortul lui Avraam, la stejarii din Mamre. Avraam îi primește cu apă, pâine și mâncare pregătită în grabă. Unul dintre ei spune că peste un an Sara va avea un fiu. Sara, care ascultă din cort, râde în sine, fiindcă e prea bătrână. Dumnezeu întreabă: „Este ceva prea greu pentru Domnul?”',
        'Avraam află apoi că Sodoma și Gomora vor fi judecate pentru răutatea lor. El se roagă pentru cetăți și Îl întreabă pe Dumnezeu dacă le-ar cruța de dragul a cincizeci de oameni drepți, apoi a patruzeci, până la zece. În Sodoma, doi îngeri îl scot pe Lot din cetate împreună cu soția și fiicele lui. Soția lui Lot se uită înapoi și se preface într-un stâlp de sare.',
      ],
    },
    en: {
      title: 'Visitors at Mamre',
      paragraphs: [
        'On a hot day, three men stop near Abraham’s tent by the great trees of Mamre. Abraham welcomes them with water, bread, and a meal prepared in a hurry. One of them says that by this time next year Sarah will have a son. Sarah, listening from the tent, laughs to herself because she is too old. God asks, “Is anything too hard for the Lord?”',
        'Abraham then learns that Sodom and Gomorrah will be judged for their wickedness. He pleads for the cities and asks whether God would spare them for fifty righteous people, then forty, and all the way down to ten. In Sodom, two angels lead Lot out of the city with his wife and daughters. Lot’s wife looks back and becomes a pillar of salt.',
      ],
    },
  },
  {
    id: 'isaac-and-the-test',
    chapters: [[20, 21, 22]],
    ro: {
      title: 'Isaac, fiul promis',
      paragraphs: [
        'Exact cum a spus Dumnezeu, Sara naște un fiu când Avraam are o sută de ani. Îi pun numele Isaac, care înseamnă „râde”, iar Sara spune că Dumnezeu i-a adus bucurie. Mai târziu, Agar și Ismael sunt trimiși de acasă. În pustiu, când apa se termină, Dumnezeu aude plânsul băiatului și îi deschide Agarei ochii spre o fântână.',
        'Apoi Dumnezeu îl încearcă pe Avraam și îi cere să-l aducă pe Isaac ca jertfă pe un munte din țara Moria. Avraam pornește la drum, iar pe munte Isaac întreabă unde este mielul. Avraam răspunde că Dumnezeu Se va îngriji. Când ridică mâna, îngerul Domnului îl oprește. Avraam vede un berbec prins în tufiș și numește locul „Domnul va purta de grijă”.',
      ],
    },
    en: {
      title: 'Isaac, the Promised Son',
      paragraphs: [
        'Just as God said, Sarah gives birth to a son when Abraham is a hundred years old. They name him Isaac, which means “he laughs,” and Sarah says God has brought her laughter. Later, Hagar and Ishmael are sent away from home. In the wilderness, when their water runs out, God hears the boy crying and opens Hagar’s eyes to a well.',
        'Then God tests Abraham and asks him to offer Isaac as a sacrifice on a mountain in the region of Moriah. Abraham sets out, and on the mountain Isaac asks where the lamb is. Abraham answers that God will provide. As he raises his hand, the angel of the Lord stops him. Abraham sees a ram caught in a thicket and names the place “The Lord Will Provide.”',
      ],
    },
  },
  {
    id: 'rebekah-at-the-well',
    chapters: [[23, 24]],
    ro: {
      title: 'Rebeca la fântână',
      paragraphs: [
        'Sara moare la Hebron, iar Avraam o plânge. Fiindcă e încă un străin în țară, cumpără de la Efron Hetitul peștera Macpela și o îngroapă acolo. Apoi îl trimite pe slujitorul lui cel mai vechi în ținutul rudelor sale, ca să găsească o soție pentru Isaac.',
        'Slujitorul ajunge cu cămilele lângă o fântână și se roagă. Îi cere lui Dumnezeu ca fata potrivită să-i dea apă și să adape și cămilele. Înainte să termine rugăciunea, vine Rebeca și face întocmai. Familia ei, împreună cu fratele ei, Laban, ascultă povestea, iar Rebeca acceptă să plece. Isaac o ia de soție, o iubește și este mângâiat după moartea mamei lui.',
      ],
    },
    en: {
      title: 'Rebekah at the Well',
      paragraphs: [
        'Sarah dies in Hebron, and Abraham mourns for her. Because he is still a foreigner in the land, he buys the cave of Machpelah from Ephron the Hittite and buries her there. Then he sends his oldest servant to the land of his relatives to find a wife for Isaac.',
        'The servant arrives with his camels at a well and prays. He asks God that the right young woman will give him water and offer to water the camels too. Before he finishes praying, Rebekah comes and does exactly that. Her family, including her brother Laban, hears the story, and Rebekah agrees to go. Isaac marries her, loves her, and is comforted after his mother’s death.',
      ],
    },
  },
  {
    id: 'esau-and-jacob',
    chapters: [[25, 26]],
    ro: {
      title: 'Esau și Iacov',
      paragraphs: [
        'Avraam moare la adânci bătrâneți, iar Isaac și Ismael îl îngroapă împreună. Rebeca rămâne însărcinată cu gemeni, care se luptă încă dinainte de naștere. Dumnezeu îi spune că cel mai mare îi va sluji celui mai mic. Esau crește vânător, iar Iacov rămâne pe lângă corturi. Într-o zi, Esau vine flămând de la câmp și își vinde dreptul de întâi născut pentru o strachină de linte.',
        'Când vine foametea, Dumnezeu îi repetă lui Isaac promisiunea făcută lui Avraam. Isaac seamănă în țara filistenilor și culege mult, dar păstorii din partea locului se ceartă cu ai lui pentru fântâni. Isaac se mută și sapă alte fântâni, până găsește una pentru care nu se mai ceartă nimeni. O numește Rehobot, spunând că Domnul le-a făcut loc.',
      ],
    },
    en: {
      title: 'Esau and Jacob',
      paragraphs: [
        'Abraham dies at a ripe old age, and Isaac and Ishmael bury him together. Rebekah becomes pregnant with twins who struggle even before they are born. God tells her that the older will serve the younger. Esau grows up to be a hunter, while Jacob stays among the tents. One day Esau comes in famished from the open country and sells his birthright for a bowl of stew.',
        'When famine comes, God repeats to Isaac the promise He made to Abraham. Isaac plants crops in the land of the Philistines and reaps a great harvest, but the local herdsmen quarrel with his over wells. Isaac moves on and digs other wells until he finds one that no one disputes. He names it Rehoboth, saying the Lord has made room for them.',
      ],
    },
  },
  {
    id: 'jacob-at-bethel',
    chapters: [[27, 28]],
    ro: {
      title: 'Binecuvântarea și scara spre cer',
      paragraphs: [
        'Isaac a îmbătrânit și nu mai vede. Îl trimite pe Esau la vânătoare, ca să-l binecuvânteze după ce mănâncă. Rebeca îl ajută pe Iacov să se îmbrace în hainele lui Esau și să-și acopere mâinile cu piele de ied. Isaac este înșelat și îl binecuvântează pe Iacov. Când Esau se întoarce, plânge cu amar și plănuiește să-și omoare fratele, așa că Iacov fuge la unchiul său, Laban.',
        'Pe drum, Iacov se culcă sub cerul liber, cu capul pe o piatră. Visează o scară care ajunge până la cer, iar îngerii lui Dumnezeu urcă și coboară pe ea. Dumnezeu îi promite că îi va da țara aceasta și că îl va păzi oriunde va merge. Când se trezește, Iacov spune: „Cu adevărat, Domnul este în locul acesta, și eu n-am știut!”. Numește locul Betel, adică „casa lui Dumnezeu”.',
      ],
    },
    en: {
      title: 'The Blessing and the Stairway to Heaven',
      paragraphs: [
        'Isaac has grown old and can no longer see. He sends Esau out to hunt so he can bless him after a meal. Rebekah helps Jacob dress in Esau’s clothes and cover his hands with goatskin. Isaac is deceived and blesses Jacob. When Esau returns, he weeps bitterly and plans to kill his brother, so Jacob flees to his uncle Laban.',
        'On the way, Jacob sleeps in the open with a stone under his head. He dreams of a stairway reaching up to heaven, with God’s angels going up and down on it. God promises to give him this land and to watch over him wherever he goes. When he wakes, Jacob says, “Surely the Lord is in this place, and I was not aware of it.” He names the place Bethel, which means “house of God.”',
      ],
    },
  },
  {
    id: 'jacob-and-laban',
    chapters: [[29, 30, 31]],
    ro: {
      title: 'Iacov în casa lui Laban',
      paragraphs: [
        'La o fântână, Iacov o întâlnește pe Rahela, fiica lui Laban, și o iubește. Muncește șapte ani pentru ea, iar anii i se par doar câteva zile. În noaptea nunții însă, Laban i-o dă pe Lea, sora mai mare. Iacov mai muncește șapte ani pentru Rahela. Lea îi naște mai mulți fii, iar Rahela, după o lungă așteptare, îl naște pe Iosif.',
        'Turmele lui Iacov se înmulțesc, iar Laban și fiii lui se uită la el cu ochi răi. Dumnezeu îi spune lui Iacov să se întoarcă în țara părinților săi, și el pleacă pe ascuns cu toată familia. Laban îl ajunge din urmă, dar Dumnezeu îl avertizează în vis să nu-i facă rău. Cei doi încheie un legământ lângă o movilă de pietre și se despart în pace.',
      ],
    },
    en: {
      title: 'Jacob in Laban’s House',
      paragraphs: [
        'At a well, Jacob meets Rachel, Laban’s daughter, and falls in love with her. He works seven years for her, and they seem like only a few days. But on the wedding night, Laban gives him Leah, the older sister, instead. Jacob works another seven years for Rachel. Leah bears him several sons, and after a long wait Rachel gives birth to Joseph.',
        'Jacob’s flocks multiply, and Laban and his sons begin to resent him. God tells Jacob to return to the land of his fathers, and he leaves secretly with his whole family. Laban catches up with him, but God warns Laban in a dream not to harm Jacob. The two make a covenant beside a heap of stones and part in peace.',
      ],
    },
  },
  {
    id: 'jacob-becomes-israel',
    chapters: [[32, 33], [34, 35, 36]],
    ro: {
      title: 'Iacov devine Israel',
      paragraphs: [
        'Pe drumul spre casă, Iacov află că Esau vine spre el cu patru sute de oameni. Se teme, se roagă și îi trimite fratelui său daruri. În noaptea aceea, rămas singur, se luptă cu un bărbat până în zori și nu-l lasă să plece până nu-l binecuvântează. Primește un nume nou, Israel, și rămâne șchiop. Iacov numește locul Peniel, spunând că L-a văzut pe Dumnezeu față în față.',
        'A doua zi, Esau aleargă în întâmpinarea lui, îl îmbrățișează, și amândoi plâng. Iacov se întoarce la Betel, unde Dumnezeu îi confirmă numele nou și promisiunea. Pe drum, Rahela moare când îl naște pe Beniamin, al doisprezecelea fiu. Isaac moare bătrân, iar Esau și Iacov îl îngroapă împreună.',
      ],
    },
    en: {
      title: 'Jacob Becomes Israel',
      paragraphs: [
        'On the way home, Jacob hears that Esau is coming to meet him with four hundred men. He is afraid, prays, and sends gifts ahead to his brother. That night, alone, he wrestles with a man until daybreak and will not let him go until he blesses him. He receives a new name, Israel, and walks away limping. Jacob calls the place Peniel, saying he has seen God face to face.',
        'The next day Esau runs to meet him and embraces him, and they both weep. Jacob returns to Bethel, where God confirms his new name and His promise. On the road, Rachel dies giving birth to Benjamin, the twelfth son. Isaac dies at an old age, and Esau and Jacob bury him together.',
      ],
    },
  },
  {
    id: 'joseph-and-his-brothers',
    chapters: [[37, 38]],
    ro: {
      title: 'Iosif și frații lui',
      paragraphs: [
        'Iacov îl iubește pe Iosif mai mult decât pe ceilalți fii și îi face o haină deosebită. Iosif visează că snopii fraților lui se pleacă înaintea snopului său, apoi că soarele, luna și unsprezece stele i se închină. Frații lui îl urăsc tot mai mult. Când Iosif îi caută pe câmp, ei îl aruncă într-o groapă fără apă.',
        'La sfatul lui Iuda, frații îl vând unor negustori care merg spre Egipt. Înmoaie haina lui în sângele unui ied și i-o arată tatălui lor, iar Iacov plânge crezând că un animal sălbatic l-a sfâșiat. În Egipt, Iosif este vândut lui Potifar, un dregător al faraonului. Între timp, povestea îl urmărește pe Iuda și familia lui.',
      ],
    },
    en: {
      title: 'Joseph and His Brothers',
      paragraphs: [
        'Jacob loves Joseph more than his other sons and makes him a special robe. Joseph dreams that his brothers’ sheaves of grain bow down to his, and then that the sun, the moon, and eleven stars bow down to him. His brothers hate him more and more. When Joseph comes looking for them in the fields, they throw him into an empty cistern.',
        'At Judah’s suggestion, the brothers sell him to traders headed for Egypt. They dip his robe in goat’s blood and show it to their father, and Jacob weeps, believing a wild animal has killed him. In Egypt, Joseph is sold to Potiphar, one of Pharaoh’s officials. Meanwhile, the story follows Judah and his family.',
      ],
    },
  },
  {
    id: 'joseph-in-egypt',
    chapters: [[39, 40, 41]],
    ro: {
      title: 'De la închisoare la palat',
      paragraphs: [
        'Domnul este cu Iosif, iar Potifar îi încredințează toată casa. Soția lui Potifar încearcă să-l ademenească, dar Iosif refuză. Ea îl acuză pe nedrept, iar Iosif ajunge la închisoare. Și acolo Domnul este cu el. Iosif tâlcuiește visele paharnicului și pitarului faraonului, iar ele se împlinesc întocmai, dar paharnicul uită de el.',
        'Doi ani mai târziu, faraonul visează șapte vaci grase mâncate de șapte vaci slabe și șapte spice pline înghițite de șapte spice seci. Paharnicul își amintește de Iosif. Iosif spune că Dumnezeu va da răspunsul: vor veni șapte ani de belșug, urmați de șapte ani de foamete. Faraonul îl pune peste tot Egiptul, iar Iosif strânge grâne pentru anii grei.',
      ],
    },
    en: {
      title: 'From Prison to Palace',
      paragraphs: [
        'The Lord is with Joseph, and Potiphar puts him in charge of his whole household. Potiphar’s wife tries to seduce him, but Joseph refuses. She accuses him falsely, and Joseph ends up in prison. Even there, the Lord is with him. Joseph interprets the dreams of Pharaoh’s cupbearer and baker, and they come true exactly, but the cupbearer forgets him.',
        'Two years later, Pharaoh dreams of seven fat cows eaten by seven thin cows, and seven full heads of grain swallowed by seven withered ones. The cupbearer remembers Joseph. Joseph says God will give the answer: seven years of plenty are coming, followed by seven years of famine. Pharaoh puts him in charge of all Egypt, and Joseph stores grain for the hard years.',
      ],
    },
  },
  {
    id: 'joseph-reveals-himself',
    chapters: [[42, 43, 44, 45]],
    ro: {
      title: '„Eu sunt Iosif”',
      paragraphs: [
        'Foametea ajunge și în Canaan, iar frații lui Iosif vin în Egipt să cumpere grâne. Se pleacă înaintea lui fără să-l recunoască. Iosif îi recunoaște, dar le vorbește aspru și îi acuză că sunt iscoade. Îl ține pe Simeon și le cere să-l aducă pe Beniamin, fratele cel mic. La a doua călătorie, Iosif pune să se ascundă paharul lui de argint în sacul lui Beniamin.',
        'Când Beniamin pare să devină rob în Egipt, Iuda se oferă să rămână în locul lui, ca tatăl lor să nu moară de durere. Iosif nu se mai poate stăpâni. Plânge și le spune: „Eu sunt Iosif”. Frații se îngrozesc, dar Iosif le spune că Dumnezeu l-a trimis înaintea lor ca să păstreze viața. Apoi îi trimite să-l aducă pe tatăl lor în Egipt.',
      ],
    },
    en: {
      title: '“I Am Joseph”',
      paragraphs: [
        'The famine reaches Canaan, and Joseph’s brothers come to Egypt to buy grain. They bow down before him without recognizing him. Joseph recognizes them but speaks harshly and accuses them of being spies. He keeps Simeon and demands that they bring Benjamin, the youngest brother. On their second trip, Joseph has his silver cup hidden in Benjamin’s sack.',
        'When Benjamin seems about to become a slave in Egypt, Judah offers to stay in his place so their father will not die of grief. Joseph can no longer hold back. He weeps and tells them, “I am Joseph.” His brothers are terrified, but Joseph tells them God sent him ahead of them to save lives. Then he sends them to bring their father to Egypt.',
      ],
    },
  },
  {
    id: 'jacob-in-egypt',
    chapters: [[46, 47, 48], [49, 50]],
    ro: {
      title: 'Răul întors spre bine',
      paragraphs: [
        'Dumnezeu îi spune lui Iacov să nu se teamă să coboare în Egipt, fiindcă va face din el un popor mare acolo. Iacov pleacă împreună cu toată familia. Iosif iese în ținutul Gosen în întâmpinarea tatălui său, îl îmbrățișează și plânge mult timp. Înainte să moară, Iacov îi binecuvântează pe fiii lui Iosif și apoi pe fiecare dintre cei doisprezece fii ai săi.',
        'După înmormântarea lui Iacov în Canaan, frații se tem că Iosif se va răzbuna. Iosif plânge și le spune: „Voi v-ați gândit să-mi faceți rău, dar Dumnezeu a schimbat răul în bine”, ca să scape viața multor oameni. Îi liniștește și promite să le poarte de grijă. Geneza se încheie cu Iosif cerând ca oasele lui să fie duse într-o zi în țara promisă.',
      ],
    },
    en: {
      title: 'Harm Turned to Good',
      paragraphs: [
        'God tells Jacob not to be afraid to go down to Egypt, because He will make him into a great nation there. Jacob sets out with his whole family. Joseph goes to the region of Goshen to meet his father, embraces him, and weeps for a long time. Before he dies, Jacob blesses Joseph’s sons and then each of his own twelve sons.',
        'After Jacob is buried in Canaan, the brothers fear that Joseph will take revenge. Joseph weeps and tells them, “You intended to harm me, but God intended it for good, to save many lives.” He reassures them and promises to provide for them. Genesis ends with Joseph asking that his bones one day be carried to the promised land.',
      ],
    },
  },
];

const lukeEpisodes: readonly OverviewEpisode[] = [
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
  {
    id: 'sermon-on-the-plain',
    chapters: [[6, 7]],
    ro: {
      title: 'Iubiți-vă vrăjmașii',
      paragraphs: [
        'Isus petrece o noapte întreagă în rugăciune pe munte, iar dimineața alege doisprezece ucenici, pe care îi numește apostoli. Coborând, îi învață pe oameni lucruri neașteptate: „Ferice de voi, care sunteți săraci”. Le spune să-și iubească vrăjmașii, să le facă bine celor care îi urăsc și să se poarte cu alții cum ar vrea să se poarte alții cu ei. Cine ascultă și face, zice El, este ca un om care își zidește casa pe stâncă.',
        'În Capernaum, un sutaș roman Îi cere lui Isus să-i vindece robul, dar spune că nu e vrednic să-L primească în casă: „Zi o vorbă”. Isus se minunează de credința lui, iar robul se vindecă. În cetatea Nain, Isus are milă de o văduvă și îl învie pe singurul ei fiu. Apoi, la masa unui fariseu, o femeie cunoscută pentru păcatele ei Îi spală picioarele cu lacrimi, iar Isus îi spune că păcatele îi sunt iertate.',
      ],
    },
    en: {
      title: 'Love Your Enemies',
      paragraphs: [
        'Jesus spends a whole night praying on a mountain, and in the morning He chooses twelve disciples, whom He calls apostles. Coming down, He teaches the people surprising things: “Blessed are you who are poor.” He tells them to love their enemies, do good to those who hate them, and treat others the way they want to be treated. Whoever hears and obeys, He says, is like a man who builds his house on rock.',
        'In Capernaum, a Roman centurion asks Jesus to heal his servant but says he is not worthy to have Him come into his house: “Just say the word.” Jesus is amazed at his faith, and the servant is healed. In the town of Nain, Jesus has compassion on a widow and raises her only son from the dead. Then, at a Pharisee’s table, a woman known for her sins washes His feet with her tears, and Jesus tells her that her sins are forgiven.',
      ],
    },
  },
  {
    id: 'calming-the-storm',
    chapters: [[8]],
    ro: {
      title: 'Furtuna de pe lac',
      paragraphs: [
        'Isus le spune oamenilor pilda semănătorului. Unele semințe cad lângă drum, altele pe piatră sau între spini, iar altele în pământ bun și rodesc mult. Sămânța este Cuvântul lui Dumnezeu, iar pământul bun sunt cei care îl ascultă cu inimă bună și îl păstrează. Apoi Isus urcă într-o corabie cu ucenicii. Pe lac se stârnește o furtună, iar ei Îl trezesc speriați. Isus potolește vântul și valurile și îi întreabă: „Unde vă este credința?”',
        'De partea cealaltă a lacului, Isus eliberează un om chinuit de mulți demoni, pe care oamenii îl găsesc apoi îmbrăcat și liniștit. La întoarcere, Iair, un mai-mare al sinagogii, Îl roagă să vină la fiica lui, care e pe moarte. Pe drum, o femeie bolnavă de doisprezece ani se atinge de haina Lui și se vindecă. Vine vestea că fata a murit, dar Isus spune: „Nu te teme; crede numai”, și o ridică din moarte.',
      ],
    },
    en: {
      title: 'The Storm on the Lake',
      paragraphs: [
        'Jesus tells the crowds the parable of the sower. Some seed falls along the path, some on rock or among thorns, and some on good soil, where it produces a large crop. The seed is the word of God, and the good soil is the people who hear it with a good heart and hold on to it. Then Jesus gets into a boat with His disciples. A storm sweeps down on the lake, and they wake Him in fear. Jesus calms the wind and the waves and asks, “Where is your faith?”',
        'On the other side of the lake, Jesus frees a man tormented by many demons, and people later find him dressed and in his right mind. When Jesus returns, Jairus, a synagogue leader, begs Him to come to his dying daughter. On the way, a woman who has been ill for twelve years touches His cloak and is healed. News comes that the girl has died, but Jesus says, “Don’t be afraid; just believe,” and raises her to life.',
      ],
    },
  },
  {
    id: 'loaves-and-transfiguration',
    chapters: [[9]],
    ro: {
      title: 'Cinci pâini și un munte luminat',
      paragraphs: [
        'Isus îi trimite pe cei doisprezece să vestească Împărăția lui Dumnezeu și să vindece bolnavi. Când se întorc, o mulțime de oameni Îl urmează până într-un loc pustiu. Seara, ucenicii au doar cinci pâini și doi pești. Isus le binecuvântează, iar ucenicii le împart la vreo cinci mii de bărbați. Toți mănâncă și se satură, și rămân douăsprezece coșuri cu firimituri.',
        'Isus îi întreabă pe ucenici cine cred ei că este. Petru răspunde: „Hristosul lui Dumnezeu”. Câteva zile mai târziu, pe un munte, fața lui Isus se schimbă și hainele Lui strălucesc. Moise și Ilie vorbesc cu El, iar din nor se aude un glas: „Acesta este Fiul Meu prea iubit: de El să ascultați!”. Apoi Isus pornește hotărât spre Ierusalim.',
      ],
    },
    en: {
      title: 'Five Loaves and a Shining Mountain',
      paragraphs: [
        'Jesus sends the Twelve to proclaim the kingdom of God and to heal the sick. When they return, a crowd follows Him to a remote place. By evening, the disciples have only five loaves and two fish. Jesus blesses them, and the disciples hand them out to about five thousand men. Everyone eats and is satisfied, and twelve baskets of leftover pieces are gathered.',
        'Jesus asks His disciples who they think He is. Peter answers, “The Christ of God.” A few days later, on a mountain, Jesus’ face changes and His clothes shine. Moses and Elijah talk with Him, and a voice from a cloud says, “This is My Son, whom I have chosen; listen to Him.” Then Jesus sets out resolutely for Jerusalem.',
      ],
    },
  },
  {
    id: 'good-samaritan',
    chapters: [[10, 11]],
    ro: {
      title: 'Samariteanul milostiv',
      paragraphs: [
        'Un învățător al Legii Îl întreabă pe Isus: „Cine este aproapele meu?”. Isus îi spune o poveste. Un om este bătut de tâlhari și lăsat pe jumătate mort la marginea drumului. Un preot și un levit trec pe lângă el. Un samaritean, dintr-un popor disprețuit de iudei, se oprește, îi leagă rănile și plătește pentru îngrijirea lui. „Du-te și fă și tu la fel”, îi spune Isus.',
        'În casa Martei, sora ei, Maria, stă la picioarele lui Isus și Îl ascultă, în timp ce Marta e prinsă cu treburile. Isus îi spune cu blândețe că Maria a ales partea cea bună. Când ucenicii Îi cer să-i învețe să se roage, Isus îi învață rugăciunea „Tatăl nostru”. Apoi le spune: „Cereți, și vi se va da; căutați, și veți găsi; bateți, și vi se va deschide”.',
      ],
    },
    en: {
      title: 'The Good Samaritan',
      paragraphs: [
        'An expert in the law asks Jesus, “Who is my neighbor?” Jesus answers with a story. A man is beaten by robbers and left half dead by the road. A priest and a Levite pass by. A Samaritan, from a people the Jews despised, stops, bandages his wounds, and pays for his care. “Go and do likewise,” Jesus tells him.',
        'In Martha’s home, her sister Mary sits at Jesus’ feet listening, while Martha is busy with the work. Jesus gently tells her that Mary has chosen what is better. When the disciples ask Him to teach them to pray, Jesus teaches them the Lord’s Prayer. Then He tells them, “Ask and it will be given to you; seek and you will find; knock and the door will be opened to you.”',
      ],
    },
  },
  {
    id: 'lilies-and-the-banquet',
    chapters: [[12, 13, 14]],
    ro: {
      title: 'Crinii câmpului',
      paragraphs: [
        'Isus spune pilda unui om bogat care își construiește grânare mai mari, dar moare chiar în noaptea aceea. Apoi îi învață pe ucenici să nu-și facă griji pentru mâncare și haine: „Uitați-vă cu băgare de seamă la corbi... Uitați-vă cu băgare de seamă cum cresc crinii”. Dacă Dumnezeu le poartă de grijă lor, cu atât mai mult le va purta de grijă oamenilor. Ei să caute Împărăția Lui.',
        'Într-o zi de Sabat, Isus vindecă o femeie care stătea gârbovă de optsprezece ani, iar ea Îl slăvește pe Dumnezeu. El spune că Împărăția lui Dumnezeu este ca un grăunte de muștar care se face copac. La o masă, Isus spune pilda unui ospăț mare. Când invitații se scuză, stăpânul îi cheamă pe săraci, pe ologi, pe orbi și pe șchiopi, ca să i se umple casa.',
      ],
    },
    en: {
      title: 'The Lilies of the Field',
      paragraphs: [
        'Jesus tells the parable of a rich man who builds bigger barns but dies that very night. Then He teaches His disciples not to worry about food and clothing: “Consider the ravens... Consider how the lilies grow.” If God takes care of them, how much more will He take care of people. They should seek His kingdom.',
        'On a Sabbath, Jesus heals a woman who has been bent over for eighteen years, and she praises God. He says the kingdom of God is like a mustard seed that grows into a tree. At a meal, Jesus tells the parable of a great banquet. When the guests make excuses, the master invites the poor, the crippled, the blind, and the lame so that his house will be full.',
      ],
    },
  },
  {
    id: 'the-lost-son',
    chapters: [[15, 16]],
    ro: {
      title: 'Fiul risipitor',
      paragraphs: [
        'Vameșii și păcătoșii se apropie să-L asculte pe Isus, iar fariseii și cărturarii cârtesc. Isus le spune trei pilde despre ce s-a pierdut: o oaie căutată de păstor până o găsește, o monedă căutată de o femeie prin toată casa și un fiu. Fiul cel mic își cere partea de moștenire, o risipește departe de casă și ajunge să păzească porci.',
        'Flămând, își vine în fire și pornește spre casă, hotărât să ceară să fie primit ca argat. Tatăl îl vede de departe, aleargă spre el, îl îmbrățișează și face un ospăț. Fiul cel mare se supără, dar tatăl îi spune: „Fratele tău acesta era mort și a înviat, era pierdut și a fost găsit”. Mai târziu, Isus spune povestea omului bogat și a săracului Lazăr.',
      ],
    },
    en: {
      title: 'The Lost Son',
      paragraphs: [
        'Tax collectors and sinners gather to listen to Jesus, and the Pharisees and teachers of the law grumble. Jesus tells them three parables about what was lost: a sheep the shepherd searches for until he finds it, a coin a woman searches for throughout her house, and a son. The younger son asks for his share of the inheritance, wastes it far from home, and ends up feeding pigs.',
        'Hungry, he comes to his senses and heads home, planning to ask to be taken on as a hired servant. His father sees him from far away, runs to him, embraces him, and throws a feast. The older son is angry, but the father tells him, “This brother of yours was dead and is alive again; he was lost and is found.” Later, Jesus tells the story of the rich man and Lazarus.',
      ],
    },
  },
  {
    id: 'zacchaeus',
    chapters: [[17, 18, 19]],
    ro: {
      title: 'Zacheu și drumul spre Ierusalim',
      paragraphs: [
        'Isus vindecă zece leproși, dar doar unul, un samaritean, se întoarce să-I mulțumească. Spune pilda unei văduve care nu încetează să ceară dreptate, ca să-i învețe pe ucenici să se roage fără să se lase. Le spune și despre un fariseu mândru și un vameș care se roagă: „Dumnezeule, ai milă de mine, păcătosul!”. Isus primește copiii și spune că Împărăția lui Dumnezeu este a celor ca ei.',
        'În Ierihon, Zacheu, mai-marele vameșilor, este mic de statură și se urcă într-un dud ca să-L vadă pe Isus. Isus se oprește și îi spune că vrea să stea în casa lui. Zacheu promite să dea săracilor jumătate din avere și să dea înapoi împătrit cui a înșelat. „Fiul omului a venit să caute și să mântuiască ce era pierdut”, spune Isus. Apoi intră în Ierusalim călare pe un măgăruș, iar ucenicii Îl laudă pe Dumnezeu.',
      ],
    },
    en: {
      title: 'Zacchaeus and the Road to Jerusalem',
      paragraphs: [
        'Jesus heals ten men with leprosy, but only one of them, a Samaritan, comes back to thank Him. He tells the parable of a widow who keeps asking for justice, to teach His disciples to pray and not give up. He also tells of a proud Pharisee and a tax collector who prays, “God, have mercy on me, a sinner.” Jesus welcomes children and says the kingdom of God belongs to such as these.',
        'In Jericho, Zacchaeus, a chief tax collector, is too short to see Jesus, so he climbs a sycamore-fig tree. Jesus stops and tells him He wants to stay at his house. Zacchaeus promises to give half his possessions to the poor and to pay back four times anyone he has cheated. “The Son of Man came to seek and to save the lost,” Jesus says. Then He rides into Jerusalem on a colt as His disciples praise God.',
      ],
    },
  },
  {
    id: 'teaching-in-the-temple',
    chapters: [[20, 21]],
    ro: {
      title: 'Banii văduvei',
      paragraphs: [
        'În fiecare zi, Isus învață în templu, iar conducătorii caută să-L prindă cu vorba. Îl întreabă dacă este îngăduit să plătească bir cezarului. Isus le cere un ban, îi întreabă al cui chip este pe el și răspunde: „Dați cezarului ce este al cezarului și lui Dumnezeu ce este al lui Dumnezeu”. Ei rămân fără cuvinte.',
        'Isus îi vede pe cei bogați aruncându-și darurile în vistierie. Apoi vede o văduvă săracă punând doi bănuți și spune că ea a dat mai mult decât toți, fiindcă a dat tot ce avea. Le spune ucenicilor că templul va fi dărâmat și că vor veni vremuri grele. Îi îndeamnă să vegheze și le spune: „Cerul și pământul vor trece, dar cuvintele Mele nu vor trece”.',
      ],
    },
    en: {
      title: 'The Widow’s Offering',
      paragraphs: [
        'Every day Jesus teaches in the temple, while the leaders look for a way to trap Him with His words. They ask whether it is right to pay taxes to Caesar. Jesus asks for a coin, asks whose image is on it, and answers, “Give back to Caesar what is Caesar’s, and to God what is God’s.” They are left speechless.',
        'Jesus watches the rich putting their gifts into the temple treasury. Then He sees a poor widow put in two very small coins and says she has given more than all the others, because she gave all she had. He tells His disciples that the temple will be torn down and hard times will come. He urges them to stay alert and says, “Heaven and earth will pass away, but My words will never pass away.”',
      ],
    },
  },
  {
    id: 'the-last-supper',
    chapters: [[22]],
    ro: {
      title: 'Cina cea de taină',
      paragraphs: [
        'Iuda se învoiește cu preoții cei mai de seamă să-L dea pe Isus în mâinile lor. La masa de Paște, Isus ia pâinea, mulțumește, o frânge și le-o dă ucenicilor: „Acesta este trupul Meu, care se dă pentru voi; să faceți lucrul acesta spre pomenirea Mea”. La fel face și cu paharul. Când ucenicii se ceartă cine este cel mai mare, Isus le spune că El este în mijlocul lor ca unul care slujește.',
        'Pe Muntele Măslinilor, Isus Se roagă: „Tată, dacă voiești, depărtează paharul acesta de la Mine! Totuși facă-se nu voia Mea, ci a Ta”. Iuda vine cu o mulțime și Îl sărută, iar Isus este arestat. În curtea marelui preot, Petru se leapădă de trei ori că Îl cunoaște. Cântă cocoșul, Isus Se întoarce și Se uită la Petru, iar Petru iese afară și plânge cu amar.',
      ],
    },
    en: {
      title: 'The Last Supper',
      paragraphs: [
        'Judas agrees with the chief priests to hand Jesus over to them. At the Passover meal, Jesus takes bread, gives thanks, breaks it, and gives it to His disciples: “This is My body given for you; do this in remembrance of Me.” He does the same with the cup. When the disciples argue about which of them is the greatest, Jesus tells them He is among them as one who serves.',
        'On the Mount of Olives, Jesus prays, “Father, if You are willing, take this cup from Me; yet not My will, but Yours be done.” Judas arrives with a crowd and kisses Him, and Jesus is arrested. In the high priest’s courtyard, Peter denies three times that he knows Him. The rooster crows, Jesus turns and looks at Peter, and Peter goes outside and weeps bitterly.',
      ],
    },
  },
  {
    id: 'the-cross',
    chapters: [[23]],
    ro: {
      title: 'Crucea',
      paragraphs: [
        'Isus este dus înaintea lui Pilat, care spune că nu găsește nicio vină în El. Pilat Îl trimite la Irod, care Îl batjocorește și Îl trimite înapoi. Mulțimea strigă să fie eliberat Baraba și Isus să fie răstignit, iar Pilat cedează. La locul numit „Căpățâna”, Isus este răstignit între doi tâlhari. El Se roagă: „Tată, iartă-i, căci nu știu ce fac!”.',
        'Unul dintre tâlhari Îi spune: „Isuse, adu-Ți aminte de mine când vei veni în Împărăția Ta!”. Isus îi răspunde: „Astăzi vei fi cu Mine în rai”. La amiază se face întuneric peste toată țara. Isus strigă: „Tată, în mâinile Tale Îmi încredințez duhul!” și moare. Iosif din Arimateea Îi pune trupul într-un mormânt săpat în stâncă, iar femeile pregătesc miresme.',
      ],
    },
    en: {
      title: 'The Cross',
      paragraphs: [
        'Jesus is brought before Pilate, who says he finds no basis for a charge against Him. Pilate sends Him to Herod, who mocks Him and sends Him back. The crowd shouts for Barabbas to be released and for Jesus to be crucified, and Pilate gives in. At the place called the Skull, Jesus is crucified between two criminals. He prays, “Father, forgive them, for they do not know what they are doing.”',
        'One of the criminals says to Him, “Jesus, remember me when You come into Your kingdom.” Jesus answers, “Today you will be with Me in paradise.” At noon darkness comes over the whole land. Jesus calls out, “Father, into Your hands I commit My spirit,” and dies. Joseph of Arimathea places His body in a tomb cut in the rock, and the women prepare spices.',
      ],
    },
  },
  {
    id: 'he-is-risen',
    chapters: [[24]],
    ro: {
      title: 'A înviat!',
      paragraphs: [
        'În prima zi a săptămânii, femeile vin dis-de-dimineață la mormânt cu miresmele și găsesc piatra răsturnată. Trupul lui Isus nu mai este acolo. Doi bărbați în haine strălucitoare le spun: „Pentru ce căutați între cei morți pe Cel ce este viu? Nu este aici, ci a înviat”. Femeile le povestesc apostolilor, dar ei nu le cred. Petru aleargă la mormânt și se întoarce mirat.',
        'În aceeași zi, doi ucenici merg spre Emaus. Isus Se apropie și merge cu ei, dar ei nu-L recunosc. Le explică Scripturile pe drum, iar când frânge pâinea la masă, ochii li se deschid. Isus li Se arată apoi tuturor ucenicilor și le spune că vor fi martorii Lui. Lângă Betania, îi binecuvântează și este înălțat la cer. Ucenicii se întorc la Ierusalim cu mare bucurie, lăudându-L pe Dumnezeu.',
      ],
    },
    en: {
      title: 'He Is Risen!',
      paragraphs: [
        'On the first day of the week, the women come to the tomb very early with the spices and find the stone rolled away. Jesus’ body is no longer there. Two men in gleaming clothes tell them, “Why do you look for the living among the dead? He is not here; He has risen!” The women tell the apostles, but they do not believe them. Peter runs to the tomb and goes away wondering.',
        'That same day, two disciples are walking to Emmaus. Jesus comes up and walks with them, but they do not recognize Him. He explains the Scriptures to them on the way, and when He breaks bread at the table, their eyes are opened. Jesus then appears to all the disciples and tells them they will be His witnesses. Near Bethany, He blesses them and is taken up into heaven. The disciples return to Jerusalem with great joy, praising God.',
      ],
    },
  },
];

const actsEpisodes: readonly OverviewEpisode[] = [
  {
    id: 'pentecost',
    chapters: [[1, 2]],
    ro: {
      title: 'Duhul Sfânt la Cincizecime',
      paragraphs: [
        'Timp de patruzeci de zile după înviere, Isus li Se arată ucenicilor și le vorbește despre Împărăția lui Dumnezeu. Le spune să aștepte în Ierusalim, fiindcă vor primi putere când Duhul Sfânt va veni peste ei și vor fi martorii Lui până la marginile pământului. Apoi este înălțat la cer, iar un nor Îl ascunde de ochii lor. Ucenicii se roagă împreună și îl aleg pe Matia în locul lui Iuda.',
        'În ziua Cincizecimii, ucenicii sunt adunați când se aude un vuiet ca de vânt puternic. Peste fiecare se așază limbi ca de foc, și încep să vorbească în alte limbi. Oameni veniți din multe țări îi aud vorbind despre lucrările lui Dumnezeu fiecare în limba lui. Petru le vorbește despre Isus cel înviat, iar în ziua aceea se botează aproape trei mii de oameni. Cei care cred împart totul între ei și se adună zilnic.',
      ],
    },
    en: {
      title: 'The Holy Spirit at Pentecost',
      paragraphs: [
        'For forty days after the resurrection, Jesus appears to His disciples and speaks about the kingdom of God. He tells them to wait in Jerusalem, because they will receive power when the Holy Spirit comes on them and will be His witnesses to the ends of the earth. Then He is taken up into heaven, and a cloud hides Him from their sight. The disciples pray together and choose Matthias to replace Judas.',
        'On the day of Pentecost, the disciples are gathered together when a sound like a mighty wind fills the house. Tongues like fire rest on each of them, and they begin to speak in other languages. People from many nations hear them speaking about the wonders of God, each in his own language. Peter tells them about the risen Jesus, and about three thousand people are baptized that day. The believers share everything and meet together every day.',
      ],
    },
  },
  {
    id: 'beautiful-gate',
    chapters: [[3, 4]],
    ro: {
      title: 'Ologul de la Poarta Frumoasă',
      paragraphs: [
        'Petru și Ioan merg la templu la ceasul rugăciunii. La poarta numită „Frumoasă”, un om olog din naștere le cere bani. Petru îi spune: „Argint și aur n-am; dar ce am, îți dau: în Numele lui Isus Hristos din Nazaret, scoală-te și umblă!”. Omul sare în picioare, intră cu ei în templu, umblă, sare și Îl laudă pe Dumnezeu.',
        'Conducătorii îi arestează pe cei doi și le poruncesc să nu mai vorbească despre Isus. Petru și Ioan răspund: „Noi nu putem să nu vorbim despre ce am văzut și am auzit”. După ce sunt eliberați, credincioșii se roagă împreună pentru îndrăzneală, iar locul unde sunt adunați se cutremură. Nimeni nu duce lipsă, fiindcă își împart averile. Barnaba își vinde ogorul și aduce banii apostolilor.',
      ],
    },
    en: {
      title: 'The Lame Man at the Beautiful Gate',
      paragraphs: [
        'Peter and John go up to the temple at the time of prayer. At the gate called Beautiful, a man lame from birth asks them for money. Peter tells him, “Silver or gold I do not have, but what I have I give you: In the name of Jesus Christ of Nazareth, get up and walk!” The man jumps to his feet, goes into the temple with them, walking and leaping and praising God.',
        'The leaders arrest the two men and order them not to speak about Jesus anymore. Peter and John answer, “We cannot stop speaking about what we have seen and heard.” After they are released, the believers pray together for boldness, and the place where they are gathered is shaken. No one is in need, because they share what they own. Barnabas sells a field and brings the money to the apostles.',
      ],
    },
  },
  {
    id: 'stephen',
    chapters: [[5, 6, 7]],
    ro: {
      title: 'Ștefan, primul martir',
      paragraphs: [
        'Apostolii fac multe minuni, iar oamenii îi aduc pe bolnavi până în ulițe. Conducătorii îi bagă în temniță, dar un înger le deschide ușile noaptea, și dimineața ei învață din nou în templu. Gamaliel, un învățător respectat, îi sfătuiește pe ceilalți conducători să-i lase în pace. Dacă lucrarea aceasta este de la Dumnezeu, spune el, n-o vor putea nimici.',
        'Ca văduvele să nu fie trecute cu vederea la împărțirea hranei, apostolii aleg șapte oameni care să slujească. Unul dintre ei este Ștefan, plin de credință și de Duhul Sfânt. Este adus înaintea Soborului și le vorbește despre istoria lui Israel, de la Avraam la Isus. Mânioși, oamenii îl scot din cetate și îl omoară cu pietre. Ștefan se roagă: „Doamne, nu le ține în seamă păcatul acesta!”. Un tânăr pe nume Saul privește și încuviințează.',
      ],
    },
    en: {
      title: 'Stephen, the First Martyr',
      paragraphs: [
        'The apostles perform many miracles, and people carry the sick out into the streets. The leaders put them in jail, but an angel opens the doors during the night, and in the morning they are teaching in the temple again. Gamaliel, a respected teacher, advises the other leaders to leave them alone. If this work is from God, he says, they will not be able to stop it.',
        'So that widows are not overlooked in the daily distribution of food, the apostles choose seven men to serve. One of them is Stephen, full of faith and the Holy Spirit. He is brought before the Council and tells them Israel’s history, from Abraham to Jesus. Furious, they drag him out of the city and stone him. Stephen prays, “Lord, do not hold this sin against them.” A young man named Saul watches and approves.',
      ],
    },
  },
  {
    id: 'road-to-damascus',
    chapters: [[8, 9]],
    ro: {
      title: 'Pe drumul Damascului',
      paragraphs: [
        'Prigoana îi împrăștie pe credincioși, iar Filip vestește Evanghelia în Samaria. Un înger îl trimite apoi pe un drum din pustiu, unde un famen etiopian citește din cartea profetului Isaia în carul lui. Filip îl întreabă dacă înțelege ce citește și îi vorbește despre Isus. Când ajung la o apă, famenul cere să fie botezat și își continuă drumul plin de bucurie.',
        'Saul pornește spre Damasc ca să-i aresteze pe ucenicii lui Isus. Pe drum, o lumină din cer îl înconjoară, iar un glas îi spune: „Saule, Saule, pentru ce Mă prigonești?”. Saul rămâne orb trei zile. Dumnezeu îl trimite la el pe Anania, iar de pe ochii lui Saul cad ca niște solzi. Saul este botezat și începe să vestească în sinagogi că Isus este Fiul lui Dumnezeu.',
      ],
    },
    en: {
      title: 'On the Road to Damascus',
      paragraphs: [
        'Persecution scatters the believers, and Philip proclaims the gospel in Samaria. An angel then sends him to a desert road, where an Ethiopian official is reading from the prophet Isaiah in his chariot. Philip asks whether he understands what he is reading and tells him about Jesus. When they come to some water, the official asks to be baptized and goes on his way rejoicing.',
        'Saul sets out for Damascus to arrest the followers of Jesus. On the way, a light from heaven flashes around him, and a voice says, “Saul, Saul, why do you persecute Me?” Saul is blind for three days. God sends Ananias to him, and something like scales falls from Saul’s eyes. Saul is baptized and begins to proclaim in the synagogues that Jesus is the Son of God.',
      ],
    },
  },
  {
    id: 'peter-and-cornelius',
    chapters: [[10, 11, 12]],
    ro: {
      title: 'Petru și Corneliu',
      paragraphs: [
        'În Cezareea, un sutaș roman pe nume Corneliu se roagă lui Dumnezeu și dă multă milostenie. Un înger îi spune să trimită după Petru. În același timp, la Iope, Petru are o vedenie care îl învață să nu numească necurat pe ce a curățit Dumnezeu. Petru merge la Corneliu și le spune celor adunați: „Dumnezeu nu este părtinitor”. Duhul Sfânt coboară peste cei care ascultă, deși nu sunt iudei, iar ei sunt botezați.',
        'Vestea bună ajunge la Antiohia, unde ucenicii sunt numiți pentru prima dată creștini. Regele Irod îl ucide pe Iacov, fratele lui Ioan, și îl aruncă pe Petru în temniță. Biserica se roagă stăruitor pentru el. Noaptea, un înger îl trezește, lanțurile îi cad de pe mâini, iar poarta de fier se deschide singură. Petru bate la ușa unde se roagă credincioșii, iar slujnica Roda e atât de bucuroasă încât uită să-i deschidă.',
      ],
    },
    en: {
      title: 'Peter and Cornelius',
      paragraphs: [
        'In Caesarea, a Roman centurion named Cornelius prays to God and gives generously to the poor. An angel tells him to send for Peter. Meanwhile, in Joppa, Peter has a vision that teaches him not to call anything impure that God has made clean. Peter goes to Cornelius and tells the people gathered there, “God does not show favoritism.” The Holy Spirit comes on those listening, though they are not Jews, and they are baptized.',
        'The good news reaches Antioch, where the disciples are first called Christians. King Herod kills James, the brother of John, and throws Peter into prison. The church prays earnestly for him. At night, an angel wakes him, the chains fall off his wrists, and the iron gate opens by itself. Peter knocks at the door where the believers are praying, and a servant girl named Rhoda is so overjoyed that she forgets to open it.',
      ],
    },
  },
  {
    id: 'first-journey',
    chapters: [[13, 14]],
    ro: {
      title: 'Prima călătorie a lui Pavel',
      paragraphs: [
        'În timp ce biserica din Antiohia se roagă și postește, Duhul Sfânt le spune să-i pună deoparte pe Barnaba și pe Saul, numit și Pavel. Cei doi pleacă în Cipru și apoi spre ținuturile Asiei Mici. În Antiohia Pisidiei, Pavel vorbește în sinagogă despre Isus. Când unii iudei se împotrivesc, el și Barnaba se îndreaptă spre neamuri, iar mulți se bucură și cred.',
        'În Listra, Pavel vindecă un om olog din naștere. Mulțimea crede că Barnaba și Pavel sunt zei și vrea să le aducă jertfe. Cei doi își rup hainele și le spun că sunt oameni la fel ca ei. Puțin după aceea, Pavel este bătut cu pietre și lăsat ca mort, dar se ridică și pleacă mai departe. La întoarcere, cei doi îi întăresc pe ucenici în fiecare cetate.',
      ],
    },
    en: {
      title: 'Paul’s First Journey',
      paragraphs: [
        'While the church in Antioch is worshiping and fasting, the Holy Spirit tells them to set apart Barnabas and Saul, also called Paul. The two sail to Cyprus and then travel on into Asia Minor. In Pisidian Antioch, Paul speaks in the synagogue about Jesus. When some Jews oppose them, he and Barnabas turn to the Gentiles, and many rejoice and believe.',
        'In Lystra, Paul heals a man who has been lame from birth. The crowd thinks Barnabas and Paul are gods and wants to offer sacrifices to them. The two tear their clothes and tell the people that they are only human, like them. Soon afterward Paul is stoned and left for dead, but he gets up and travels on. On the way back, the two strengthen the disciples in every town.',
      ],
    },
  },
  {
    id: 'philippi-jail',
    chapters: [[15, 16]],
    ro: {
      title: 'Cântări la miezul nopții',
      paragraphs: [
        'Apostolii și prezbiterii se adună la Ierusalim ca să hotărască dacă cei care nu sunt iudei trebuie să țină Legea lui Moise ca să fie mântuiți. Petru amintește că Dumnezeu i-a primit prin credință, iar adunarea hotărăște să nu le pună o povară în plus. Pavel pornește într-o nouă călătorie împreună cu Sila și cu Timotei. Într-o vedenie, un macedonean îl roagă: „Treci în Macedonia și ajută-ne!”.',
        'În Filipi, Lidia, o vânzătoare de porfiră, ascultă cuvintele lui Pavel și crede. După ce Pavel scoate un duh rău dintr-o slujnică, stăpânii ei îi duc pe Pavel și Sila la judecată. Sunt bătuți și aruncați în temniță. La miezul nopții, cei doi se roagă și cântă, iar un cutremur deschide ușile. Temnicerul întreabă: „Ce trebuie să fac ca să fiu mântuit?”. „Crede în Domnul Isus, și vei fi mântuit tu și casa ta”, îi răspund ei.',
      ],
    },
    en: {
      title: 'Songs at Midnight',
      paragraphs: [
        'The apostles and elders meet in Jerusalem to decide whether non-Jewish believers must keep the law of Moses to be saved. Peter reminds them that God accepted them through faith, and the gathering decides not to place an extra burden on them. Paul sets out on a new journey with Silas and Timothy. In a vision, a man from Macedonia begs him, “Come over to Macedonia and help us.”',
        'In Philippi, Lydia, a dealer in purple cloth, listens to Paul and believes. After Paul drives an evil spirit out of a slave girl, her owners drag Paul and Silas before the authorities. They are beaten and thrown into prison. At midnight the two are praying and singing hymns when an earthquake opens the doors. The jailer asks, “What must I do to be saved?” They answer, “Believe in the Lord Jesus and you will be saved, you and your household.”',
      ],
    },
  },
  {
    id: 'athens-and-corinth',
    chapters: [[17, 18]],
    ro: {
      title: 'Dumnezeul necunoscut',
      paragraphs: [
        'În Bereea, oamenii primesc Cuvântul cu toată râvna și cercetează Scripturile în fiecare zi ca să vadă dacă ce aud este adevărat. În Atena, Pavel vede un altar cu inscripția „Unui Dumnezeu necunoscut”. Pe Areopag le spune atenienilor că le vestește tocmai pe Dumnezeul pe care Îl cinstesc fără să-L cunoască, Creatorul lumii, care nu este departe de nimeni: „În El avem viața, mișcarea și ființa”.',
        'În Corint, Pavel locuiește la Acuila și Priscila și lucrează cu ei la făcut corturi. În fiecare Sabat vorbește în sinagogă. Într-o noapte, Domnul îi spune într-o vedenie: „Nu te teme; ci vorbește și nu tăcea”. Pavel rămâne în Corint un an și jumătate și îi învață pe oameni Cuvântul lui Dumnezeu.',
      ],
    },
    en: {
      title: 'The Unknown God',
      paragraphs: [
        'In Berea, the people receive the message eagerly and examine the Scriptures every day to see whether what they hear is true. In Athens, Paul sees an altar with the inscription “To an unknown god.” At the Areopagus he tells the Athenians that he is proclaiming the very God they worship without knowing Him, the Creator of the world, who is not far from any of us: “For in Him we live and move and have our being.”',
        'In Corinth, Paul stays with Aquila and Priscilla and works with them making tents. Every Sabbath he speaks in the synagogue. One night the Lord tells him in a vision, “Do not be afraid; keep on speaking; do not be silent.” Paul stays in Corinth for a year and a half, teaching the word of God.',
      ],
    },
  },
  {
    id: 'ephesus',
    chapters: [[19, 20]],
    ro: {
      title: 'Doi ani în Efes',
      paragraphs: [
        'Pavel învață doi ani în Efes, iar Cuvântul Domnului se răspândește în toată provincia Asia. Mulți dintre cei care practicau vrăjitoria își aduc cărțile și le ard în fața tuturor. Dimitrie, un argintar care face temple mici de argint pentru zeița Diana, se teme că își va pierde câștigul. El stârnește o răzmeriță, iar mulțimea strigă ore în șir: „Mare este Diana Efesenilor!”.',
        'În Troa, Pavel vorbește până la miezul nopții, iar un tânăr pe nume Eutih adoarme, cade de la fereastră și este ridicat mort. Pavel îl îmbrățișează, iar tânărul trăiește. La Milet, Pavel își ia rămas-bun de la prezbiterii din Efes. Le amintește cuvintele lui Isus: „Este mai ferice să dai decât să primești”. Toți plâng, îl îmbrățișează și îl conduc până la corabie.',
      ],
    },
    en: {
      title: 'Two Years in Ephesus',
      paragraphs: [
        'Paul teaches for two years in Ephesus, and the word of the Lord spreads through the whole province of Asia. Many who practiced sorcery bring their scrolls and burn them publicly. Demetrius, a silversmith who makes silver shrines of the goddess Artemis, fears he will lose his business. He stirs up a riot, and the crowd shouts for hours, “Great is Artemis of the Ephesians!”',
        'In Troas, Paul talks until midnight, and a young man named Eutychus falls asleep, falls from a window, and is picked up dead. Paul embraces him, and the young man is alive. At Miletus, Paul says goodbye to the elders of the church in Ephesus. He reminds them of the words of Jesus, “It is more blessed to give than to receive.” They all weep, embrace him, and walk with him to the ship.',
      ],
    },
  },
  {
    id: 'arrested-in-jerusalem',
    chapters: [[21, 22, 23]],
    ro: {
      title: 'Arestat la Ierusalim',
      paragraphs: [
        'Prietenii îl roagă pe Pavel să nu urce la Ierusalim, dar el spune că e gata să sufere pentru Numele Domnului Isus. În templu, câțiva oameni îl recunosc și stârnesc mulțimea împotriva lui. Soldații romani îl smulg din mâinile celor care vor să-l omoare. Pavel le vorbește oamenilor și le povestește cum L-a întâlnit pe Isus pe drumul Damascului.',
        'Comandantul roman află că Pavel este cetățean roman și îl aduce înaintea Soborului. În noaptea următoare, Domnul stă lângă Pavel și îi spune: „Îndrăznește, Pavele; căci, după cum ai mărturisit despre Mine în Ierusalim, tot așa trebuie să mărturisești și în Roma”. Peste patruzeci de oameni pun la cale să-l omoare, dar nepotul lui Pavel află de uneltire. Pavel este dus sub pază la Cezareea, la guvernatorul Felix.',
      ],
    },
    en: {
      title: 'Arrested in Jerusalem',
      paragraphs: [
        'Paul’s friends beg him not to go up to Jerusalem, but he says he is ready to suffer for the name of the Lord Jesus. In the temple, some men recognize him and stir up the crowd against him. Roman soldiers pull him away from the people trying to kill him. Paul speaks to the crowd and tells them how he met Jesus on the road to Damascus.',
        'The Roman commander learns that Paul is a Roman citizen and brings him before the Council. The following night the Lord stands near Paul and says, “Take courage! As you have testified about Me in Jerusalem, so also you must testify in Rome.” More than forty men plot to kill him, but Paul’s nephew hears about the plot. Paul is taken under guard to Caesarea, to the governor Felix.',
      ],
    },
  },
  {
    id: 'paul-before-agrippa',
    chapters: [[24, 25, 26]],
    ro: {
      title: 'Pavel înaintea regilor',
      paragraphs: [
        'Felix îl ascultă pe Pavel de mai multe ori, dar amână hotărârea și îl ține închis doi ani. Când vine noul guvernator, Festus, conducătorii din Ierusalim cer din nou să fie judecat. Ca să nu fie dat pe mâna lor, Pavel spune: „Eu cer să fiu judecat de Cezar”, adică de împăratul de la Roma.',
        'Înainte de plecare, regele Agripa vrea să-l audă. Pavel îi povestește cum îi prigonea pe creștini și cum Isus l-a oprit pe drumul Damascului și l-a trimis să le deschidă oamenilor ochii, ca să se întoarcă de la întuneric la lumină. Agripa îi spune: „Curând mai că mă înduplecești să mă fac creștin!”. Apoi recunoaște că Pavel ar fi putut fi eliberat, dacă nu ceruse să fie judecat de Cezar.',
      ],
    },
    en: {
      title: 'Paul Before Kings',
      paragraphs: [
        'Felix hears Paul several times but puts off a decision and keeps him in custody for two years. When the new governor, Festus, arrives, the leaders in Jerusalem again ask for a trial. To avoid being handed over to them, Paul says, “I appeal to Caesar!”, the emperor in Rome.',
        'Before he leaves, King Agrippa wants to hear him. Paul tells how he used to persecute Christians and how Jesus stopped him on the road to Damascus and sent him to open people’s eyes, so they would turn from darkness to light. Agrippa says, “Can you persuade me in such a short time to become a Christian?” Later he admits that Paul could have been set free if he had not appealed to Caesar.',
      ],
    },
  },
  {
    id: 'shipwreck-and-rome',
    chapters: [[27, 28]],
    ro: {
      title: 'Naufragiu și Roma',
      paragraphs: [
        'Pavel pornește spre Roma pe o corabie, împreună cu alți prizonieri. O furtună puternică bântuie timp de paisprezece zile, și toți își pierd nădejdea. Pavel le spune că un înger i-a promis că nimeni nu va pieri. Îi îndeamnă să mănânce, mulțumește lui Dumnezeu pentru pâine și o frânge înaintea tuturor. Corabia se sfărâmă lângă o insulă, dar toți cei două sute șaptezeci și șase de oameni ajung teferi la mal.',
        'Pe insula Malta, o năpârcă îl mușcă pe Pavel, dar el o scutură în foc și nu pățește nimic. Pavel îl vindecă pe tatăl lui Publius, mai-marele insulei, și pe mulți alți bolnavi. Ajuns în sfârșit la Roma, locuiește doi ani sub pază într-o casă închiriată. Îi primește pe toți cei care vin la el și vestește Împărăția lui Dumnezeu cu toată îndrăzneala și fără nicio piedică.',
      ],
    },
    en: {
      title: 'Shipwreck and Rome',
      paragraphs: [
        'Paul sets sail for Rome with other prisoners. A violent storm rages for fourteen days, and everyone gives up hope. Paul tells them an angel has promised that no one will be lost. He urges them to eat, gives thanks to God for the bread, and breaks it in front of them all. The ship breaks apart near an island, but all two hundred seventy-six people reach the shore safely.',
        'On the island of Malta, a viper bites Paul, but he shakes it off into the fire and suffers no harm. Paul heals the father of Publius, the island’s chief official, and many other sick people. When he finally reaches Rome, he lives for two years under guard in a rented house. He welcomes everyone who comes to him and proclaims the kingdom of God boldly and without hindrance.',
      ],
    },
  },
];

type OverviewBook = {
  code: string;
  ro: { book: string; part: string };
  en: { book: string; part: string };
  episodes: readonly OverviewEpisode[];
};

const genesis: OverviewBook = {
  code: 'GEN', episodes: genesisEpisodes,
  ro: { book: 'Geneza', part: 'Partea 1 · Începuturile' },
  en: { book: 'Genesis', part: 'Part 1 · The Beginnings' },
};
const luke: OverviewBook = {
  code: 'LUK', episodes: lukeEpisodes,
  ro: { book: 'Luca', part: 'Partea 1 · Viața lui Isus' },
  en: { book: 'Luke', part: 'Part 1 · The Life of Jesus' },
};
const acts: OverviewBook = {
  code: 'ACT', episodes: actsEpisodes,
  ro: { book: 'Faptele Apostolilor', part: 'Partea 2 · Biserica de la început' },
  en: { book: 'Acts', part: 'Part 2 · The Early Church' },
};

function testament<Id extends string>(id: Id, books: readonly OverviewBook[]) {
  return { id, books, episodes: books.flatMap(book => book.episodes) };
}

// Each testament reads its books in order, so the next episode can continue into the next book.
export const overviewTestaments = [
  testament('oldTestament', [genesis]),
  testament('newTestament', [luke, acts]),
] as const;

export type OverviewTestament = (typeof overviewTestaments)[number];

export const overviewEpisodes = overviewTestaments.flatMap(testament => {
  let index = 0;
  return testament.books.flatMap(book =>
    book.episodes.map((episode, bookIndex) => ({ ...episode, testament, book, bookIndex, index: index++ })));
});

export const overviewLabels = {
  ro: {
    title: 'Biblia pe scurt',
    homeDescription: 'Urmărește povestea, pasaj cu pasaj.',
    oldTestament: 'Vechiul Testament',
    newTestament: 'Noul Testament',
    sections: 'Secțiuni',
    choose: 'Alege o parte din Biblie',
    oldDescription: 'De la Creație la profeți',
    newDescription: 'De la nașterea lui Isus la Biserica de la început',
    comingSoon: 'În curând, noi episoade',
    open: 'Deschide',
    yourProgress: 'PROGRESUL TĂU',
    percentage: (percent: number) => `${percent}% finalizat`,
    finished: (read: number, total: number) => `${read} / ${total} terminate`,
    readCount: (read: number, total: number) => `${read} / ${total} povești citite`,
    reread: 'Recitește poveștile',
    storiesTab: 'Povești',
    chaptersTab: 'Capitole',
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
    arrived: (read: number, now: number) => `Episodul ${read} citit · acum Episodul ${now}`,
    questionOf: (step: number, total: number) => `Întrebarea ${step} din ${total}`,
    quizRight: 'Da, așa e!', quizTry: 'Nu chiar. Mai caută o dată în poveste.',
    showStory: 'Citește din nou povestea', backToQuestion: 'Înapoi la întrebare',
    nextQuestion: 'Următoarea întrebare', skipQuiz: 'Sari peste întrebări',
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
    newDescription: 'From the birth of Jesus to the early church',
    comingSoon: 'More episodes coming soon',
    open: 'Open',
    yourProgress: 'YOUR PROGRESS',
    percentage: (percent: number) => `${percent}% complete`,
    finished: (read: number, total: number) => `${read} / ${total} complete`,
    readCount: (read: number, total: number) => `${read} / ${total} stories read`,
    reread: 'Read again',
    storiesTab: 'Stories',
    chaptersTab: 'Chapters',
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
    arrived: (read: number, now: number) => `Episode ${read} read · now Episode ${now}`,
    questionOf: (step: number, total: number) => `Question ${step} of ${total}`,
    quizRight: 'Yes, that’s right!', quizTry: 'Not quite. Look again in the story.',
    showStory: 'Read the story again', backToQuestion: 'Back to the question',
    nextQuestion: 'Next question', skipQuiz: 'Skip the questions',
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
  const { book } = episode.book[lang];
  return episode.chapters.map(numbers => ({
    label: `${book} ${numbers[0]}${numbers.length > 1 ? `–${numbers.at(-1)}` : ''}`,
    reference: `${book} ${numbers.join(' · ')}`,
  }));
}
