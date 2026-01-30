# Calisthenics PRO - Training Management App

A coach-customer training workflow app built with Next.js, Firebase, and TypeScript.

## Features

- **Google Sign-In** via Firebase Authentication
- **Role-based interfaces**: Coach vs Athletes
- **Coach Dashboard**: Create exercises, build workouts, manage customers
- **Customer Dashboard**: View assigned workouts, complete sessions with timer
- **Built-in Timer**: Sets, reps, and rest tracking
- **Feedback System**: Comments per exercise and workout

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable **Authentication** → Sign-in method → Google
4. Enable **Firestore Database**
5. Get your config from Project Settings → General → Your apps → Web app

### 3. Environment Variables

Copy `.env.local.example` to `.env.local` and fill in your Firebase credentials:

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```


### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/                  # Next.js App Router
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Main page with auth flow
│   └── globals.css       # Global styles
├── components/
│   ├── ui/               # Reusable UI components
│   ├── coach/            # Coach-specific components
│   └── customer/         # Customer-specific components
├── hooks/
│   ├── useAuth.ts        # Authentication hook
│   └── useTimer.ts       # Workout timer hook
├── lib/
│   ├── firebase.ts       # Firebase configuration
│   └── store.ts          # Zustand state management
└── types/
    └── index.ts          # TypeScript interfaces
```

## User Roles

### Coach
- Create and manage exercises (sets, reps, rest time)
- Build workouts from exercises
- View and manage customers
- Receive feedback from customers

### Customer
- View assigned workouts
- Complete workout sessions with guided timer
- Track progress (sets completed, rest periods)
- Leave feedback for coach

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Auth**: Firebase Authentication
- **Database**: Firestore
- **State**: Zustand
- **Styling**: Tailwind CSS
- **Language**: TypeScript

## License

MIT
