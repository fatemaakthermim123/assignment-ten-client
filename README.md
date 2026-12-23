# GreenBasket - Smart Grocery Marketplace & Delivery System

## Purpose
A grocery marketplace where customers browse products, manage a cart, and place delivery orders online.
Store managers handle product listings and incoming orders, while admins oversee metrics, managers, and transactions.
Authentication, role-based access, Stripe checkout, and an AI shopping assistant support the full ordering flow.

## Live URL
LIVE_URL_HERE=https://greenbasket-kappa.vercel.app

## Key Features
- Home page with hero slider, shop-by-category, featured products, special offers, and how-it-works sections
- Product catalog with search/filtering and individual product detail pages
- Email/password and Google sign-in, registration, and role-based route guards for customer, manager, and admin
- Cart with add/update/remove/clear operations and live subtotal, discount, delivery charge, and payable total
- Checkout with delivery details and Stripe payment, plus payment success, cancel, and fail pages
- Customer dashboard, order history with order cancellation, and profile editing
- Manager dashboard, order management, and product add/edit/delete with image upload
- Admin dashboard with revenue and order-status charts, store manager management, and transactions view
- AI shopping assistant chat for product suggestions (customers only)
- Toast notifications and responsive Navbar/Footer layout

## Tech Stack
- Next.js 16.5.3 (App Router, cacheComponents, partialPrefetching) and React 19.3.1
- TypeScript with strict mode
- Tailwind CSS 4 via `@tailwindcss/turbopack` and shadcn `base-nova` UI primitives
- Better Auth with MongoDB adapter and JWT, plus native MongoDB driver
- Recharts for dashboard charts, Framer Motion for animation, and react-hot-toast for notifications

## npm packages used
- @base-ui/react ^1.9.0
- @better-auth/mongo-adapter ^1.7.30
- @shadcn/react ^0.3.1
- better-auth ^1.7.30
- class-variance-authority ^0.7.1
- cmdk ^1.1.1
- cn ^0.5.2
- date-fns ^4.4.0
- embla-carousel-react ^8.6.0
- framer-motion ^15.0.3
- input-otp ^1.5.0
- lucide-react ^1.94.0
- mongodb ^7.10.1
- next 16.5.3
- react 19.3.1
- react-day-picker ^10.0.3
- react-dom 19.3.1
- react-hot-toast ^2.6.1
- react-icons ^5.7.0
- react-resizable-panels ^4.27.5
- recharts ^3.11.3
- shadcn ^4.24.1
- shiki ^4.6.1
- tw-animate-css ^1.5.0
- @tailwindcss/turbopack 4.3.3
- @types/node ^20
- @types/react ^19
- @types/react-dom ^19
- eslint ^10
- eslint-config-next 16.5.3
- tailwindcss 4.3.3
- typescript ^5

## Environment Variables
- NEXT_PUBLIC_API_URL
- BETTER_AUTH_URL
- BETTER_AUTH_SECRET
- BETTER_AUTH_DB_URL
- GOOGLE_CLIENT_ID
- GOOGLE_CLIENT_SECRET

## How to run locally
1. From `client/`, install dependencies: `npm install`
2. Create a `.env` file in `client/` with the environment variable names listed above (values are not included here).
   `NEXT_PUBLIC_API_URL` should point to the API server origin without `/api`.
3. Start the development server: `npm run dev`
4. Open `http://localhost:3000` in your browser.
5. For a production build: `npm run build`, then `npm run start`.
6. For checks: `npm run lint` and `npx tsc --noEmit`.
