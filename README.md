# Aideo Spec Kit

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app), governed by our project constitution focusing on code quality, testing standards, user experience consistency, and performance requirements.

## Project Constitution

This project follows our established development principles:

- **Code Quality Standards**: All code must adhere to established style guides (ESLint, Prettier), maintain high readability, and follow single responsibility principles
- **Testing Standards**: Comprehensive test coverage required (unit, integration, E2E) with >80% coverage threshold
- **User Experience Consistency**: UI components follow established design system with accessibility (WCAG 2.1 AA) compliance
- **Performance Requirements**: Optimized for fast load times (under 3s on 3G), LCP < 2.5s, CLS < 0.1
- **Accessibility Compliance**: Keyboard navigable, screen reader compatible, proper semantic HTML

For full details, see `.specify/memory/constitution.md`.

## Text-to-Video Generation Feature

The application includes a text-to-video generation feature that allows users to:
1. Input text descriptions and receive structured scene parameters
2. Generate images from scene descriptions with retry functionality
3. Create videos from image sequences with start/end designations

The feature is implemented with:
- Three independent workflow steps that can operate separately
- API integration with AI services for text, image, and video generation
- Minimalist black/white design as specified
- Responsive layout for mobile and desktop


<br>

**⚠️ 注意**: 以上内容均为 `spec-kit` + `qwen` 生成

---
