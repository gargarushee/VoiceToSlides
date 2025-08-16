# Replit.md

## Overview

SlideGen is a web application that transforms spoken transcripts into polished slide deck presentations. Users can input text transcripts (either by typing or file upload) and generate structured slide decks with customizable themes. The application uses OpenAI's GPT-4o model to intelligently parse transcripts and create presentation-ready slides with titles, bullet points, and speaker notes. Generated presentations can be exported in multiple formats including HTML (Reveal.js), PDF, and JSON.

## Recent Changes (August 16, 2025)

✓ Enhanced system prompt integration from user's attached specifications
✓ Improved error handling for OpenAI API quota issues with clear billing guidance
✓ Fixed TypeScript compilation errors in routes and storage
✓ Added comprehensive file upload validation and processing
✓ Implemented robust slide generation with fallback error messages
✓ Application is fully functional and ready for use once OpenAI billing is configured

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client is built with React and TypeScript using Vite as the build tool. The UI leverages shadcn/ui components built on top of Radix UI primitives for consistent, accessible design patterns. TailwindCSS provides utility-first styling with a custom design system featuring CSS variables for theming. The application uses Wouter for lightweight client-side routing and TanStack Query for server state management and caching.

### Backend Architecture
The server is an Express.js application written in TypeScript that serves both API endpoints and static files. The architecture follows a clean separation with dedicated services for slide generation and export functionality. The slide generator service integrates with OpenAI's API to transform transcripts into structured presentation data, while the export service handles conversion to various output formats including Reveal.js HTML and PDF generation via Puppeteer.

### Data Storage
The application uses a dual storage approach: a PostgreSQL database with Drizzle ORM for production data persistence, and an in-memory storage implementation for development/testing. The database schema includes tables for users and presentations, with presentations storing both metadata and the complete slide data as JSONB. Drizzle provides type-safe database operations and schema management.

### Authentication and Authorization
Currently implements a basic user system with username/password authentication stored in the database. Session management uses in-memory storage for development, with the architecture supporting more robust session stores for production deployment.

### API Design
RESTful API endpoints handle transcript processing, slide generation, and export operations. The `/api/generate-slides` endpoint accepts transcript text and generation parameters, returning structured presentation data. Export endpoints provide multiple output formats accessible via `/api/export/{format}/{id}` routes. File upload support includes validation for text, PDF, and Word document formats with a 5MB size limit.

### Validation and Type Safety
Zod schemas provide runtime validation for presentation data, ensuring generated slides conform to expected structure. TypeScript provides compile-time type safety across the entire application stack. The shared schema folder enables type consistency between client and server code.

## External Dependencies

**Frontend Libraries**
- React 18 with TypeScript for component-based UI development
- Vite for fast development builds and HMR
- TanStack Query for server state management and caching
- Wouter for lightweight client-side routing
- shadcn/ui component library built on Radix UI primitives
- TailwindCSS for utility-first styling

**Backend Services**  
- Express.js web framework with TypeScript
- OpenAI API integration for AI-powered slide generation using GPT-4o model
- Puppeteer for PDF generation from HTML presentations
- Multer for file upload handling with type and size validation

**Database and ORM**
- PostgreSQL as the primary database (configured for Neon serverless)
- Drizzle ORM for type-safe database operations and migrations
- Zod for runtime schema validation and type generation

**Development Tools**
- ESBuild for production server bundling
- TypeScript compiler for type checking
- Replit-specific development plugins for enhanced debugging