# 🎵 Aura Music — Modern Android Music Player

Ek sleek, modern aur powerful Android Music Player jo aapke offline gaano ko premium look aur feel ke saath play karta hai.

---

## 📱 Apne Android Phone Me Kaise Chalayein? (Step-by-Step)

Aapko kisi bhi heavy Android Studio ya USB debugging ki zaroorat nahi hai. Aap seedha **Expo Go** app se ise test kar sakte hain:

### Step 1: Phone me Expo Go install karein
- Apne Android phone me **Google Play Store** kholein.
- **Expo Go** search karke install karein.

### Step 2: Computer aur Phone ko same Wi-Fi se connect karein
- Make sure aapka laptop/PC aur aapka phone **ek hi Wi-Fi network ya phone ke Mobile Hotspot** se jude hon.

### Step 3: Project start karein
Terminal me `Music Universe` folder ke andar ye command chalayein:

```bash
npx expo start -c
```

### Step 4: QR Code Scan karein
1. Terminal me ek **QR Code** appear hoga.
2. Apne phone me **Expo Go** app kholein.
3. **"Scan QR code"** par tap karein aur terminal ka QR code scan karein.
4. Kuch hi seconds me Music Universe app aapke phone me khul jayega!

---

## ✨ Features

- 🎧 **Auto Storage Scanner**: Phone ke local music files automatically scan karta hai.
- 📂 **Pick File Button**: Phone ke kisi bhi folder (Downloads, WhatsApp, etc.) se manually audio file select karne ka option.
- 🎛️ **Full Playback Controls**:
  - Play / Pause
  - Next / Previous track
  - Seekbar / Slider (aage-piche karne ke liye)
  - Shuffle & Repeat mode
- 💿 **Rotating Vinyl Animation**: Gana bajte waqt full-screen player me spinning vinyl disc animation.
- 🌙 **Modern Dark Theme**: Deep charcoal/slate background with neon purple accents.
- 🔊 **Background Playback**: Screen lock hone par ya app minimize hone par bhi audio continue rehta hai.
- 🌐 **Offline First**: Bina internet ke pure offline tracks smoothly play karta hai (test karne ke liye royalty-free sample tracks bhi included hain).

---

## 🛠️ Project Structure

- `App.js` — Main root entry point with StatusBar and Providers
- `src/context/AudioContext.js` — Global audio player state and playback engine
- `src/screens/HomeScreen.js` — Song list with search & permission banner
- `src/components/MiniPlayer.js` — Bottom floating player bar
- `src/components/FullPlayerModal.js` — Full player with vinyl animation & seek scrubber
- `src/components/SongItem.js` — Track row item with active indicators
- `src/components/Header.js` — Top bar with scan & add buttons
- `src/services/sampleSongs.js` — Default sample tracks for immediate testing
- `src/utils/formatters.js` — Milliseconds to `MM:SS` converter
