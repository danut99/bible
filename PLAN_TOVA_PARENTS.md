# Tova Parents pe Android

## Obiectiv

Părintele poate configura ce explorează copilul în Tova, când folosește aplicațiile și ce citesc împreună. Poate pune pe pauză aplicațiile selectate până când copilul termină o sarcină, apoi îi poate acorda un buget de timp. Copilul vede regula, ce are de făcut și cât timp îi mai rămâne.

Prima versiune funcționează local, pe telefonul Android al copilului, cu un singur profil și o singură regulă activă pentru aplicațiile externe. Toate cele trei secțiuni fac parte din prima versiune.

## 1. Intrare, activare și accesul părintelui

- [x] Adăugăm „Tova pentru părinți” în meniul profilului, disponibil în buildul Android care include modulul actualizat.
- [x] La prima intrare deschidem direct formularul de creare și confirmare a PIN-ului de șase cifre. După confirmare, părintele intră în setări. La revenire, le deblochează cu același PIN.
- [x] Folosim un decor portret propriu, cu Tova și un copil citind împreună. Pe web, în dezvoltare, meniul profilului deschide direct aceeași interfață, fără PIN.
- [x] Părintele poate bifa sau debifa „Mod pentru părinți” și continuă să configureze Tova în același panou. „Închide setările pentru părinți” deschide interfața aleasă, pe care Tova o folosește și la următoarea pornire.
- [x] Cu bifa activă, copilul vede decorul propriu, antetul Tova, salutul, zilele săptămânii și pildele și învățăturile. Sarcinile și lectura în familie apar când sunt configurate. Cu bifa dezactivată, Tova folosește interfața obișnuită și pune pe pauză regulile parentale. Selecția și regulile sunt disponibile la reactivare.
- [x] Stocăm local un verificator pentru PIN, aplicăm o pauză după încercări greșite repetate și închidem sesiunea când aplicația trece în fundal sau când părintele părăsește panoul de setări.
- [x] Părintele poate schimba PIN-ul, dezactiva accesul și genera un cod local de recuperare.
- [ ] Verificăm PIN-ul și recuperarea pe telefon, inclusiv încercările greșite și revenirea din fundal.
- [x] Cerem permisiunile din Android când părintele activează funcția care le folosește. Accesul la datele de utilizare permite raportarea duratei. Afișarea peste alte aplicații permite ecranul Quiet Shield. Detectăm permisiunile acordate deja și afișăm starea reală la revenirea din Setări.
- [x] Protejăm configurarea și rapoartele părintelui. În cazul în care Quiet Shield și o regulă parentală se aplică aceleiași aplicații, stabilim ordinea regulilor și verificăm că setările Quiet Shield și resetarea progresului nu oferă o cale de a dezactiva regula parentală.

## 2. Lecția zilei și ce poate explora

- [x] Opțiunea „Permite citirea Bibliei din povești” este implicit oprită. După activare, copilul poate citi pasajul asociat și capitolul întreg, cu dimensiune reglabilă a textului.
- [x] Părintele alege o pildă sau o învățătură pentru ziua curentă. Copilul deschide textul complet al lecției din ecranul principal.
- [x] După lectură, copilul parcurge pe rând între 3 și 5 întrebări cu variante, apoi scrie un răspuns la o întrebare deschisă. Scorul nu se afișează. Părintele vede răspunsul liber și starea lecției în setări.
- [x] Setul inițial are 12 lecții cu întrebări adaptate fiecărei povești în română și engleză. Selecția completă a catalogului se deschide din „Ce poate explora”.
- [x] Când povestea zilei este aleasă și ca sarcină de deblocare, finalizarea lecției îndeplinește sarcina.

- [x] Părintele alege poveștile și activitățile disponibile din catalogul existent. Pornim cu catalogul disponibil integral până când părintele salvează o selecție.
- [x] Aplicăm selecția pe ecranele de explorare și la deschiderea directă a unei activități. Folosim identificatori stabili în română și engleză și verificăm cum se comportă salvările existente, căutarea și legăturile directe.
- [x] Avertizăm în configurare dacă o schimbare ar scoate o activitate folosită de regula de deblocare, de lectura în familie sau de lecția zilei și cerem părintelui să aleagă un înlocuitor.

## 3. Când și cât

- [x] Oferim un program și o limită opțională pentru Tova. Stabilim cum rămân accesibile lecția zilei, activitatea obligatorie, lectura în familie și intrarea părintelui când limita Tova este atinsă.
- [x] Pentru alte aplicații, părintele alege lista de aplicații, zilele, intervalul orar, activitatea care le deblochează și minutele disponibile după deblocare. Excludem Tova, apelurile de urgență și aplicațiile de sistem esențiale din selecția pentru pauză. Limitele noi pornesc de la 5 minute. Programul detaliat și tipurile suplimentare de sarcini se deschid la cerere.
- [x] Prima sarcină verificată automat este finalizarea răgazului existent. Părintele poate acorda minute în plus sau suspenda regula până la următoarea resetare. Adăugăm apoi sarcini din Tova și sarcini confirmate de părinte, cum ar fi temele.
- [x] Opțiunea „Ziua începe cu povestea zilei” ține aplicațiile alese pe pauză până când copilul termină lecția zilei. Apoi încep minutele.
- [x] După ce minutele se termină, sarcina „Biblia pe scurt” adaugă timp pentru fiecare episod nou cu răspunsuri corecte. Părintele alege minutele pe episod (implicit 15) și câte episoade pe zi (implicit 2). Episoadele citite înainte să se termine timpul nu se adună.
- [x] În Tova obișnuit, Quiet Shield are o limită zilnică pentru fiecare aplicație aleasă. Când se termină, episoadele din Biblia pe scurt aduc timp în plus, cu aceleași reguli.
- [ ] Verificăm pe telefon povestea de dimineață, timpul câștigat din Biblia pe scurt și limitele pe aplicație din Quiet Shield, inclusiv ecranele de pauză și resetarea zilnică.
- [x] Extindem serviciul nativ Quiet Shield cu stările „În afara programului”, „Sarcină de terminat”, „Acces permis” și „Timp epuizat”. Salvăm regula și progresul astfel încât închiderea sau repornirea aplicației să nu acorde din nou minute. Definim resetarea zilnică, inclusiv pentru intervale peste miezul nopții și schimbări de oră.
- [x] Calculăm bugetul comun din timpul în prim-plan al aplicațiilor din regulă, după deblocare. Timpul petrecut pe ecranul de pauză și timpul cu ecranul stins rămân în afara bugetului. Separăm contabilitatea bugetului de raportul general de utilizare.
- [x] Afișăm timpul în prim-plan pe fiecare aplicație selectată, pentru șapte zile calendaristice, inclusiv azi, din statisticile Android. Distingem grafic lipsa permisiunii sau a datelor de o durată măsurată de zero minute. Rapoartele rămân pe dispozitiv.

## 4. Ce facem împreună

- [x] Părintele alege o poveste și scrie sau selectează o întrebare pentru următoarea lectură în familie.
- [x] Copilul vede planul pe ecranul principal și poate deschide povestea și întrebarea. Părintele poate marca lectura terminată sau înlocui planul.
- [x] Lectura în familie poate debloca aplicațiile alese prin confirmarea părintelui.

## 5. Experiența copilului

- [x] Afișăm un card pe ecranul principal când copilul are o sarcină activă, un buget de urmărit sau o lectură pregătită. Afișăm motivul regulii, activitatea următoare sau minutele rămase, în funcție de stare.
- [x] Ecranul Quiet Shield explică de ce aplicația este pe pauză. Dacă mai există o sarcină de terminat, butonul deschide activitatea potrivită din Tova. După epuizarea minutelor afișăm momentul următoarei resetări.
- [x] Am verificat pe web navigarea și lecțiile de trei și cinci întrebări în română și engleză, la 360 × 640 și 320 × 568.
- [x] Am compilat sursele Kotlin ale modulului Tova Android cu clasele Expo, React Native și Android SDK și am compilat resursele Android.
- [ ] Verificăm pe Android afișarea cu dimensiunea textului mărită.

## Ordinea implementării și validarea

1. Intrarea din profil, crearea PIN-ului, deschiderea modului Părinte și reblocarea secțiunii. Adăugăm apoi setările de permisiuni și raportul nativ pe aplicație.
2. Pe un telefon Android, validăm o singură regulă completă, de la ecranul de pauză la răgaz, deblocare, consumul bugetului și revenirea la pauză. Verificăm și starea după repornire, la retragerea permisiunilor și după schimbarea zilei. Quiet Shield afișează un ecran peste aplicația vizată, iar fiabilitatea depinde de dispozitiv și de permisiuni.
3. Implementăm selecția conținutului, programul și limita pentru Tova, lectura în familie și cardurile copilului. Verificăm traseele normale, inclusiv legăturile directe, suprapunerea regulilor și zonele protejate cu PIN.
4. Pentru distribuția în Google Play, declarăm serviciul `specialUse` în Play Console cu descrierea funcției și un video care arată de ce este necesar serviciul vizibil. Testăm APK-ul pe mai multe modele Android. [Cerințele Google Play pentru serviciile în prim-plan](https://support.google.com/googleplay/android-developer/answer/13392821?hl=en-EN)

După prima versiune rămân profilurile pentru mai mulți copii, configurarea de pe telefonul părintelui și sincronizarea între dispozitive.
