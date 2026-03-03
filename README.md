# SnapFloat 📸

A premium React Native screen capture application with a draggable floating button, beautiful dark theme, and gesture-driven actions. Built with Clean Architecture, robust state management, and modern Expo tooling.

## Architecture

The system follows a feature-driven Clean Architecture approach separating core domains:

```text
src/
├── app/                  # App entry, providers, navigation logic
├── features/             # Domains (capture, gallery, settings)
│   ├── [domain]/hooks    # Business logic & state integration
│   ├── [domain]/services # Device APIs & external interactions
│   └── [domain]/screens  # Presentation layer
├── shared/               # Components, theme, hooks, utilities
└── store/                # Global Zustand state + MMKV persistence
```

### Key Libraries

- **Expo 52 + React Native 0.76**: The core framework.
- **Expo Media Library + File System**: To save and view screenshots locally.
- **React Native View Shot**: Crucial for capturing React Native root views into image buffers.
- **Zustand + React Native MMKV**: Ultra-fast state management and setting persistence.
- **React Native Reanimated 3**: Smooth 120fps animations for toggles, floating button pulses, and scaling effects.
- **React Native Gesture Handler**: Seamless 60fps dragging of the floating capture button regardless of JS thread load.

## Features

- **Draggable Capture Button**: A transparent, pulsing overlay button that persists its position between app launches.
- **Shake to Capture**: Optional background accelerometer listening to trigger screen captures on device shake.
- **Auto-scroll Capture Setup**: Foundation for capturing scrollable content by simulating scroll actions and joining frames.
- **Dark Theme First**: Elegant deep-black and teal color scheme designed for OLED screens and premium feel.
- **Full Media Management**: Native gallery view, preview overlays, one-tap sharing, and direct file deletion.

## Security & Privacy Guidelines Followed

- Permissions are requested strictly on-demand (e.g., when trying to take the first screenshot, not on launch).
- No data leaves the device without explicit user intent (e.g. via the OS sharing menu).
- Adhered to strict TypeScript typing avoiding any loose `any` declarations.

## Running Locally

1. `npm install`
2. `npx expo start`
3. Press `a` to run on an active Android emulator or connected device.
