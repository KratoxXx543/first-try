# Ember — Private Local AI

Ember is a privacy-first iOS/Android/web client for chatting with **your own** local models (Ollama, LM Studio, or any OpenAI-compatible server). Inspired by apps like Off Grid AI: no Ember account, no cloud inference in this build, chats and project documents stay on-device.

## What v1 includes

- Streaming chat against a local OpenAI-compatible `/v1` endpoint
- Model discovery and selection
- On-device chat history
- Projects with pasted documents used as private chat context
- Settings + local data wipe

## What v1 does *not* include yet

- True on-device GGUF/Metal inference without a computer (needs a native engine + EAS dev build)
- Image / video generation
- Voice mode

## Quick start

```bash
npm install
npx expo start
```

- Press `i` for iOS Simulator (macOS + Xcode)
- Scan the QR code with **Expo Go** on a phone
- Press `w` for web

### Point it at a local model server

1. Run [Ollama](https://ollama.com) (`ollama serve` + `ollama pull llama3.2`) or LM Studio’s local server
2. Open **Models** in Ember
3. Use `http://127.0.0.1:11434/v1` (Ollama) or `http://127.0.0.1:1234/v1` (LM Studio)
4. On a physical phone, replace `127.0.0.1` with your computer’s LAN IP

## Ship to TestFlight

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform ios
npx eas-cli@latest submit --platform ios
```

You need an Apple Developer account. Configure `ios.bundleIdentifier` in `app.json` if you want a different id.

## Privacy

- Chats, projects, and settings are stored with AsyncStorage on the device
- Requests go only to the server URL you configure
- There is no Ember backend in this repository
