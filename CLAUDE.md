# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A single-page web calculator application with usage limits and payment conversion flow.

**Core Features:**
- Calculator with 3 inputs: `(input1 × input2) + input3`
- Usage limit: 2 free calculations (tracked via LocalStorage)
- Payment conversion: Paywall modal after limit reached

## Tech Stack

- React 19 (Vite)
- Tailwind CSS v4
- Vitest for testing

## Project Structure

```
src/
  components/
    Calculator.jsx      # Main calculator UI with state management
    PaywallModal.jsx    # Paywall overlay when limit reached
  hooks/
    useUsageLimit.js    # Custom hook for usage tracking
  utils/
    calculator.js       # Calculation logic with validation
  App.jsx               # Root component
  main.jsx              # Entry point
  index.css             # Tailwind imports + custom animations
```

## Build Commands

```bash
npm install         # Install dependencies
npm run dev         # Start dev server (localhost:5173)
npm run build       # Production build
npm run preview     # Preview production build
npm test            # Run tests once
npm run test:watch  # Run tests in watch mode
npm run lint        # Run ESLint
```

## Environment Variables

Copy `.env.example` to `.env` and configure:

```
VITE_PAYMENT_URL=https://your-payment-page.com
```

## Key Implementation Details

**Calculator Logic (`src/utils/calculator.js`):**
- `validateInput()` - Single field validation
- `validateAllInputs()` - All fields validation
- `calculate()` - Performs `(input1 * input2) + input3`

**Usage Tracking (`src/hooks/useUsageLimit.js`):**
- LocalStorage key: `web_calculator_usage`
- Max free usage: 2
- Handles incognito mode gracefully

**Accessibility:**
- ARIA labels on all interactive elements
- Keyboard navigation support
- Focus trap in paywall modal
- `prefers-reduced-motion` support

## Testing

Tests are in `*.test.js` files alongside source files:
- `calculator.test.js` - 17 tests (edge cases included)
- `useUsageLimit.test.js` - 9 tests

Run single test file:
```bash
npm test -- src/utils/calculator.test.js
```
