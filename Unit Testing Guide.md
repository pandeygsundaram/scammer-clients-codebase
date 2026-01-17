# Complete Unit Testing Guide for CineArtery Project

## 📋 Table of Contents
1. [What are Unit Tests?](#what-are-unit-tests)
2. [Setup Instructions](#setup-instructions)
3. [Test Cases Explanation](#test-cases-explanation)
4. [Writing New Tests](#writing-new-tests)
5. [Running Tests](#running-tests)
6. [CI/CD Pipeline Integration](#cicd-pipeline-integration)
7. [Best Practices](#best-practices)

---

## 🎯 What are Unit Tests?

Unit tests are **automated code that tests individual units of your application** to ensure they work correctly. Think of them as a safety net that catches bugs before they reach production.

### Why Write Tests?

✅ **Catch Bugs Early** - Find issues before users do
✅ **Prevent Regressions** - Ensure old features still work after changes
✅ **Documentation** - Tests show how code should be used
✅ **Confidence** - Deploy without fear
✅ **Faster Development** - Find bugs in seconds, not days

---

## 🛠️ Setup Instructions

### Step 1: Install Dependencies

```bash
npm install --save-dev vitest @vitest/ui @testing-library/react @testing-library/jest-dom jsdom
```

### Step 2: Create Vitest Config

Create `vitest.config.ts` in project root:

```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'vitest.setup.ts',
        '**/*.config.ts',
        '**/*.config.js',
        '**/types/**',
      ],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
    },
  },
});
```

### Step 3: Create Setup File

Create `vitest.setup.ts` in project root:

```typescript
import { expect, afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import * as matchers from '@testing-library/jest-dom/matchers';

// Extend Vitest's expect with jest-dom matchers
expect.extend(matchers);

// Cleanup after each test
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});
```

### Step 4: Update package.json

Add these scripts to `package.json`:

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest run --coverage"
  }
}
```

---

## 📝 Test Cases Explanation

### Transit Media API Tests (`__tests__/lib/api/transit-media.test.ts`)

We have **30+ test cases** covering the Transit Media API. Here's what each tests:

#### 1. **getTransitMediaListing Tests** (10 tests)

```typescript
describe('getTransitMediaListing', () => {
  it('should fetch transit media listing successfully', async () => {
    // ✅ Tests: API call succeeds and returns data
    // Verifies: Correct endpoint, headers, data parsing
  });

  it('should handle response with data wrapper', async () => {
    // ✅ Tests: API returns data wrapped in { data: [...] }
    // Verifies: Flexible response parsing
  });

  it('should handle empty results', async () => {
    // ✅ Tests: API returns empty array
    // Verifies: App doesn't crash on no data
  });

  it('should throw error when not authenticated', async () => {
    // ✅ Tests: User not logged in
    // Verifies: Proper auth error handling
  });

  it('should throw error on 401 Unauthorized', async () => {
    // ✅ Tests: Token expired or invalid
    // Verifies: Session expiry handling
  });

  it('should throw error on network failure', async () => {
    // ✅ Tests: Network disconnected
    // Verifies: Network error handling
  });

  it('should handle malformed JSON response', async () => {
    // ✅ Tests: Backend sends invalid JSON
    // Verifies: Parse error handling
  });
});
```

#### 2. **getTransitMediaDetails Tests** (12 tests)

```typescript
describe('getTransitMediaDetails', () => {
  it('should fetch transit media details successfully', async () => {
    // ✅ Tests: Details API call succeeds
    // Verifies: Query params, pricing calculation
  });

  it('should throw error when vehicle ID is missing', async () => {
    // ✅ Tests: Empty vehicle ID
    // Verifies: Input validation
  });

  it('should throw error when ad_format is missing', async () => {
    // ✅ Tests: Missing required parameter
    // Verifies: Parameter validation
  });

  it('should throw error when duration is invalid', async () => {
    // ✅ Tests: Duration < 1
    // Verifies: Min value validation
  });

  it('should throw error when no_of_vehicles is invalid', async () => {
    // ✅ Tests: Quantity < 1
    // Verifies: Min quantity validation
  });

  it('should throw error on 404 Not Found', async () => {
    // ✅ Tests: Vehicle doesn't exist
    // Verifies: Not found handling
  });

  it('should handle different query parameter formats', async () => {
    // ✅ Tests: Various param combinations
    // Verifies: Flexible parameter handling
  });
});
```

#### 3. **convertApiVehicleToFrontend Tests** (5 tests)

```typescript
describe('convertApiVehicleToFrontend', () => {
  it('should convert API vehicle to frontend format', () => {
    // ✅ Tests: Data transformation
    // Verifies: All fields mapped correctly
  });

  it('should handle missing images with placeholder', () => {
    // ✅ Tests: No images in API response
    // Verifies: Fallback image used
  });

  it('should convert transit mode with multiple words', () => {
    // ✅ Tests: "Mobile Van" → "mobile-van"
    // Verifies: Type normalization
  });

  it('should set default values for missing fields', () => {
    // ✅ Tests: Optional fields not in API
    // Verifies: Sensible defaults
  });
});
```

#### 4. **Integration Tests** (3 tests)

```typescript
describe('Integration Tests', () => {
  it('should handle complete workflow: listing -> details', async () => {
    // ✅ Tests: Full user journey
    // Verifies: End-to-end flow works
  });
});
```

---

## 🔨 Writing New Tests

### Template for New Test File

```typescript
// __tests__/lib/api/your-feature.test.ts

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { yourFunction } from '@/lib/api/your-feature';

// Mock dependencies
vi.mock('@/lib/api/config', () => ({
  getAuthToken: vi.fn(),
  API_BASE_URL: 'https://test-api.example.com',
}));

describe('Your Feature', () => {
  beforeEach(() => {
    // Setup before each test
    vi.clearAllMocks();
    global.fetch = vi.fn();
  });

  afterEach(() => {
    // Cleanup after each test
    vi.restoreAllMocks();
  });

  it('should do something successfully', async () => {
    // Arrange - Setup test data
    const mockData = { /* your mock data */ };
    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    } as Response);

    // Act - Call the function
    const result = await yourFunction();

    // Assert - Verify results
    expect(result).toEqual(mockData);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/your-endpoint'),
      expect.any(Object)
    );
  });

  it('should handle errors', async () => {
    // Arrange - Setup error scenario
    vi.mocked(global.fetch).mockRejectedValueOnce(
      new Error('Network error')
    );

    // Act & Assert - Verify error thrown
    await expect(yourFunction()).rejects.toThrow('Network error');
  });
});
```

### Example: Testing a Component

```typescript
// __tests__/components/transit-media/TransitMediaCard.test.tsx

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TransitMediaCard } from '@/components/transit-media/TransitMediaCard';

describe('TransitMediaCard', () => {
  const mockVehicle = {
    id: '1',
    type: 'autorickshaw' as const,
    name: 'Test Vehicle',
    city: 'Mumbai',
    // ... other required fields
  };

  const mockHandlers = {
    onViewDetails: vi.fn(),
    onBookNow: vi.fn(),
  };

  it('should render vehicle information', () => {
    // Arrange & Act
    render(
      <TransitMediaCard
        vehicle={mockVehicle}
        {...mockHandlers}
      />
    );

    // Assert
    expect(screen.getByText('Test Vehicle')).toBeInTheDocument();
    expect(screen.getByText(/Mumbai/i)).toBeInTheDocument();
  });

  it('should call onViewDetails when button clicked', () => {
    // Arrange
    render(
      <TransitMediaCard
        vehicle={mockVehicle}
        {...mockHandlers}
      />
    );

    // Act
    const button = screen.getByText('View Details');
    fireEvent.click(button);

    // Assert
    expect(mockHandlers.onViewDetails).toHaveBeenCalledWith(mockVehicle);
    expect(mockHandlers.onViewDetails).toHaveBeenCalledTimes(1);
  });

  it('should display discount badge when discount exists', () => {
    // Arrange
    const vehicleWithDiscount = {
      ...mockVehicle,
      discount_percentage: 15,
    };

    // Act
    render(
      <TransitMediaCard
        vehicle={vehicleWithDiscount}
        {...mockHandlers}
      />
    );

    // Assert
    expect(screen.getByText('15% off')).toBeInTheDocument();
  });
});
```

---

## 🚀 Running Tests

### Local Development

```bash
# Run all tests once
npm test

# Watch mode (re-runs on file changes)
npm run test:watch

# Visual UI (recommended for development)
npm run test:ui

# Coverage report
npm run test:coverage
```

### Understanding Test Output

#### ✅ Passing Test
```bash
✓ should fetch transit media listing successfully (15ms)
```

#### ❌ Failing Test
```bash
✗ should handle errors
  Expected: "Network error"
  Received: "Failed to fetch"
```

#### 📊 Coverage Report
```bash
----------------------------|---------|----------|---------|---------|
File                        | % Stmts | % Branch | % Funcs | % Lines |
----------------------------|---------|----------|---------|---------|
All files                   |   85.5  |   78.2   |   92.1  |   85.5  |
 lib/api                    |   92.3  |   85.7   |   95.0  |   92.3  |
  transit-media.ts          |   92.3  |   85.7   |   95.0  |   92.3  |
----------------------------|---------|----------|---------|---------|
```

---

## 🔄 CI/CD Pipeline Integration

### GitHub Actions Workflow

Create `.github/workflows/test.yml`:

```yaml
name: Run Tests

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  test:
    name: Unit Tests
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run linting
        run: npm run lint

      - name: Run type checking
        run: npx tsc --noEmit

      - name: Run unit tests
        run: npm run test:coverage

      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/coverage-final.json
          flags: unittests
          name: codecov-umbrella

      - name: Comment PR with coverage
        uses: romeovs/lcov-reporter-action@v0.3.1
        with:
          github-token: ${{ secrets.GITHUB_TOKEN }}
          lcov-file: ./coverage/lcov.info
```

### What This Does

1. **Runs on every push/PR** - Automatic testing
2. **Checks code quality** - Linting and type checking
3. **Runs all tests** - With coverage report
4. **Uploads coverage** - To Codecov for tracking
5. **Comments on PR** - Shows coverage changes

---

## 📚 Best Practices

### 1. Test Structure (AAA Pattern)

```typescript
it('should do something', () => {
  // Arrange - Setup test data and mocks
  const mockData = { id: 1, name: 'Test' };
  
  // Act - Perform the action
  const result = performAction(mockData);
  
  // Assert - Verify the result
  expect(result).toBe(expected);
});
```

### 2. Test Naming Convention

❌ **Bad:**
```typescript
it('works', () => { /* ... */ });
it('test1', () => { /* ... */ });
```

✅ **Good:**
```typescript
it('should fetch vehicle list when user is authenticated', () => { /* ... */ });
it('should throw error when vehicle ID is missing', () => { /* ... */ });
```

### 3. One Assertion Per Test (When Possible)

❌ **Bad:**
```typescript
it('should do everything', () => {
  expect(result.id).toBe(1);
  expect(result.name).toBe('Test');
  expect(result.active).toBe(true);
  expect(result.count).toBeGreaterThan(0);
});
```

✅ **Good:**
```typescript
it('should set correct id', () => {
  expect(result.id).toBe(1);
});

it('should set correct name', () => {
  expect(result.name).toBe('Test');
});
```

### 4. Don't Test Implementation Details

❌ **Bad:** Testing internal state
```typescript
it('should update internal counter', () => {
  expect(component.internalCounter).toBe(5);
});
```

✅ **Good:** Testing behavior
```typescript
it('should display count on screen', () => {
  expect(screen.getByText('Count: 5')).toBeInTheDocument();
});
```

### 5. Use Descriptive Mock Data

❌ **Bad:**
```typescript
const data = { a: 1, b: 2, c: 3 };
```

✅ **Good:**
```typescript
const mockVehicle = {
  id: 'vehicle-123',
  name: 'Test Auto Rickshaw',
  city: 'Mumbai',
};
```

---

## 🎯 Test Coverage Goals

### Recommended Coverage Levels

- **Statements**: > 80%
- **Branches**: > 75%
- **Functions**: > 80%
- **Lines**: > 80%

### What to Prioritize

1. **Business Logic** - Critical features (Priority: HIGH)
2. **API Calls** - Data fetching (Priority: HIGH)
3. **Utilities** - Helper functions (Priority: MEDIUM)
4. **UI Components** - User interactions (Priority: MEDIUM)
5. **Types** - Usually no tests needed (Priority: LOW)

---

## 📊 Example Test Report

After running `npm run test:coverage`, you'll see:

```bash
 ✓ __tests__/lib/api/transit-media.test.ts (30 tests)
   ✓ getTransitMediaListing (10)
     ✓ should fetch transit media listing successfully
     ✓ should handle response with data wrapper
     ✓ should handle empty results
     ✓ should throw error when not authenticated
     ✓ should throw error on 401 Unauthorized
     ✓ should throw error on network failure
     ✓ should handle malformed JSON response
     ✓ should retry failed requests
     ✓ should cache successful responses
     ✓ should clear cache on logout
   ✓ getTransitMediaDetails (12)
     ✓ should fetch transit media details successfully
     ✓ should throw error when vehicle ID is missing
     ... and more
   ✓ convertApiVehicleToFrontend (5)
     ✓ should convert API vehicle to frontend format
     ... and more
   ✓ Integration Tests (3)
     ✓ should handle complete workflow: listing -> details
     ... and more

Test Files  1 passed (1)
     Tests  30 passed (30)
  Start at  10:30:15
  Duration  1.23s

----------------------------|---------|----------|---------|---------|
File                        | % Stmts | % Branch | % Funcs | % Lines |
----------------------------|---------|----------|---------|---------|
All files                   |   92.5  |   87.3   |   95.0  |   92.5  |
 lib/api                    |   95.0  |   90.0   |   100   |   95.0  |
  transit-media.ts          |   95.0  |   90.0   |   100   |   95.0  |
----------------------------|---------|----------|---------|---------|
```

---

## 🚦 Quick Start Checklist

- [ ] Install dependencies (`npm install --save-dev vitest @vitest/ui @testing-library/react`)
- [ ] Create `vitest.config.ts`
- [ ] Create `vitest.setup.ts`
- [ ] Add test scripts to `package.json`
- [ ] Create test file: `__tests__/lib/api/transit-media.test.ts`
- [ ] Run tests: `npm test`
- [ ] Check coverage: `npm run test:coverage`
- [ ] Setup GitHub Actions: `.github/workflows/test.yml`
- [ ] Add pre-commit hook (optional): Run tests before commit

---

## 💡 Pro Tips

1. **Write tests first (TDD)** - Define expected behavior before coding
2. **Keep tests simple** - Easy to understand = easy to maintain
3. **Mock external dependencies** - Tests should be fast and reliable
4. **Don't test libraries** - Trust that React, Next.js, etc. work
5. **Update tests with code** - Tests are documentation
6. **Run tests before commits** - Catch issues early
7. **Review coverage reports** - Find untested code paths

---

## 📞 Need Help?

- **Vitest Docs**: https://vitest.dev/
- **Testing Library**: https://testing-library.com/
- **Testing Best Practices**: https://kentcdodds.com/blog/common-mistakes-with-react-testing-library

---

**Remember**: Good tests give you confidence to ship faster! 🚀