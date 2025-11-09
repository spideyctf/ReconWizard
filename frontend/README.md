# ReconWizard Frontend

Modern React-based frontend for the ReconWizard reconnaissance platform.

## Tech Stack

- **React 18** with TypeScript
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Neon Green & Black** theme

## Getting Started

### Prerequisites

- Node.js 16+ and npm

### Installation

```bash
npm install
```

### Development

```bash
npm start
```

Runs the app in development mode at [http://localhost:3000](http://localhost:3000).

### Build

```bash
npm run build
```

Creates an optimized production build in the `build` folder.

## Project Structure

```
frontend/
├── public/          # Static assets
├── src/
│   ├── components/  # React components
│   ├── types/       # TypeScript types
│   ├── App.tsx      # Main app component
│   └── index.tsx    # Entry point
├── package.json
└── tsconfig.json
```

## Available Routes

- `/` - Home/Landing page
- `/features` - Features overview
- `/docs` - Documentation
- `/web` - WebAppRecon interface
- `/reports` - Reports view
- `/dashboard` - Analytics dashboard

## Styling

This project uses Tailwind CSS with a custom neon green (#00ff41) and black theme.

## Backend Integration

The frontend connects to the backend server running on `http://localhost:3001` by default.
