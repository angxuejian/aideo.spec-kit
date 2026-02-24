# Project Context

## Purpose
Aideo Spec Kit is a Next.js-based web application that helps users transform text prompts into videos using AI services. It implements a three-step workflow: (1) text-to-scene conversion using LLMs, (2) scene-to-image generation, and (3) image sequence-to-video creation. The application features a minimalist black and white design with responsive mobile compatibility.

## Tech Stack
- Next.js 16 (React framework)
- TypeScript 5.x (type safety)
- TailwindCSS (styling)
- OpenAI SDK (for API interactions)
- React Hook Form + Zod (validation)
- DashScope APIs (AliCloud AI services for text-to-image and image-to-video generation)

## Project Conventions

### Code Style
- Use ESLint and Prettier for consistent code formatting
- Maintain high readability with single responsibility principle
- Follow TypeScript best practices with strict type checking
- Use TailwindCSS utility classes for styling
- Implement component-based architecture

### Architecture Patterns
- Next.js App Router for routing
- API Routes for backend services
- Component-based UI architecture
- Service-oriented approach for API communications

### Testing Strategy
- Comprehensive test coverage required (>80%)
- Unit, integration, and end-to-end testing
- Jest and React Testing Library for frontend tests
- API integration tests for external service calls

### Git Workflow
- Feature branch workflow
- Descriptive commit messages with conventional commits
- Pull requests required for merging
- Branch names using kebab-case (e.g., feature/add-login, bugfix/fix-button)

## Domain Context
- The application uses DashScope APIs from Alibaba Cloud for AI processing
- Implements asynchronous processing for long-running AI tasks
- Handles base64-encoded image data for video generation
- Implements retry mechanisms for failed AI generations
- Includes download capabilities for generated media

## Important Constraints
- API rate limiting considerations for external AI services
- File size limitations for video/image uploads
- Asynchronous processing due to long AI processing times
- Environment variable management for API keys
- Mobile responsiveness requirements

## External Dependencies
- DashScope API (Alibaba Cloud) for AI-powered text-to-image and image-to-video generation
- OpenAI SDK for LLM interactions (using Qwen models via compatible API)
- Third-party image and video hosting services for temporary asset storage
