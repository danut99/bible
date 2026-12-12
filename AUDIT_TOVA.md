# Audit Tova · 12 decembrie 2026

**Prioritatea este să ajungi repede la primul răgaz, să poți citi confortabil și să ai încredere că jurnalul și mementourile funcționează.** Păstrează păstorul, decorurile care se schimbă pe parcursul zilei și formatul scurt „verset → reflecție → rugăciune”.

**Ce avem acum.** Introducere din Geneza în 8 scene, trei răgazuri pe zi cu o rotație de 14 zile, reluare de la ultimul pas, cronometru de 1–3 minute și luminițele săptămânii. „Descoperă” are 40 de carduri în 4 categorii. Mai avem 5 stări în „Cum te simți?”, jurnal local, favorite, partajare, interfață RO/EN, mementouri locale pe mobil, widget și Quiet Shield pe Android.

## De îmbunătățit

### Înainte de lansare

- **Prima utilizare.** Adaugă „Intră direct în Tova” lângă invitația la poveste. Astăzi, utilizatorul nou trece prin toate cele opt scene înainte să găsească răgazul. Pe ecranul principal, oferă acces la toate cele trei momente ale zilei, cu cel curent evidențiat. [Fluxul aplicației](App.tsx)
- **Jurnal și progres.** La finalul serii, nota dispare din progres înainte de confirmarea salvării. Formularul din jurnal se golește și el imediat. Păstrează textul până la confirmare și afișează „Încearcă din nou” la eșec. Limitează resetarea la săptămâna curentă, conform etichetei. Acum șterge întregul istoric al răgazurilor și progresul lor în curs. [Salvare și resetare](App.tsx) · [Formularul jurnalului](DailyMoment.tsx)
- **Mementouri.** Schimbările rapide de oră sau limbă pot porni simultan operații care anulează toate mementourile și apoi le recreează. Procesează modificările în ordine, reconciliază ultima configurație și afișează starea reală la refuz sau eroare. Verifică pe telefon dacă atingerea mementoului deschide momentul corect și după pornirea la rece. [Notificări](notifications.ts)
- **Ecrane mici și contrast.** În „Descoperă”, la 320 × 568, săgețile sunt tăiate și indicatorii cardurilor cad sub ecran. Fă înălțimea cardului flexibilă și păstrează navigarea vizibilă. Contrastul etichetei mici `#9C7844` pe cardul `#FCF6EA` este 3,76:1. Du-l la cel puțin 4,5:1 și verifică textele peste toate decorurile, cu textul mărit la 200%. [Carusel](VerseScroll.tsx) · [Stiluri](detailStyles.ts) · [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- **Cititoare de ecran și tastatură.** Pe web, pagina rămâne `lang="en"` după trecerea la RO, iar bulinele din „Descoperă” se numesc tot „Card 1”, „Card 2”. Localizează etichetele, mută focalizarea la titlul ecranului nou, anunță ziua și starea fiecărei luminițe și verifică țintele tactile la 48 × 48 dp. Testează cu TalkBack, VoiceOver și tastatura, inclusiv revenirea din overlay. [Limbi și navigare](App.tsx) · [Carusel](VerseScroll.tsx) · [Ghid Android](https://developer.android.com/guide/topics/ui/accessibility/apps)
- **Quiet Shield pe Android.** Explică permisiunile și regula de deblocare înainte de activare. Ecranul de blocare are o singură acțiune, care deschide răgazul. Adaugă o ieșire temporară și un mod clar de oprire. Testează permisiuni retrase, repornire, trecerea peste miezul nopții și consumul bateriei. Pregătește declarația din Play Console pentru serviciul `specialUse`. [Serviciul Android](modules/tova-android/android/src/main/java/expo/modules/tovaandroid/QuietShieldService.kt) · [Ghid Play Console](https://support.google.com/googleplay/android-developer/answer/13392821)

### Următorul pas

- **Widget.** Verifică actualizarea la schimbarea zilei fără să deschizi aplicația, concordanța cu răgazul de dimineață și versetele lungi în mai multe dimensiuni. Widgetul cere actualizare la 30 de minute și poate scurta textul după 5 rânduri. Pentru dimensiunea mică, prioritizează versetul și referința. [Widget Android](modules/tova-android/android/src/main/res/layout/tova_verse_widget.xml) · [Ghid de actualizare](https://developer.android.com/develop/ui/views/appwidgets/advanced)
- **Conținut și date personale.** Afișează consecvent ediția sau marcajul „parafrazare” în răgazuri, carduri, widget și partajare. Verifică referințele și drepturile înainte de a introduce alte traduceri. Explică în Setări unde se păstrează jurnalul și ce se întâmplă la dezinstalare sau schimbarea telefonului. Adaugă export și ștergere cu confirmare. [Conținut](daily.extra.ts) · [Partajare](share.ts) · [Exemplu de condiții editoriale](https://www.crossway.org/permissions/)
- **Performanță și verificări automate.** Exportul web are 9,7 MB pe disc înainte de compresia de transfer. Încarcă întâi decorul necesar și măsoară pornirea pe un Android modest. Adaugă în CI verificarea TypeScript și teste pentru reluare, salvare și schimbarea datei înainte de buildul APK. Actualizează roadmapul, care încă descrie jurnalul, stările și widgetul ca idei viitoare. [Preîncărcare](App.tsx) · [Workflow Android](.eas/workflows/android-apk.yml) · [Roadmap](IDEI_SI_ROADMAP.md)

## Idei din discuții cu utilizatori

| Ce au spus utilizatorii | Ce putem păstra sau testa în Tova |
| --- | --- |
| Un utilizator caută un verset zilnic pe ecranul blocat și un widget fără achiziții în aplicație. [r/Bible](https://www.reddit.com/r/Bible/comments/1xm55rh/daily_bible_verses/) | Păstrează gratuit widgetul Android și testează interesul pentru un widget iOS pe ecranul blocat. |
| Un utilizator cere un verset zilnic pe care să-l poată studia și asupra căruia să reflecteze. [r/Christianity](https://www.reddit.com/r/Christianity/comments/1pvit9d/is_there_daily_bible_verse_app_website_that_i_can/) | Păstrează reflecția scurtă și întrebarea personală. Adaugă „Citește pasajul în context” pentru cei care vor să continue. |
| Utilizatori Android și iOS cer ediții biblice precise. În recenziile românești sunt apreciate lectura offline, lipsa reclamelor și păstrarea ediției alese. [r/Catholicism](https://www.reddit.com/r/Catholicism/comments/1rn0w3t/daily_bible_verse/) · [r/Christian](https://www.reddit.com/r/Christian/comments/1p8q3cq/looking_for_a_kjvesv_daily_verse_ios_app/) · [Recenzii Google Play](https://play.google.com/store/apps/details?hl=ro&id=com.biblialive.ro) | Păstrează lectura offline. Afișează sursa textului și întreabă utilizatorii RO/EN ce ediții folosesc. Dacă adaugi un selector, salvează alegerea. |
| Un utilizator spune că uită să se roage, se simte vinovat când ratează o zi și preferă mementourile simple. [r/Prayer](https://www.reddit.com/r/Prayer/comments/1s2dyzb/how_to_get_back_into_a_daily_prayer_habit/) | Păstrează luminițele și mementourile opționale. Oferă o revenire simplă după o pauză, cu „Începe răgazul de azi”. |
| Mai mulți comentatori spun că o pauză de câteva secunde îi ajută să observe când deschid o aplicație din reflex. [r/productivity](https://www.reddit.com/r/productivity/comments/14i9ve5/does_anyone_else_feel_like_apps_that_limit_screen/) | Testează în Quiet Shield un mod opțional cu un verset scurt și două acțiuni clare, „Încep răgazul” și „Continuă pentru 5 minute”. |

Aceste discuții oferă idei pentru un test cu utilizatori Tova. Nu estimează cererea pentru fiecare funcție.

## Ce am verificat

TypeScript și exportul web au trecut. În Chromium am parcurs ecranele principale și am confirmat că o notă salvată din „Cum te simți?” și limba română se păstrează după reîncărcare. Am inspectat codul nativ și previzualizările locale. Rămân de testat APK-ul curent pe telefon, livrarea mementourilor, widgetul pe launcher, Quiet Shield și cititoarele de ecran.
