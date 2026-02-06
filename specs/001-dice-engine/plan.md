# Implementation Plan: Dice Rolling Engine

**Branch**: `001-dice-engine` | **Date**: 2026-02-06 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-dice-engine/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Build a dice rolling engine that parses standard dice notation (e.g., "2d6", "1d20+5") and complex expressions (e.g., "2d6+1d4+3"), returning individual roll results and totals. The engine supports D&D 5e advantage/disadvantage mechanics and cryptographically secure random number generation. Implementation uses TypeScript with Express.js for the REST API, Prisma ORM with PostgreSQL for persistence, Jest for testing, and a service-oriented architecture with regex-based expression parsing.

## Technical Context

**Language/Version**: TypeScript 5.3+ with Node.js 20 LTS  
**Primary Dependencies**: Express.js 4.18+, Prisma 5.x, Jest 29.x, @tsoa/runtime (OpenAPI generation)  
**Storage**: PostgreSQL 15+ (via Prisma ORM) for roll history and statistics  
**Testing**: Jest with ts-jest for unit/integration tests, Supertest for API contract tests  
**Target Platform**: Node.js server (Linux/Docker container)  
**Project Type**: web (backend REST API)  
**Performance Goals**: <200ms response time per roll endpoint, support 100 concurrent requests  
**Constraints**: <200ms p95 latency (constitution requirement), stateless API design, OpenAPI 3.0.1 documentation, cryptographic RNG must not degrade performance beyond threshold  
**Scale/Scope**: Single-feature API (dice engine only), ~2000 LOC, 4 user stories with 14 functional requirements, designed as reusable library for future game features

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

### Principle I: RESTful Design ✅ PASS

- **Compliance**: API will expose RESTful endpoints (e.g., `POST /api/dice/roll`, `GET /api/dice/history/{id}`)
- **HTTP Methods**: Semantic usage (POST for roll operations, GET for retrieval)
- **Status Codes**: Proper codes (200 for success, 400 for invalid notation, 500 for server errors)
- **Stateless**: Each roll request contains complete expression; no server-side session state
- **Justification**: N/A - full compliance

### Principle II: Documentation Clarity ✅ PASS

- **Compliance**: Using @tsoa decorators for automatic OpenAPI 3.0.1 generation from TypeScript types
- **Coverage**: All endpoints documented with request/response schemas, examples, error codes
- **Models**: DiceRoll, RollResult, DiceExpression defined in components/schemas
- **Build Integration**: OpenAPI spec generated during build, validated in CI
- **Justification**: N/A - full compliance with automated generation approach

### Principle III: Testability ✅ PASS

- **Compliance**: Jest unit tests for all business logic:
  - DiceParser: expression parsing and validation
  - DiceRoller: rolling mechanics, modifiers, advantage/disadvantage
  - RandomSource: standard and cryptographic RNG
  - DiceService: integration of parser + roller
- **Test Pattern**: Arrange-Act-Assert pattern for all tests
- **Coverage Goal**: >80% code coverage for core engine logic
- **Contract Tests**: Supertest for API endpoint validation against OpenAPI spec
- **Justification**: N/A - comprehensive test coverage planned

### Principle IV: Simplicity ✅ PASS

- **Compliance**:
  - Regex-based parser (simple pattern matching, not complex AST)
  - Service pattern (services → repositories) without over-abstraction
  - Single responsibility classes (Parser, Roller, Service separate)
  - YAGNI: No premature optimization, no unused features
- **Avoided Complexity**:
  - Not using parser generators (overkill for simple notation)
  - Not using complex ORM features (Prisma keeps it simple)
  - Not implementing caching (premature optimization)
- **Justification**: N/A - architecture follows simplicity principle

### Principle V: Performance ✅ PASS

- **Compliance**:
  - Target <200ms for all endpoints (aligned with constitution)
  - Regex parsing is O(n) where n is expression length (fast)
  - Cryptographic RNG selected for minimal overhead (Node.js crypto module)
  - Performance logging for all requests to detect threshold violations
- **Monitoring**: Response time middleware logs duration for each request
- **Safety Limits**: Max 1000 dice per expression to prevent resource exhaustion
- **Justification**: N/A - performance requirements baked into design

### Pre-Implementation Gate Status: ✅ ALL GATES PASS

No violations detected. All constitution principles are satisfied by the proposed architecture.

## Project Structure

### Documentation (this feature)

```text
specs/001-dice-engine/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
│   └── openapi.yaml     # OpenAPI 3.0.1 specification
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── controllers/              # Express route controllers
│   └── DiceController.ts     # POST /api/dice/roll, GET /api/dice/history
├── services/                 # Business logic layer
│   ├── DiceService.ts        # Orchestrates parser + roller + persistence
│   ├── DiceParser.ts         # Regex-based expression parsing
│   ├── DiceRoller.ts         # Roll execution, advantage/disadvantage
│   └── RandomSource.ts       # RNG abstraction (standard/crypto)
├── repositories/             # Data access layer
│   └── DiceRollRepository.ts # Prisma-based persistence for roll history
├── models/                   # Domain models and types
│   ├── DiceRoll.ts           # DiceRoll entity
│   ├── DiceExpression.ts     # Parsed expression representation
│   ├── RollResult.ts         # Single dice group result
│   └── RandomSourceConfig.ts # RNG configuration
├── middleware/               # Express middleware
│   ├── errorHandler.ts       # Global error handling
│   ├── validator.ts          # Request validation
│   └── performanceLogger.ts  # Response time logging
├── utils/                    # Shared utilities
│   ├── constants.ts          # Dice limits, regex patterns
│   └── errors.ts             # Custom error classes
├── app.ts                    # Express app setup
└── server.ts                 # Server entry point

prisma/
├── schema.prisma             # Database schema
└── migrations/               # Prisma migrations

tests/
├── unit/                     # Unit tests (services, parser, roller)
│   ├── DiceParser.test.ts
│   ├── DiceRoller.test.ts
│   ├── RandomSource.test.ts
│   └── DiceService.test.ts
├── integration/              # Integration tests (service + repo)
│   └── DiceService.integration.test.ts
└── contract/                 # API contract tests
    └── DiceController.test.ts

config/
├── tsconfig.json             # TypeScript configuration
├── jest.config.js            # Jest configuration
└── .env.example              # Environment variables template
```

**Structure Decision**: Selected web application (backend) structure. This is a REST API backend that will later be paired with a frontend (Lab 2). The structure follows a clean layered architecture:

- **Controllers**: Handle HTTP concerns (request/response, routing)
- **Services**: Contain business logic (parsing, rolling, orchestration)
- **Repositories**: Abstract data persistence (Prisma-based)
- **Models**: Define domain entities and types
- **Middleware**: Cross-cutting concerns (error handling, logging, validation)

This structure aligns with the constitution's simplicity principle (clear separation of concerns without over-engineering) and supports testability (each layer can be tested independently).

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

_No violations detected - this section is empty._

## Post-Design Constitution Re-evaluation

_Re-check performed after Phase 1 design artifacts (data-model.md, contracts/openapi.yaml, quickstart.md)_

### Phase 1 Deliverables Completed

✅ **research.md**: All technology decisions documented with rationale  
✅ **data-model.md**: Entity definitions with validation rules and relationships  
✅ **contracts/openapi.yaml**: Complete OpenAPI 3.0.1 specification with all endpoints  
✅ **quickstart.md**: Developer onboarding guide with setup instructions  
✅ **Agent context updated**: GitHub Copilot context file includes TypeScript/Express/Prisma stack

### Constitution Compliance: POST-DESIGN VERIFICATION

#### Principle I: RESTful Design ✅ CONFIRMED

**Evidence from Design Artifacts**:

- OpenAPI contract defines 4 RESTful endpoints following REST conventions
- `POST /api/dice/roll` for creating roll resources
- `GET /api/dice/history/{id}` for retrieving specific roll
- `GET /api/dice/history` for listing rolls with pagination
- `GET /api/health` for health checks
- Proper HTTP status codes documented (200, 400, 404, 500)
- Stateless design confirmed in data model (no session state)

**Verdict**: ✅ Design maintains full RESTful compliance

#### Principle II: Documentation Clarity ✅ CONFIRMED

**Evidence from Design Artifacts**:

- Complete OpenAPI 3.0.1 spec with 4 endpoints, 5 schemas, 14 examples
- All request/response schemas documented in components/schemas
- Each endpoint includes description, parameters, examples, error responses
- quickstart.md provides curl examples and Swagger UI instructions
- @tsoa decorators will auto-generate spec from TypeScript (documented in research.md)

**Verdict**: ✅ Design exceeds documentation requirements

#### Principle III: Testability ✅ CONFIRMED

**Evidence from Design Artifacts**:

- Project structure includes dedicated `tests/` directory with unit/integration/contract subdirs
- quickstart.md documents test commands and coverage goals (>80%)
- data-model.md defines all entities with clear validation rules (testable)
- research.md documents AAA pattern and test isolation strategies
- Service-repository architecture enables easy mocking for unit tests

**Verdict**: ✅ Design fully supports comprehensive testing

#### Principle IV: Simplicity ✅ CONFIRMED

**Evidence from Design Artifacts**:

- Regex-based parsing (simple, no parser generator complexity)
- Clean 3-layer architecture (controller → service → repository)
- 5 core entities with clear responsibilities (no over-abstraction)
- Built-in Node.js crypto module (no external crypto library)
- Prisma ORM (simple schema, no complex query builders)
- Project structure has 7 top-level `src/` directories (not over-engineered)

**Verdict**: ✅ Design adheres to simplicity principle throughout

#### Principle V: Performance ✅ CONFIRMED

**Evidence from Design Artifacts**:

- research.md documents performance optimization strategies
- Regex parsing is O(n) - fast for dice notation
- Safety limits prevent resource exhaustion (max 1000 dice)
- quickstart.md includes benchmarking instructions (ab, autocannon)
- Connection pooling and async logging planned for database writes
- Both standard and crypto RNG meet <200ms target (documented in research.md)

**Verdict**: ✅ Design includes performance targets and measurement strategy

### Final Gate Status: ✅ ALL PRINCIPLES SATISFIED

**Post-Design Assessment**: The completed design artifacts maintain full compliance with all 5 constitution principles. No violations were introduced during design phase. Architecture is simple, testable, performant, well-documented, and RESTful.

**Recommendation**: ✅ **APPROVED TO PROCEED** to Phase 2 (Tasks generation via `/speckit.tasks`)

---

## Phase Completion Summary

### Phase 0: Outline & Research ✅ COMPLETE

- **Deliverable**: [research.md](research.md)
- **Contents**: 6 technology decisions, architecture patterns, best practices, performance strategies
- **Outcome**: All "NEEDS CLARIFICATION" items resolved

### Phase 1: Design & Contracts ✅ COMPLETE

- **Deliverables**:
  - [data-model.md](data-model.md) - 5 entities with validation rules
  - [contracts/openapi.yaml](contracts/openapi.yaml) - 4 endpoints, 5 schemas, 14 examples
  - [quickstart.md](quickstart.md) - Developer setup guide
  - Agent context updated (.github/agents/copilot-instructions.md)
- **Outcome**: Complete API contract and data model ready for implementation

### Next Phase: Tasks Breakdown

**Command**: `/speckit.tasks`

This will generate `tasks.md` with:

- Atomic tasks organized by user story (P1-P4)
- Test-first approach (write tests before implementation)
- Parallel task identification ([P] markers)
- Exact file paths for all implementations

---

## Appendix: Design Artifacts Checklist

- ✅ **plan.md** - This file (implementation plan)
- ✅ **research.md** - Technology decisions and research findings
- ✅ **data-model.md** - Entity definitions and relationships
- ✅ **contracts/openapi.yaml** - OpenAPI 3.0.1 specification
- ✅ **quickstart.md** - Developer onboarding guide
- ✅ **Agent context** - Updated with tech stack
- ⏳ **tasks.md** - Not yet created (Phase 2 - requires `/speckit.tasks` command)

**Current Status**: Ready for task breakdown and implementation planning.
