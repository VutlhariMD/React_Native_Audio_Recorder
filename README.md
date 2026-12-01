# Voice Recorder

A simple voice journal app built with React Native and expo, Allows you to record your voice and save your recordings and also play the recordings back when you want to play them.

## Features

- Record audio with the microphone (pause, resume, stop, discard)
- Microphone permission handling
- Rename and delete recordings
- Search recordings by name
- Microphone permission handling

## Tech Stack

- React Native
- Expo and Expo Router
- TypeScript
- expo-av (audio recording and playback)
- AsyncStorage (saving recording details)

## Getting Started

### Requirements

- Node.js (LTS version)
- Expo Go app on your phone, or an Android emulator

### Installation

```bash
git clone https://github.com/VutlhariMD/React_Native_Audio_Recorder.git
cd <your-project-folder>
npm install
```

### Run the app

```bash
npx expo start --lan
```

Then scan the QR code with Expo Go. If your phone and computer are on different networks, use:

```bash
npx expo start --tunnel
```

## How to Use

1. Tap the **Record** button to open the recording screen.
2. Allow microphone access when asked.
3. Tap the mic to start, then **Pause** or **Stop** when done.
4. Find your recording in the list. Tap it to play, rename or delete.
5. Use the search bar to find a recording by name.

## Author

Vutlhari Maswanganyi






























To make it installable

Run eas build -p android --profile preview. The README has the full steps, including setting "buildType": "apk" in eas.json to get an installable .apk.
Before building, replace support@example.com in app/settings.tsx and the com.yourname package id in app.json.
