# Pizza Delivery App

A modern React and Vite application for browsing pizzas and building a pizza delivery ordering experience.

## Project Overview

This project provides the frontend foundation for a pizza delivery application. It currently uses a Vite-powered React starter interface and is being prepared for product browsing, cart management, checkout, authentication, and order tracking features.

The application is organized as a single-page React app with component markup in `src/App.jsx`, application mounting in `src/main.jsx`, and global and component styles in `src/index.css` and `src/App.css`.

## Technology Stack

- React 19
- React DOM 19
- Vite 8
- JavaScript ES modules
- CSS
- Oxlint
- npm

## Prerequisites

- Node.js 20.19 or newer, or 22.12 or newer
- npm

## Installation

From the project root:

```bash
cd pizza-delivery
npm install
```

## Development

Start the Vite development server:

```bash
npm run dev
```

Vite will print the local development URL in the terminal, typically `http://localhost:5173`.

Other available commands:

```bash
npm run build
npm run lint
npm run preview
```

- `npm run build` creates a production build.
- `npm run lint` runs Oxlint.
- `npm run preview` serves the production build locally.

## Current Project Status

The repository currently contains the default React + Vite starter application:

- React mounting and Strict Mode are configured.
- Vite development, build, preview, and Oxlint scripts are available.
- The starter counter and documentation interface are still present.
- Pizza menu, cart, checkout, authentication, and order-tracking features have not yet been implemented.
- Backend services, database integration, payment processing, and API communication are not currently connected to the frontend.
