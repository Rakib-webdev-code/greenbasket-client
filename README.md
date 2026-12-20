# GreenBasket

GreenBasket is a Bangladesh focused online farmers' market that connects customers with trusted local grocery stores.

- Live client: https://greenbasket-client-woad.vercel.app
- API server: https://greenbasket-server-vert.vercel.app
- Server repository: https://github.com/Rakib-webdev-code/greenbasket-server

## Features

- **Customer:** browse and filter groceries, manage a cart, check out, track and cancel eligible orders, and update a profile.
- **Store manager:** manage store information and products, update order statuses, and view sales and inventory summaries.
- **Admin:** review platform metrics, manage store managers, and inspect payment transactions.
- **AI assistant:** ask for grocery suggestions and get relevant catalogue products.
- **Payments:** Cash on Delivery (COD) and SSLCommerz checkout.

## Tech stack

Next.js App Router, React, TypeScript, Tailwind CSS, React Hook Form, Zod, Recharts, Framer Motion (`motion`), and React Hot Toast. Authentication uses an httpOnly cookie served by the API.

## Environment variables

Set these in `.env.local` for local development. `.env.example` contains names and local placeholders only.

| Name | Purpose |
|---|---|
| `SERVER_URL` | API server base URL used by the Next.js rewrite. |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google Identity Services client ID. This is the only public client variable. |

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the local development server. |
| `npm run build` | Create and validate a production build. |
| `npm run start` | Serve the production build. |
| `npm run lint` | Run ESLint across the client. |

## Demo credentials

| Role | Email | Password |
|---|---|---|
| Admin | `admin@greenbasket.demo` | `Admin123` |
| Store manager | `manager.gulshan@greenbasket.demo` | `Manager123` |
| Customer | `customer@greenbasket.demo` | `Customer123` |

## npm packages

| Package | Purpose |
|---|---|
| `@hookform/resolvers` | Connects Zod schemas to React Hook Form. |
| `motion` | Provides subtle interface animations. |
| `next` | React framework, routing, rendering, and build tools. |
| `react` | Builds interactive user interfaces. |
| `react-dom` | Renders React in the browser. |
| `react-hook-form` | Manages form state and submissions. |
| `react-hot-toast` | Shows success and error notifications. |
| `recharts` | Renders dashboard charts. |
| `zod` | Validates form data and response shapes. |
| `@tailwindcss/postcss` | Integrates Tailwind CSS with PostCSS. |
| `@types/node` | Node.js TypeScript definitions. |
| `@types/react` | React TypeScript definitions. |
| `@types/react-dom` | React DOM TypeScript definitions. |
| `eslint` | Lints client source code. |
| `eslint-config-next` | Next.js ESLint rules. |
| `tailwindcss` | Utility CSS framework. |
| `typescript` | Type checking and JavaScript compilation. |

## Folder structure

```text
src/
  app/          App Router pages and global styles
  components/   Shared storefront, auth, and dashboard UI
  lib/          API clients, auth state, and cart state
```
