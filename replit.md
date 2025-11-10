# FABS GPT - AI Chat System

## Overview

FABS GPT is a multi-modal AI chat application that provides conversational AI, image generation, code execution, and AI agent capabilities. The application serves as a productivity tool with a clean, modern chat interface designed for embeddability and professional use. It supports multiple AI providers (OpenAI and Google Gemini) and offers distinct modes for different use cases: chat, image generation, code playground, and AI agents.

### Recent Updates (November 2025)
- ✅ **Production Database**: Migrated to PostgreSQL with persistent storage using Neon HTTP driver
- ✅ **Voice Chat Mode**: Added "Talk Mode" with speech-to-text (Web Speech API) and text-to-speech (OpenAI TTS)
- ✅ **Conversation Persistence**: Auto-loads most recent conversation on page load
- ✅ **UX Improvements**: "New Chat" no longer creates empty database records; conversations created on first message
- ✅ **Neon Cyberpunk Theme**: Dark background with neon violet (280° 85% 65%), purple (270° 85% 70%), and magenta (320° 85% 65%) accents
- ✅ **Tone-Adaptive AI**: System prompt instructs AI to match user's conversational tone, recognize humor, and adapt communication style
- ✅ **Database Cleanup**: Removed test conversation artifacts; fresh start for production use

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server with HMR (Hot Module Replacement)
- Wouter for client-side routing (lightweight alternative to React Router)
- TanStack Query (React Query) for server state management and data fetching

**UI Component System**
- Radix UI primitives for accessible, unstyled component foundations
- shadcn/ui component library built on top of Radix UI with the "new-york" style variant
- Tailwind CSS for utility-first styling with custom design tokens
- CSS variables for theming (light/dark mode support)
- Custom design system based on modern chat interfaces (ChatGPT, Claude, Linear-inspired)

**State Management Strategy**
- TanStack Query for async server state with aggressive caching (staleTime: Infinity)
- React hooks for local component state
- Context API for sidebar state and theme management
- **isNewChatRef** flag prevents auto-reload after "New Chat" button click

**Key Design Decisions**
- Conversation-first layout with maximum readability
- Full viewport height layout (h-screen) with fixed header, scrollable message area, and sticky input
- Max conversation width of 3xl for optimal reading experience
- Distinct visual treatment for user vs AI messages (right-aligned with background vs left-aligned minimal)
- **Voice Chat Toggle**: Button switches between Chat Mode (keyboard) and Talk Mode (voice)
  - Chat Mode: Traditional text input with send button
  - Talk Mode: Microphone button for voice input, AI responses spoken aloud
  - Web Speech API for speech-to-text (client-side, no API needed)
  - OpenAI TTS API for text-to-speech responses (alloy voice, 4000 char limit)

### Backend Architecture

**Server Framework**
- Express.js for HTTP server and API routing
- Custom middleware for request logging and JSON response capture
- Vite middleware integration for development with SSR capabilities

**AI Integration Strategy**
- OpenAI client for GPT-based chat and image generation
- Google Gemini (via @google/genai) for alternative AI model access
- Both clients configured to use Replit's AI Integrations service via custom base URLs
- Provider selection exposed in UI for user choice between OpenAI and Gemini

**Data Storage Design** (Updated: November 2025)
- **Production PostgreSQL storage** using Neon serverless database
- **HTTP-only driver** (`drizzle-orm/neon-http` + `neon()` function) for Replit compatibility
  - Avoids WebSocket issues in Replit environment
  - Uses HTTP fetch for all database operations
  - Configured with `fetchConnectionCache: true` for sub-10ms queries
- Storage interface (IStorage) abstracts database operations
- Schema defined with Drizzle ORM for type-safe database access
- Four main entities: Conversations, Messages, GeneratedImages, CodeExecutions
- Cascade deletion for related entities when conversations are deleted
- **Conversation auto-loading**: Most recent conversation loads automatically on page load
- **Deferred conversation creation**: New conversations created only when first message is sent (prevents empty records)

**API Structure**
- RESTful endpoints under `/api/*` prefix
- Conversation management: POST/GET conversations, GET messages by conversation
- Streaming support for chat responses
- Image generation with provider selection
- Code execution endpoints (planned)
- Agent endpoints (planned)

### Database Schema

**Tables & Relationships**
- `conversations`: Stores conversation metadata (id, title, mode, createdAt)
  - Mode enum: "chat" | "image" | "code" | "agent"
- `messages`: Chat messages linked to conversations (id, conversationId, role, content, type, metadata, createdAt)
  - Role enum: "user" | "assistant" | "system"
  - Type enum: "text" | "image" | "code"
- `generated_images`: Image generation history (id, conversationId, prompt, imageUrl, model, createdAt)
- `code_executions`: Code execution results (id, conversationId, code, language, output, createdAt)

**Schema Validation**
- Zod schemas auto-generated from Drizzle schema using drizzle-zod
- Client and server share schema types via `@shared/schema` module
- Insert schemas omit auto-generated fields (id, createdAt)

**Migration Strategy**
- Drizzle Kit configured for PostgreSQL dialect
- Migrations output to `/migrations` directory
- Database URL from environment variable (DATABASE_URL)
- "db:push" script for schema synchronization during development

### Authentication & Authorization

Currently not implemented. The application is designed for single-user or trusted environments. Future implementation would require:
- Session management (connect-pg-simple already included as dependency)
- User authentication layer
- Per-user conversation isolation

## External Dependencies

### AI Services
- **Replit AI Integrations**: Proxy service providing OpenAI and Gemini API access
  - Environment variables: `AI_INTEGRATIONS_OPENAI_BASE_URL`, `AI_INTEGRATIONS_OPENAI_API_KEY`
  - Environment variables: `AI_INTEGRATIONS_GEMINI_BASE_URL`, `AI_INTEGRATIONS_GEMINI_API_KEY`
- **OpenAI SDK**: Chat completions and image generation
- **Google Gemini SDK** (@google/genai): Alternative AI model access

### Database & Storage
- **Neon Database**: PostgreSQL serverless database via @neondatabase/serverless
  - **HTTP driver** using `neon()` function (no WebSocket required)
  - Production-ready persistence with Replit compatibility
- **Drizzle ORM**: Type-safe database operations and schema management
  - Uses `drizzle-orm/neon-http` for HTTP-only connections
- **Drizzle Kit**: Database migrations and schema introspection

### UI Libraries & Frameworks
- **Radix UI**: Comprehensive set of accessible component primitives (30+ packages)
- **shadcn/ui**: Pre-built components following new-york style guide
- **Tailwind CSS**: Utility-first CSS framework with custom configuration
- **Lucide React**: Icon library for consistent iconography
- **cmdk**: Command palette component
- **date-fns**: Date manipulation and formatting
- **class-variance-authority**: Type-safe CSS variant management

### Development Tools
- **Vite**: Build tool with plugins for React, error overlay, and Replit integrations
- **TypeScript**: Type checking across client, server, and shared code
- **PostCSS**: CSS processing with Tailwind and Autoprefixer
- **esbuild**: Server bundle compilation for production

### Font Assets
- **Google Fonts**: Inter (primary UI), Architects Daughter, DM Sans
- **Geist Mono**: Monospace font (loaded from Google Fonts CDN)
- **JetBrains Mono**: Code blocks within messages