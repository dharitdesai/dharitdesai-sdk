# Contributing to LOTR SDK

Thank you for your interest in contributing to the Lord of the Rings SDK! This guide will help you get started with development.

## Table of Contents

- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Development Workflow](#development-workflow)
- [Testing](#testing)
- [Code Style](#code-style)
- [Adding New Features](#adding-new-features)
- [Submitting Changes](#submitting-changes)
- [Release Process](#release-process)

## Getting Started

### Prerequisites

- Node.js >= 16.0.0
- npm or yarn
- Git
- A code editor (VS Code recommended)

### Fork and Clone

1. Fork the repository on GitHub
2. Clone your fork locally:
```bash
git clone https://github.com/YOUR_USERNAME/DharitDesai-SDK.git
cd DharitDesai-SDK
```

3. Add upstream remote:
```bash
git remote add upstream https://github.com/dharitdesai/DharitDesai-SDK.git
```

## Development Setup

### Install Dependencies

```bash
npm install
```

### Build the Project

```bash
# Build TypeScript to JavaScript
npm run build

# Watch mode for development
npm run build -- --watch
```

### Get an API Key

Get your API key from https://the-one-api.dev/sign-up for testing:

```bash
export LOTR_API_KEY="your-api-key-here"
```

## Project Structure

```
lotr-sdk/
├── src/
│   ├── client.ts              # Main client class
│   ├── http/
│   │   └── client.ts          # HTTP client with retry logic
│   ├── resources/
│   │   ├── base.ts            # Base resource class
│   │   ├── movie.ts           # Movie resource
│   │   └── quote.ts           # Quote resource
│   ├── filters/
│   │   ├── builder.ts         # Filter builder
│   │   ├── types.ts           # Filter types
│   │   ├── options.ts         # Query options
│   │   └── converter.ts       # Query converter
│   ├── types/
│   │   ├── models.ts          # Data models
│   │   └── errors.ts          # Error classes
│   ├── utils/
│   │   ├── retry.ts           # Retry logic
│   │   └── validation.ts      # Validation utilities
│   └── index.ts               # Public API exports
├── tests/
│   ├── unit/                  # Unit tests (133 tests)
│   │   ├── client.test.ts
│   │   ├── filters.test.ts
│   │   ├── http-client.test.ts
│   │   ├── resources.test.ts
│   │   ├── retry.test.ts
│   │   ├── validation.test.ts
│   │   ├── errors.test.ts
│   │   └── converter.test.ts
│   └── integration/           # Integration tests (24 tests)
│       ├── movies.integration.test.ts
│       └── quotes.integration.test.ts
├── examples/
│   ├── basic-usage.ts
│   ├── filtering.ts
│   ├── error-handling.ts
│   └── demo.ts
├── dist/                      # Compiled JavaScript (generated)
├── coverage/                  # Test coverage reports (generated)
├── design.md                  # Architecture documentation
├── README.md                  # User documentation
├── TESTING.md                 # Testing guide
└── CONTRIBUTING.md            # This file
```

## Development Workflow

### 1. Create a Feature Branch

```bash
git checkout -b feature/your-feature-name
```

### 2. Make Your Changes

- Write clean, maintainable code
- Follow TypeScript best practices
- Add JSDoc comments for public APIs
- Keep commits focused and atomic

### 3. Run Tests

```bash
# Run all tests
npm test

# Run unit tests only
npm run test:unit

# Run integration tests
npm run test:integration

# Run with coverage
npm run test:coverage
```

### 4. Lint and Format

```bash
# Run ESLint
npm run lint

# Format code with Prettier
npm run format
```

### 5. Build

```bash
npm run build
```

### 6. Commit Your Changes

```bash
git add .
git commit -m "feat: add new feature description"
```

**Commit Message Format:**
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `test:` Test updates
- `refactor:` Code refactoring
- `chore:` Build/tooling changes

## Testing

### Writing Tests

**Unit Tests:**
- Test individual functions and classes
- No external dependencies or API calls
- Fast and isolated

Example:
```typescript
import { FilterBuilder } from '../src/filters/builder';

describe('FilterBuilder', () => {
  it('should generate correct sort parameter', () => {
    const builder = new FilterBuilder();
    builder.sort('name', 'asc');
    const params = builder.toQueryParams();
    
    expect(params.sort).toBe('name:asc');
  });
});
```

**Integration Tests:**
- Test real API interactions
- Require API key
- May fail due to network/API issues

Example:
```typescript
import { LordOfTheRingsClient } from '../src';

describe('Movies', () => {
  it('should fetch all movies', async () => {
    const client = new LordOfTheRingsClient({
      apiKey: process.env.LOTR_API_KEY!
    });
    
    const result = await client.movies.list();
    
    expect(result.docs).toBeInstanceOf(Array);
    expect(result.total).toBeGreaterThan(0);
  });
});
```

### Test Coverage Requirements

- Aim for >80% code coverage
- All new features must include tests
- Bug fixes should include regression tests

See [TESTING.md](TESTING.md) for detailed testing documentation.

## Code Style

### TypeScript Guidelines

- Use strict TypeScript settings
- Provide explicit types for public APIs
- Avoid `any` types when possible
- Use interfaces for data structures

### Code Formatting

- Use Prettier for automatic formatting
- 2 spaces for indentation
- Single quotes for strings
- Trailing commas in objects/arrays
- Max line length: 100 characters

### Naming Conventions

- **Classes**: PascalCase (e.g., `FilterBuilder`)
- **Interfaces**: PascalCase (e.g., `FilterOptions`)
- **Functions/Methods**: camelCase (e.g., `createFilter`)
- **Variables**: camelCase (e.g., `filterOptions`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `DEFAULT_TIMEOUT`)
- **Files**: kebab-case (e.g., `filter-builder.ts`)

### Documentation

- Add JSDoc comments for public APIs
- Include `@param` and `@returns` tags
- Provide usage examples for complex features

Example:
```typescript
/**
 * Creates a filter for API queries
 * @param field - The field to filter on
 * @param value - The value to match
 * @returns FilterBuilder instance for chaining
 * @example
 * ```typescript
 * const filter = client.movies
 *   .createFilter()
 *   .match('name', 'The Fellowship of the Ring')
 *   .build();
 * ```
 */
match(field: string, value: string): this {
  // implementation
}
```

## Adding New Features

### Adding a New Resource

To add a new resource (e.g., `character`):

#### 1. Define the Model

In `src/types/models.ts`:
```typescript
export interface Character {
  _id: string;
  name: string;
  race?: string;
  gender?: string;
  birth?: string;
  death?: string;
  realm?: string;
}
```

#### 2. Create the Resource

In `src/resources/character.ts`:
```typescript
import { BaseResource } from './base';
import { Character, PaginatedResponse } from '../types/models';
import { FilterOptions } from '../filters/types';
import { HttpClient } from '../http/client';

export class CharacterResource extends BaseResource<Character> {
  constructor(client: HttpClient) {
    super(client, '/character');
  }

  async list(filters?: FilterOptions): Promise<PaginatedResponse<Character>> {
    return this.getList(filters);
  }

  async get(id: string): Promise<Character> {
    return this.getById(id);
  }
}
```

#### 3. Add to Client

In `src/client.ts`:
```typescript
import { CharacterResource } from './resources/character';

export class LordOfTheRingsClient {
  public readonly characters: CharacterResource;
  
  constructor(config: ClientConfig) {
    // ... existing code
    this.characters = new CharacterResource(this.httpClient);
  }
}
```

#### 4. Export Types

In `src/index.ts`:
```typescript
export { CharacterResource } from './resources/character';
export { Character } from './types/models';
```

#### 5. Add Tests

Create `tests/unit/character.test.ts` and `tests/integration/character.integration.test.ts`

#### 6. Update Documentation

- Add examples to README.md
- Update design.md if needed
- Add to TypeDoc comments

### Adding a New Filter Method

1. Add to `FilterOperator` enum in `src/filters/types.ts`
2. Implement method in `FilterBuilder` class
3. Update `toQueryParams()` to handle new operator
4. Add unit tests
5. Document in README.md

## Submitting Changes

### Before Submitting

✅ All tests pass (`npm test`)
✅ Code is linted (`npm run lint`)
✅ Code is formatted (`npm run format`)
✅ Build succeeds (`npm run build`)
✅ Documentation is updated
✅ Commits are descriptive

### Create a Pull Request

1. Push your branch to your fork:
```bash
git push origin feature/your-feature-name
```

2. Open a Pull Request on GitHub

3. Fill out the PR template:
   - Description of changes
   - Related issues
   - Testing performed
   - Breaking changes (if any)

4. Wait for review and address feedback

### PR Review Process

- Maintainers will review your PR
- CI tests must pass
- At least one approval required
- Address all review comments
- Squash commits if requested

## Release Process

Releases are handled by maintainers:

1. Update version in `package.json`
2. Update CHANGELOG.md
3. Create git tag: `git tag v1.x.x`
4. Push tag: `git push --tags`
5. Publish to npm: `npm publish`

## Getting Help

- **Documentation**: Check [README.md](README.md) and [design.md](design.md)
- **Testing**: See [TESTING.md](TESTING.md)
- **Issues**: Open a GitHub issue
- **Questions**: Start a GitHub Discussion

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers
- Focus on constructive feedback
- Keep discussions professional

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to the LOTR SDK! 🧙‍♂️
