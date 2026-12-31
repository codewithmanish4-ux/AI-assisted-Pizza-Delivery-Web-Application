# CRUSTO Pizza Delivery App

A React and Vite frontend for browsing pizzas and building a local shopping cart.

## Project Overview

CRUSTO is a responsive pizza ordering frontend with a searchable, sortable menu, category filters, customizable pizza sizes/crusts/toppings, demo specials, sample review content and an interactive cart. Login/registration, address management, checkout and order confirmation are frontend demonstrations only. No real authentication, backend, database or payment processing is connected.

The app uses React Router for its page shell. `src/App.jsx` owns in-memory cart, address and demo order state and defines the app routes. `src/pages/HomePage.jsx` contains the homepage, while `src/pages/Stage3Pages.jsx` contains the login, address, checkout and order-confirmation demonstrations. Their styles are in `src/pages/HomePage.css`, `src/pages/Stage3Pages.css` and `src/pages/RouteTransitions.css`. `src/data/pizzaData.js` holds the menu, category groups and sample reviews; `src/utils/ordering.js` contains filtering, sorting, cart and price helpers; and `src/utils/ordering.test.js` tests those helpers. Global theme styles are in `src/index.css`, shared page styles are in `src/App.css`, and `src/main.jsx` mounts the app.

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
npm test
npm run preview
```

- `npm run build` creates a production build.
- `npm run lint` runs Oxlint.
- `npm test` runs the ordering helper tests with Node's built-in test runner.
- `npm run preview` serves the production build locally.

## Stage 4 — Database foundation

The Supabase JavaScript dependency is present, but the app is not connected to a Supabase project. The schema and catalog seed migrations are in `supabase/migrations`. They have had a static review for PostgreSQL 15+, but have not been run through a PostgreSQL parser or applied to a database. Before applying them to an existing project, check that the migration table names do not conflict with existing objects. No authentication, persisted address/cart, order API, or live payment integration is active yet.

When client integration is approved, configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in a local environment file. Keep service-role and payment-provider secrets server-side; never add them to a `VITE_` variable or commit them. Database security must rely on the migration's Row Level Security policies, not on keeping the public browser key secret.

## Current Stage

- Browse 18 pizzas by Classic, Veg, Non-Veg, Cheese Lovers or Signature Specials; search and sort by price.
- Customize pizza size, crust and extra toppings; cart totals reflect those options.
- Add pizzas or demo-priced specials to the cart, update quantities, remove items and see the subtotal.
- Read clearly labeled sample reviews; they are placeholders, not verified customer feedback.
- View the About section and responsive footer.
- Use frontend-only login/registration, address book, payment-method selection and simulated order confirmation screens.
- Product photos and display fonts are loaded from external image/font services.
- Cart, addresses and demo order state exist only in the current app session and are not saved to a backend.
- Authentication, payment processing, delivery, backend services and database integration are not connected. Do not enter real payment credentials.
