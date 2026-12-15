# Tova · Idei, Funcționalități Unice & Roadmap

## 1. Ce este deja implementat (v0.1)
- **Identitate vizuală & Brand:** Tova (din ebraicul *tov* = „bun”, Geneza 1:31) + logo cu felinar ambrat + păstor animat 2D. Imaginile sunt în `.webp`.
- **Povestea de început (Geneza 1–2):** 8 pași cu treceri line, cu opțiunea „Intră direct în Tova”.
- **Ecran principal dinamic:** adaptat după ora zilei (**Dimineață · Zi · Seară**), cu luminițele săptămânii. Ziua Tova începe la 05:00, așa că un răgaz făcut după miezul nopții aparține serii dinainte.
- **Răgazul zilnic în 3 pași.** `Verset` · `Reflecție` · `Rugăciune & liniște` (cronometru de 1, 2 sau 3 minute). 90 de răgazuri offline în română și engleză, câte 30 pentru fiecare moment al zilei, cu reluare de la ultimul pas.
- **Descoperă.** Carusel cu 48 de carduri în română și engleză, câte 12 pentru Personaje, Minuni, Pilde și Versete.
- **Cititor de Biblie.** Pasajul complet și capitolul în context (Cornilescu 1924 / Berean Standard Bible), cu salvarea unui fragment în jurnal.
- **„Cum te simți?”** 5 stări (*Stresat · Obosit · Singur · Am o decizie · Recunoscător*), fiecare cu verset, explicație, rugăciune și notă proprie.
- **Jurnal „Un lucru bun de azi”.** Câmp opțional la finalul serii și în Favorite, alături de versete și rugăciuni salvate.
- **Insigne.** 10 insigne pentru momente, pilde, favorite și capitole citite.
- **Setări & Notificări locale:** 3 mementouri zilnice (**Dimineața · În timpul zilei · Seara**), interfață **EN / RO**.
- **Android:** widget cu versetul zilei (se actualizează la miezul nopții și când se schimbă decorul) și **Quiet Shield**, care pune pe pauză aplicațiile alese în fiecare moment al zilei până termini răgazul. Rămâne activ până îl oprești, inclusiv după repornirea telefonului.
- **Verificări automate:** `npm run typecheck` și `npm test` rulează în workflow-ul EAS înainte de buildul APK.

---

## 2. Funcționalități pentru v1.1 – v1.5

### A. Clopoțel fin & sunet ambiental la cronometrul de rugăciune
- Utilizatorii pot închide ochii în timpul rugăciunii fără să verifice ecranul.
- Adăugăm `expo-audio` + 1–2 fișiere audio foarte mici: un clopoțel cald la `0:00` și opțional un sunet ambiental blând.

### B. Statistici blânde pentru Quiet Shield
- „Ai ales liniștea de 12 ori săptămâna aceasta”, legat de insigne, fără să culpabilizeze.

### C. Export și backup al jurnalului
- Export JSON/text și import pe un telefon nou. Astăzi datele rămân doar local.

### D. Plan de lectură pe 7 sau 30 de zile
- De exemplu Psalmi sau Evanghelia după Ioan, folosind cititorul de Biblie existent.

### E. Revenire blândă după o pauză
- „Bine ai revenit, începe răgazul de azi”, fără sentimentul de vină după zilele ratate.

### F. Imagine pentru share
- Versetul pe decorul Tova, pentru WhatsApp și Instagram.

---

## 3. Upgrade-uri native

### A. iOS
- **Widget:** `expo-widgets` pe Home Screen și Lock Screen cu versetul zilei.
- **Cititorul de Biblie:** componenta DOM folosită pe iOS are nevoie de `react-native-webview`.
- **Quiet Shield:** Apple **Screen Time API** (`FamilyControls` + `ManagedSettings`). Necesită cont Apple Developer și aprobare de la Apple pentru entitlement-ul `Family Controls`.

### B. Google Play pentru Quiet Shield
- Declarația pentru serviciul în prim-plan `specialUse`, plus explicarea permisiunilor de acces la utilizare și afișare peste alte aplicații.

---

## 4. Plan de lansare & creștere organică
1. **Build de test pe telefon:** `eas login` → `eas build -p android --profile preview` (APK direct instalabil) / `-p ios --profile preview`.
2. **Feedback de la primii 10–15 oameni:** prieteni/familie care o folosesc 3–5 zile.
3. **App Store / Google Play ASO:**
   - EN: `Tova: Daily Bible Pause`
   - RO: `Tova: Răgaz biblic zilnic`
4. **Clipuri scurte organice (TikTok / Instagram Reels / YouTube Shorts — 10–15s, EN):**
   - *„I got tired of doomscrolling every morning, so I built a quiet 2-minute Bible app.”*
   - *„Why I named my app Tova (Genesis 1:31)”*
   - *„Meet Noah / David / Simon Peter in 15 seconds”* (swipe real prin **Discover**).
5. **Creștere din aplicație:** butonul **Share** deja implementat adaugă discret `(Referință · Tova)` la fiecare verset trimis pe WhatsApp / Mesaje.
