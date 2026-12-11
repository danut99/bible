# Tova · Idei, Funcționalități Unice & Roadmap

## 1. Ce este deja implementat (v0.1)
- **Identitate vizuală & Brand:** Tova (din ebraicul *tov* = „bun”, Geneza 1:31) + logo cu felinar ambrat + păstor animat 2D.
- **Povestea de început (Geneza 1–2):** 8 pași cu treceri line, balon de text lângă păstor, vizibil corect inclusiv pe `320×640`.
- **Ecran principal dinamic:** adaptat automat după ora zilei (**Dimineață · Zi · Seară**), cu 3 ipostaze de păstor și bara cu luminițele săptămânii (`L–D` / `M–S`).
- **Răgazul zilnic în 3 pași:** `Verset` · `Reflecție` (cu exemple biblice/reale + întrebare personală) · `Rugăciune & liniște` (cu cronometru 1/2/3 min care se pune pe pauză dacă părăsești aplicația). 21 de momente offline (7 dimineață + 7 zi + 7 seară).
- **Descoperă:** carusel orizontal ilustrat cu 40 de carduri în 4 categorii (**10 Personaje** în ordine cronologică, **10 Minuni**, **10 Pilde**, **10 Versete**).
- **Versete salvate & Share:** favorite salvate local (`AsyncStorage`) + buton **Share / Trimite** (meniu nativ pe mobil, copiere pe web).
- **Setări & Notificări locale:** 3 notificări blânde zilnice (**Dimineața · În timpul zilei · Seara**) via `expo-notifications`, complet **EN / RO** (default `EN`) cu steaguri vectoriale.

---

## 2. Funcționalități unice pentru v1.1 – v1.5 (inspirate din lipsurile altor aplicații)

### A. „Un lucru bun de azi” — Micro-jurnal de 1 rând *(prioritate #1)*
- **De ce e unic:** leagă direct numele **Tova** (*„bun”*) de un obicei zilnic simplu, fără jurnale greoaie.
- **Cum funcționează:**
  - La pasul 3 din **Momentul de seară**, apare un câmp opțional de 1 rând: *„Ce lucru bun ai văzut azi?”* / *„One good thing from today”*.
  - Se salvează privat local în `AsyncStorage` (`tova.good-things.v1`) cu data.
  - În ecranul de **Favorite** (`♡`), apar 2 tab-uri curate: **`Versete`** | **`Jurnal (Tova)`**, unde poți reciti oricând lucrurile bune adunate.

### B. „Cum te simți acum?” — Ajutor instant pe stare (SOS de 20 secunde)
- **De ce e unic:** când ești stresat, obosit sau nu poți dormi, primești pace în 1 atingere, fără 5 meniuri.
- **Cum funcționează:**
  - 5 stări clare: *Stresat · Obosit · Singur · Am o decizie · Recunoscător*.
  - Îți afișează imediat: 1 verset potrivit + 1 rugăciune de 15 secunde + (opțional) un cerc blând de respirație ghidată (`Inspiră 4s · Expiră 4s`) animat cu `Animated`.

### C. Clopoțel fin & sunet ambiental la cronometrul de rugăciune
- **De ce e unic:** utilizatorii pot închide ochii în timpul rugăciunii fără să verifice ecranul (funcție pentru care Hallow/Abide cer abonament mare).
- **Cum funcționează:**
  - Adăugăm `expo-audio` + 1–2 fișiere audio foarte mici (`.mp3` / `.m4a` sub 100 KB): un clopoțel cald la `0:00` și opțional un toggle de sunet ambiental blând (valuri / liniște).

### D. Conținut extins la 30 de zile
- Extindem [daily.ts](./daily.ts) și [daily.en.ts](./daily.en.ts) de la 7 zile la **30 de zile** (90 de momente: 30 dimineață + 30 zi + 30 seară), ca aplicația să nu se repete timp de o lună întreagă.

---

## 3. Upgrade-uri native (după primul build pe telefon via EAS Build)

### A. Optimizare imagini (înainte de publicare)
- Convertim PNG-urile mari (`2.0–2.4 MB` fiecare) din `assets/onboarding/` în `.webp` comprimat — scade dimensiunea aplicației de la ~33 MB la **~5–6 MB** și face tranzițiile instant.
- Opțional: înlocuim fundalurile Home cu cele 3 decoruri dedicate din [DECORURI_HOME.md](./DECORURI_HOME.md) + particule discrete de sezon în cod (0 MB în plus).

### B. Widget pe Home Screen & Lock Screen
- **iOS (Expo 58):** `expo-widgets` (componente React, fără SwiftUI manual) — `accessoryRectangular` pe Lock Screen + `systemSmall`/`systemMedium` pe Home Screen cu versetul zilei.
- **Android:** `react-native-android-widget` cu cardul versetului zilei.

### C. „Quiet Shield” — Blocare opțională de aplicații distractive (v1.5 / Pro)
- **Android:** modul nativ Kotlin cu `UsageStatsManager` + `SYSTEM_ALERT_WINDOW` (overlay Tova înainte să se deschidă Instagram/TikTok până termini momentul zilei; evităm `AccessibilityService` pentru aprobare ușoară în Google Play).
- **iOS:** Apple **Screen Time API** (`FamilyControls` + `ManagedSettings`, ex. prin `react-native-device-activity`) — necesită cont Apple Developer ($99/an) și aprobare manuală de la Apple pentru entitlement-ul `Family Controls` (1–3 săptămâni).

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
