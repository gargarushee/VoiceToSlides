# Replit.md

## Overview

Employee Engagement Pulse is a comprehensive AI-powered platform that monitors, analyzes, and improves workplace engagement through Slack integration, sentiment tracking, and advanced analytics. The system automatically processes team communications, tracks recognition patterns, monitors burnout signals, and provides managers with actionable insights and coaching recommendations. It features real-time sentiment analysis, milestone detection, wellness nudges, customizable surveys, and detailed reporting with department comparisons and trend analysis.

## Recent Changes (August 16, 2025)

✓ Complete transformation from SlideGen to Employee Engagement Pulse system
✓ Implemented comprehensive database schema with 12+ tables for engagement tracking
✓ Built AI-powered sentiment analysis using OpenAI GPT-4o model
✓ Added Slack integration for real-time message processing and bot interactions
✓ Created advanced analytics service with trend analysis and department comparisons
✓ Implemented recognition tracking with emoji-based sentiment mapping
✓ Built survey system with pulse checks and response tracking
✓ Added milestone detection and notification system
✓ Created wellness nudging system with burnout monitoring
✓ Built comprehensive REST API with 50+ endpoints
✓ Added weekly report generation with AI-powered insights and coaching tips

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client is built with React and TypeScript using Vite as the build tool. The modern dashboard UI leverages shadcn/ui components with advanced data visualization using Recharts for analytics charts and trend displays. TailwindCSS provides utility-first styling with a custom design system featuring gradients, glass effects, and smooth animations. The application uses Wouter for lightweight client-side routing and TanStack Query for real-time data fetching and caching of engagement metrics.

### Backend Architecture
The server is an Express.js application with a comprehensive service layer architecture. Core services include AnalyticsService for engagement metrics calculation, SlackService for real-time message processing and bot interactions, and dedicated services for survey management, milestone detection, and wellness monitoring. The system integrates with OpenAI's GPT-4o model for sentiment analysis, keyword extraction, toxicity detection, and AI-powered coaching recommendations.

### Data Storage & Schema
The application uses a sophisticated PostgreSQL database with Drizzle ORM featuring 12+ specialized tables: users, sentiment_entries, recognition_entries, surveys, survey_responses, milestones, alert_configs, emoji_mappings, weekly_reports, wellness_nudges, integrations, workload_entries, company_config, and daily_aggregates. The schema supports multi-language sentiment tracking, customizable emoji mappings, complex analytics aggregation, and historical trend analysis.

### AI & Analytics Engine
Advanced sentiment analysis processes Slack messages in real-time using OpenAI's API with fallback keyword-based analysis. The system tracks emotional patterns, detects toxicity, extracts keywords, and monitors burnout signals. Analytics service calculates engagement scores, generates department comparisons, identifies trends, and produces AI-powered insights with actionable coaching recommendations for managers.

### Integration Layer
Comprehensive Slack integration handles real-time event processing, emoji-based recognition tracking, milestone detection, survey distribution, and wellness nudge delivery. Webhook endpoints process Slack events, reactions, and user interactions. The system supports calendar integration (Google/Outlook) for workload correlation and project management tool integration (Jira/Trello) for task tracking.

### API Architecture
RESTful API with 50+ endpoints organized by functionality: analytics metrics, sentiment tracking, recognition management, survey operations, milestone monitoring, alert configuration, wellness management, and integration controls. Advanced endpoints include AI-powered message analysis, coaching tip generation, weekly report creation, and real-time dashboard data aggregation.

### Validation and Type Safety
Comprehensive Zod schemas provide runtime validation for all data types including sentiment entries, survey structures, analytics metrics, and integration configurations. TypeScript ensures compile-time safety across the full stack. The shared schema enables consistent type checking between frontend components and backend services.

## External Dependencies

**Frontend Libraries**
- React 18 with TypeScript for modern component-based UI
- Vite for fast development builds with HMR support
- TanStack Query for real-time data synchronization and caching
- Wouter for lightweight client-side routing
- shadcn/ui component library built on Radix UI primitives
- TailwindCSS for utility-first styling with custom gradient themes
- Recharts for interactive analytics dashboards and trend visualization
- Framer Motion for smooth animations and transitions

**Backend Services**  
- Express.js web framework with TypeScript and service architecture
- OpenAI API integration for sentiment analysis, toxicity detection, and AI insights using GPT-4o model
- AnalyticsService for engagement metrics, trend analysis, and department comparisons
- SlackService for real-time message processing, bot interactions, and webhook handling
- Advanced sentiment analysis with keyword extraction and emotion tracking
- Automated wellness monitoring and burnout detection algorithms

**Database and Analytics**
- PostgreSQL with comprehensive schema for engagement tracking (12+ specialized tables)
- Drizzle ORM for type-safe database operations and complex aggregations
- Daily aggregates table for performance optimization of historical data
- Multi-language sentiment support with customizable emoji mappings
- Historical trend tracking with department-level analytics and comparisons

**Integration Platform**
- Slack Bot API for real-time event processing and survey distribution
- Webhook handlers for Slack events, reactions, and milestone detection
- Calendar integration support (Google/Outlook) for workload correlation
- Project management integration (Jira/Trello) for task tracking and burnout prevention
- Email digest system for weekly manager reports and coaching recommendations

**Development Tools**
- ESBuild for production server bundling
- TypeScript compiler for type checking
- Replit-specific development plugins for enhanced debugging