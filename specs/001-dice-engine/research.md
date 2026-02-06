# Research: Dice Rolling Engine

**Phase**: 0 - Outline & Research  
**Date**: 2026-02-06  
**Purpose**: Document technical decisions and research findings for implementation

## Overview

This document consolidates research findings for implementing the dice rolling engine. All technical decisions have been evaluated against the project constitution (RESTful design, documentation clarity, testability, simplicity, performance).

## Technology Decisions

### Decision 1: TypeScript + Express.js for REST API

**Decision**: Use TypeScript 5.3+ with Express.js 4.18+ as the REST API framework

**Rationale**:

- **Type Safety**: TypeScript provides compile-time type checking, reducing runtime errors
- **Express.js Maturity**: Industry-standard, well-documented, extensive middleware ecosystem
- **OpenAPI Integration**: Excellent tooling (@tsoa) for generating OpenAPI 3.0.1 specs from TypeScript decorators
- **Performance**: Express.js meets the <200ms requirement with minimal overhead
- **Developer Experience**: Strong IDE support, large community, extensive learning resources

**Alternatives Considered**:

- **Fastify**: Better raw performance but less mature ecosystem for OpenAPI generation
- **NestJS**: More opinionated, adds complexity that violates simplicity principle for this scope
- **Koa**: Lighter but requires more manual setup for OpenAPI compliance

**Constitution Alignment**:

- ✅ RESTful Design: Express.js is built for RESTful APIs
- ✅ Documentation: @tsoa provides automatic OpenAPI 3.0.1 generation
- ✅ Simplicity: Minimal boilerplate, straightforward middleware model
- ✅ Performance: Meets <200ms target with room for optimization

---

### Decision 2: Prisma ORM + PostgreSQL for Persistence

**Decision**: Use Prisma 5.x as ORM with PostgreSQL 15+ for storing roll history and statistics

**Rationale**:

- **Type Safety**: Prisma generates TypeScript types from schema, ensuring compile-time safety
- **Developer Experience**: Intuitive schema definition, excellent migration tooling
- **PostgreSQL Reliability**: ACID compliance, mature ecosystem, excellent JSON support for roll details
- **Performance**: Efficient query generation, connection pooling support
- **Simplicity**: No complex query builders, straightforward API

**Alternatives Considered**:

- **TypeORM**: More features but greater complexity, harder to learn
- **Sequelize**: Older, less type-safe, more boilerplate
- **Raw SQL**: Maximum control but violates simplicity principle and increases maintenance burden
- **MongoDB**: NoSQL could work but PostgreSQL's structured approach fits dice notation better

**Schema Design Considerations**:

- Store roll expressions, individual results, totals, timestamps
- JSON column for detailed roll breakdown (individual dice, modifiers)
- Indexes on timestamp for history queries
- Separate tables for user preferences (RNG mode, default notation)

**Constitution Alignment**:

- ✅ Simplicity: Clean schema definition, minimal boilerplate
- ✅ Performance: Efficient queries, connection pooling for <200ms target
- ✅ Testability: Easy to mock repository layer for unit tests

---

### Decision 3: Jest for Testing Framework

**Decision**: Use Jest 29.x with ts-jest for unit and integration testing

**Rationale**:

- **TypeScript Support**: ts-jest provides seamless TypeScript integration
- **Comprehensive Features**: Built-in mocking, coverage reports, snapshot testing
- **Fast Execution**: Parallel test execution, smart caching
- **Developer Experience**: Watch mode, clear error messages, zero-config for simple cases
- **Community Standard**: De facto standard for Node.js/TypeScript testing

**Alternatives Considered**:

- **Vitest**: Faster but newer, less mature ecosystem
- **Mocha + Chai**: More configuration required, not as feature-rich out-of-box
- **AVA**: Minimal but lacks some conveniences like built-in mocking

**Testing Strategy**:

- **Unit Tests**: DiceParser, DiceRoller, RandomSource (isolated, fast)
- **Integration Tests**: DiceService with real Prisma client against test database
- **Contract Tests**: Supertest for API endpoint validation against OpenAPI spec
- **Coverage Goal**: >80% for core engine logic (parser, roller, service)

**Constitution Alignment**:

- ✅ Testability: Comprehensive testing capabilities for all business logic
- ✅ Simplicity: Minimal configuration, intuitive API
- ✅ Performance: Fast test execution doesn't slow down development

---

### Decision 4: Regex-Based Expression Parsing

**Decision**: Implement dice notation parser using regular expressions, not a parser generator

**Rationale**:

- **Simplicity**: Dice notation is simple enough for regex (pattern: `\d+d\d+([+-]\d+)*`)
- **Performance**: Regex engines are highly optimized, O(n) complexity for our use case
- **No External Dependencies**: Built into JavaScript/TypeScript, no additional libraries
- **Maintainability**: Clear patterns, easy to understand and modify
- **Sufficient Power**: Handles all required notation including modifiers and whitespace

**Pattern Breakdown**:

```typescript
// Primary pattern: NdS (e.g., 2d6)
const dicePattern = /(\d+)d(\d+)/gi;

// Full expression with modifiers: 2d6+1d4+3
const expressionPattern = /(\d+d\d+|[+-]\d+)/gi;

// Whitespace normalization: "2d6 + 3" → "2d6+3"
const normalizeWhitespace = (expr: string) => expr.replace(/\s+/g, "");
```

**Alternatives Considered**:

- **Parser Generator (PEG.js, ANTLR)**: Overkill for simple notation, adds complexity
- **Hand-Written Recursive Descent Parser**: More flexible but violates simplicity principle
- **Eval-Based Parsing**: Security risk, not appropriate for user input

**Validation Strategy**:

- Pre-parse validation: check expression format before rolling
- Fail-fast: reject invalid notation immediately with clear error message
- Safety limits: max 1000 dice, max 1000 sides per die, max expression length 1000 chars

**Constitution Alignment**:

- ✅ Simplicity: Regex is straightforward, no complex parsing logic
- ✅ Performance: Fast pattern matching, meets <200ms requirement
- ✅ Testability: Easy to test with various valid/invalid inputs

---

### Decision 5: Node.js Crypto Module for Secure Randomness

**Decision**: Use Node.js built-in `crypto.randomInt()` for cryptographically secure random number generation

**Rationale**:

- **Security**: Uses OS-level entropy sources (e.g., /dev/urandom on Linux)
- **No Dependencies**: Built into Node.js, no external libraries required
- **Performance**: Minimal overhead, still meets <200ms target
- **API Simplicity**: `crypto.randomInt(min, max)` is straightforward
- **Standard PRNG Fallback**: Use `Math.random()` for non-critical use cases with performance gains

**Implementation Strategy**:

```typescript
class RandomSource {
  constructor(private useCrypto: boolean = false) {}

  roll(sides: number): number {
    if (this.useCrypto) {
      return crypto.randomInt(1, sides + 1); // [1, sides]
    }
    return Math.floor(Math.random() * sides) + 1;
  }
}
```

**Performance Considerations**:

- Crypto mode: ~0.1ms overhead per roll (negligible for <200ms budget)
- Standard mode: <0.01ms per roll (faster but not cryptographically secure)
- Both modes meet performance requirements

**Alternatives Considered**:

- **External Library (random-js)**: Adds dependency, unnecessary for our needs
- **Custom PRNG**: Reinventing the wheel, likely to introduce bugs
- **Pure Math.random()**: Not cryptographically secure, as required by spec

**Constitution Alignment**:

- ✅ Simplicity: Built-in module, minimal API surface
- ✅ Performance: Both modes meet <200ms requirement
- ✅ Security: Crypto mode satisfies high-stakes game requirements

---

### Decision 6: @tsoa for OpenAPI 3.0.1 Generation

**Decision**: Use @tsoa/runtime for automatic OpenAPI 3.0.1 spec generation from TypeScript decorators

**Rationale**:

- **Single Source of Truth**: TypeScript types drive both runtime and documentation
- **OpenAPI 3.0.1 Compliance**: Generates spec that exactly matches constitution requirement
- **Automatic Validation**: Request/response validation automatically enforced
- **Swagger UI Integration**: Built-in UI for testing endpoints during development
- **Type Safety**: Compile-time errors if documentation doesn't match implementation

**Example Usage**:

```typescript
@Route("api/dice")
export class DiceController {
  @Post("/roll")
  @Response<ValidationError>(400, "Invalid dice notation")
  @Response<ServerError>(500, "Internal server error")
  public async roll(@Body() request: DiceRollRequest): Promise<DiceRoll> {
    // Implementation
  }
}
```

**Generated OpenAPI Output**:

- paths/, components/schemas, responses automatically generated
- Example payloads derived from TypeScript interfaces
- Validation rules from decorators (@Min, @Max, @Pattern)

**Alternatives Considered**:

- **Manual YAML Writing**: Error-prone, diverges from code over time
- **Swagger JSDoc**: Comment-based, less type-safe than decorators
- **OpenAPI Generator**: Generates code from spec (reverse workflow), not ideal for TypeScript-first

**Constitution Alignment**:

- ✅ Documentation Clarity: Automatic, always up-to-date OpenAPI 3.0.1 spec
- ✅ Simplicity: Decorators are intuitive, minimal boilerplate
- ✅ Testability: Generated spec can be used for contract testing

---

## Architecture Patterns

### Pattern: Service-Repository Architecture

**Decision**: Use a layered architecture with clear separation between controllers, services, and repositories

**Layer Responsibilities**:

1. **Controllers** (HTTP Boundary):
   - Handle HTTP request/response
   - Invoke services
   - Return appropriate status codes
   - No business logic

2. **Services** (Business Logic):
   - Orchestrate parser, roller, persistence
   - Implement business rules (validation, limits)
   - Error handling
   - No direct HTTP concerns

3. **Repositories** (Data Access):
   - Prisma-based persistence
   - CRUD operations
   - No business logic

**Benefits**:

- **Testability**: Each layer can be tested independently with mocks
- **Maintainability**: Clear boundaries, single responsibility
- **Simplicity**: No over-engineering, just enough structure for clarity

**Constitution Alignment**:

- ✅ Simplicity: Clear, well-understood pattern without over-abstraction
- ✅ Testability: Easy to mock dependencies for unit tests

---

## Best Practices Research

### TypeScript Best Practices

1. **Strict Mode**: Enable strict TypeScript checks for maximum type safety
2. **Interface-First Design**: Define interfaces before implementation
3. **Explicit Return Types**: All public functions have explicit return types
4. **No Any**: Avoid `any` type, use `unknown` or proper types
5. **Const Assertions**: Use `as const` for literal types

### Express.js Best Practices

1. **Error Handling Middleware**: Centralized error handler at the end of middleware chain
2. **Async Route Handlers**: Use express-async-errors or wrap async functions
3. **Helmet.js**: Security headers for production
4. **CORS Configuration**: Explicit CORS policy for API security
5. **Request Validation**: Validate all inputs before processing

### Prisma Best Practices

1. **Connection Pooling**: Configure connection limits for PostgreSQL
2. **Query Optimization**: Use `select` to fetch only needed fields
3. **Transaction Support**: Use transactions for atomic operations
4. **Migration Workflow**: Always generate migrations, never manual schema changes
5. **Seeding**: Create seed scripts for test data

### Jest Best Practices

1. **AAA Pattern**: Arrange-Act-Assert for all tests
2. **Test Isolation**: Each test independent, no shared state
3. **Mocking Strategy**: Mock external dependencies, not internal logic
4. **Coverage Thresholds**: Enforce >80% coverage in CI
5. **Descriptive Names**: Test names describe behavior, not implementation

---

## Performance Optimization Strategies

### Target: <200ms Response Time

**Measurement Points**:

1. Request ingress → DiceController (should be <1ms)
2. DiceController → DiceService (business logic, target <50ms)
3. DiceService → Prisma (database write, target <50ms)
4. Total roundtrip → <200ms with buffer for network latency

**Optimization Techniques**:

1. **Parsing Optimization**: Compile regex patterns once at startup, not per request
2. **Database Connection Pooling**: Reuse connections, avoid connection overhead
3. **Minimal Async Overhead**: Use synchronous operations where appropriate (parsing, rolling)
4. **Response Streaming**: Return results immediately, log asynchronously
5. **Safety Limits**: Cap max dice/sides to prevent resource exhaustion

**Monitoring**:

- Performance logging middleware tracks all request durations
- Log warning if any request exceeds 200ms threshold
- Aggregate statistics for analysis

---

## Security Considerations

### Input Validation

1. **Expression Length**: Max 1000 characters to prevent DoS
2. **Dice Count Limits**: Max 1000 dice per expression
3. **Dice Sides Limits**: Max 1000000 sides per die (reasonable upper bound)
4. **Regex Protection**: Non-backtracking patterns to prevent ReDoS attacks
5. **SQL Injection**: Prisma parameterized queries prevent SQL injection

### API Security

1. **Rate Limiting**: Implement rate limiting for roll endpoints (future enhancement)
2. **CORS**: Explicit whitelist of allowed origins
3. **Helmet.js**: Security headers (CSP, X-Frame-Options, etc.)
4. **HTTPS Only**: Enforce HTTPS in production
5. **Input Sanitization**: Validate and sanitize all user inputs

---

## Risk Mitigation

### Identified Risks

1. **Risk**: Regex complexity leads to performance issues
   - **Mitigation**: Use simple patterns, benchmark with large expressions
   - **Fallback**: Can replace with hand-written parser if needed

2. **Risk**: Database writes slow down API responses
   - **Mitigation**: Async logging, connection pooling, indexing
   - **Fallback**: Make persistence optional for read-only mode

3. **Risk**: Cryptographic RNG degrades performance
   - **Mitigation**: Benchmark both modes, allow configuration toggle
   - **Fallback**: Use standard PRNG for non-critical games

4. **Risk**: Expression parsing edge cases not caught
   - **Mitigation**: Comprehensive test suite with edge cases
   - **Fallback**: Fail-fast validation with clear error messages

---

## Open Questions (Resolved)

All technical decisions have been finalized. No unresolved questions remain.

## Next Steps

Proceed to **Phase 1: Design & Contracts**:

1. Generate `data-model.md` with entity definitions
2. Generate OpenAPI contract in `contracts/openapi.yaml`
3. Create `quickstart.md` for developer onboarding
4. Update agent context with technology stack
