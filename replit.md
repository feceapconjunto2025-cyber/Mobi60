# Overview

Mobi60 is a senior-focused mobility application designed to provide accessible transportation services for elderly passengers. The platform connects passengers with trained drivers through an intuitive, accessibility-first interface featuring large buttons, high contrast, and simplified navigation. Built as a full-stack web application, it supports both passenger and driver workflows including trip requests, destination management, real-time tracking, and driver availability.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

**Framework & UI Library**
- React 18 with TypeScript for type safety and modern component development
- Vite as the build tool for fast development and optimized production builds
- Wouter for lightweight client-side routing instead of React Router
- shadcn/ui component library with Radix UI primitives for accessible, customizable components
- Tailwind CSS for utility-first styling with custom design tokens

**State Management & Data Fetching**
- TanStack Query (React Query) for server state management, caching, and data synchronization
- Context API for authentication state (AuthContext) shared across the application
- Local component state for UI interactions and form management

**Key Design Decisions**
- Accessibility-first approach with large touch targets, high contrast colors, and clear typography
- Mobile-first responsive design optimized for elderly users
- Real-time map integration using Leaflet for location visualization
- Form validation using React Hook Form with Zod schema validation

## Backend Architecture

**Server Framework**
- Express.js as the HTTP server with TypeScript
- RESTful API design pattern for client-server communication
- Middleware-based request processing for logging, JSON parsing, and error handling

**Database & ORM**
- PostgreSQL as the primary relational database (via Neon serverless)
- Drizzle ORM for type-safe database queries and schema management
- Schema-first approach with Zod validation derived from Drizzle schemas
- In-memory storage implementation (MemStorage) for development/testing with interface-based abstraction for easy database swapping

**Data Model**
- Users table: Stores passenger and driver account information with role differentiation (isDriver flag)
- Drivers table: Extended profile for drivers including CPF, CNH, vehicle details, availability status, and ratings
- Destinations table: User-saved locations with coordinates and custom icons
- Trips table: Core business entity tracking origin, destination, driver assignment, status, pricing, and ratings

**API Structure**
- Authentication endpoints: `/api/auth/register`, `/api/auth/login`
- User management: CRUD operations on user profiles
- Driver operations: Availability toggling, trip acceptance, earnings tracking
- Trip lifecycle: Creation, status updates, driver assignment, completion
- Destination management: Save, retrieve, update, delete favorite locations

## External Dependencies

**Third-Party Services**
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling via `@neondatabase/serverless`
- **Google Maps API**: Implied for geocoding and location services (referenced in requirements but not yet implemented)
- **Google Cloud Storage**: Document storage for driver verification (CNH, vehicle documents) - mentioned in requirements but not implemented
- **Firebase Authentication**: OAuth integration for Google Sign-In - mentioned in requirements but not implemented

**Development Tools**
- **Replit Platform**: Development environment with custom Vite plugins for runtime error overlay, cartographer, and dev banner
- **Drizzle Kit**: Database migration and schema management CLI
- **TypeScript**: Static type checking across frontend and backend

**UI Component Libraries**
- Radix UI: Comprehensive set of accessible, unstyled component primitives
- Lucide React: Icon library for consistent iconography
- React Icons: Additional icon sets (Font Awesome)
- Leaflet: Open-source mapping library with OpenStreetMap tiles

**Key Architectural Decisions**
- Monorepo structure with shared schema definitions between client and server
- Type-safe API contracts using Zod schemas that sync with database models
- Client-side authentication using localStorage persistence (mobi60_auth key stores user/driver data)
- Modular storage interface allowing database implementation swapping without code changes
- Progressive enhancement strategy supporting both standard and accessible vehicle types
- Isolated auth context module (client/src/contexts/auth-context.tsx) to prevent circular dependencies between App.tsx and page components
- Protected routes with auth initialization guard to prevent race conditions on localStorage hydration

# Recent Changes

## Authentication & Route Guards (September 30, 2025)
- **Implemented localStorage persistence**: Auth state (user/driver data) now persists across page refreshes using the `mobi60_auth` localStorage key
- **Fixed race condition**: Added `isInitialized` state to AuthContext to ensure protected routes wait for localStorage to load before making redirect decisions
- **Fixed route parameter forwarding**: ProtectedRoute component now properly forwards all route params using `{...props}` spread to wrapped components
- **PostgreSQL migration**: Migrated from in-memory storage to PostgreSQL with Drizzle ORM for production-ready data persistence
- **Profile photo upload**: Added base64 photo storage with 5MB file size validation
- **Phone validation**: Implemented 15-digit character limit for phone number inputs
- **Driver registration**: Removed Google OAuth from driver signup flow, kept for regular users