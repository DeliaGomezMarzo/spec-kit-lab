---
description: "Task list for dice rolling engine implementation"
---

# Tasks: Dice Rolling Engine

**Input**: Design documents from `/specs/001-dice-engine/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/openapi.yaml

**Tests**: Tests are included per constitution requirement (Principle III: Testability - "Every feature MUST have unit tests covering its core functionality")

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

- **Web API**: `src/`, `tests/`, `prisma/` at repository root
- Paths shown below use web application structure as defined in plan.md

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create project directory structure (src/, tests/, prisma/, config/)
- [x] T002 Initialize Node.js project with package.json
- [x] T003 [P] Install TypeScript and configure tsconfig.json in config/
- [x] T004 [P] Install Express.js 4.18+ and @types/express
- [x] T005 [P] Install Prisma 5.x and initialize Prisma in prisma/schema.prisma
- [x] T006 [P] Install Jest 29.x and configure jest.config.js in config/
- [x] T007 [P] Install @tsoa/runtime for OpenAPI generation
- [x] T008 [P] Create .env.example in config/ with DATABASE_URL, PORT, NODE_ENV templates
- [x] T009 [P] Configure ESLint and Prettier in config/
- [x] T010 Create .gitignore with node_modules/, dist/, .env, coverage/

**Checkpoint**: ✅ Project scaffolding complete - all dependencies installed

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T011 Define Prisma schema in prisma/schema.prisma with DiceRoll model (id, expression, results, total, timestamp, advantageMode, randomSourceType, metadata)
- [ ] T012 Run Prisma migration to create database schema: `npx prisma migrate dev --name init` (requires PostgreSQL running)
- [x] T013 Generate Prisma Client: `npx prisma generate`
- [x] T014 Create base TypeScript types in src/models/DiceRoll.ts (DiceRoll interface matching schema)
- [x] T015 [P] Create base TypeScript types in src/models/RollResult.ts (RollResult interface for embedded results)
- [x] T016 [P] Create base TypeScript types in src/models/DiceExpression.ts (transient DiceExpression for parsing)
- [x] T017 [P] Create base TypeScript types in src/models/DiceComponent.ts (transient DiceComponent)
- [x] T018 [P] Create base TypeScript types in src/models/RandomSourceConfig.ts (RandomSourceConfig for RNG)
- [x] T019 Create constants file in src/utils/constants.ts (MAX_DICE=1000, MAX_SIDES=1000000, MAX_EXPRESSION_LENGTH=1000, DICE_NOTATION_REGEX patterns)
- [x] T020 [P] Create custom error classes in src/utils/errors.ts (ValidationError, NotFoundError, ServerError)
- [x] T021 Create global error handler middleware in src/middleware/errorHandler.ts
- [x] T022 [P] Create performance logger middleware in src/middleware/performanceLogger.ts (logs response time, warns if >200ms)
- [x] T023 [P] Create request validator middleware in src/middleware/validator.ts
- [x] T024 Create Express app setup in src/app.ts (configure middleware, CORS, body parser)
- [x] T025 Create server entry point in src/server.ts (start Express server, connect to database)

**Checkpoint**: ✅ Foundation ready - database schema defined, base types defined, Express app configured (⚠️ note: T012 migration requires PostgreSQL to be running)

---

## Phase 3: User Story 1 - Basic Dice Rolling (Priority: P1) 🎯 MVP

**Goal**: Roll standard dice using simple notation like "2d6" or "1d20"

**Independent Test**: Can be fully tested by calling roll endpoint with simple notation and verifying results within valid ranges

### Tests for User Story 1 ⚠️ REQUIRED

> **NOTE: Write these tests FIRST (TDD), ensure they FAIL before implementation**

- [x] T026 [P] [US1] Unit test for DiceParser with basic notation in tests/unit/DiceParser.test.ts (test cases: "2d6", "1d20", "3d8", "abc" invalid, "0d6" edge case)
- [x] T027 [P] [US1] Unit test for DiceRoller basic rolling in tests/unit/DiceRoller.test.ts (test dice within range, correct count, subtotal calculation)
- [x] T028 [P] [US1] Unit test for RandomSource standard RNG in tests/unit/RandomSource.test.ts (test distribution, range bounds)
- [x] T029 [P] [US1] Unit test for DiceService basic integration in tests/unit/DiceService.test.ts (test parse + roll workflow, error handling)
- [x] T030 [US1] Integration test for DiceService with database in tests/integration/DiceService.integration.test.ts (test persistence of rolls)
- [x] T031 [US1] Contract test for POST /api/dice/roll basic rolling in tests/contract/DiceController.test.ts (test HTTP 200, 400 responses, schema validation)

### Implementation for User Story 1

- [x] T032 [P] [US1] Implement DiceParser class in src/services/DiceParser.ts (regex parsing for "NdS" notation, validation, normalization)
- [x] T033 [P] [US1] Implement RandomSource class in src/services/RandomSource.ts (standard Math.random() only, roll method returns 1-S)
- [x] T034 [US1] Implement DiceRoller class in src/services/DiceRoller.ts (depends on T032, T033; roll dice groups, return RollResult objects)
- [x] T035 [US1] Implement DiceService orchestration in src/services/DiceService.ts (depends on T032, T034; parse → validate → roll → return DiceRoll)
- [x] T036 [US1] Implement DiceRollRepository for persistence in src/repositories/DiceRollRepository.ts (Prisma-based save and findById methods)
- [x] T037 [US1] Implement DiceController POST /api/dice/roll endpoint in src/controllers/DiceController.ts (depends on T035, T036; @tsoa decorators, call service, return 200 or 400)
- [x] T038 [US1] Implement validation for dice notation limits in DiceParser (max 1000 dice, max sides, expression length)
- [x] T039 [US1] Add error handling for invalid notation in DiceController (return 400 with clear error message)
- [x] T040 [US1] Integrate performance logging in DiceController (log response time, warn if >200ms per constitution)

**Checkpoint**: ✅ User Story 1 complete and testable - basic dice rolling works with "2d6", "1d20" notation (⚠️ note: tests require PostgreSQL to run)

---

## Phase 4: User Story 2 - Complex Expression Parsing (Priority: P2)

**Goal**: Evaluate complex dice expressions with multiple dice types and modifiers like "2d6+1d4+3"

**Independent Test**: Can be tested by parsing expressions like "2d6+1d4+3" and verifying correct evaluation of all components

### Tests for User Story 2 ⚠️ REQUIRED

- [ ] T041 [P] [US2] Unit test for DiceParser complex expressions in tests/unit/DiceParser.test.ts (test cases: "2d6+3", "1d20-2", "2d6+1d4+5", "3d8-2-1", "2d6++3" invalid)
- [ ] T042 [P] [US2] Unit test for DiceRoller modifier handling in tests/unit/DiceRoller.test.ts (test positive/negative modifiers, multiple modifiers)
- [ ] T043 [P] [US2] Unit test for DiceService complex expressions in tests/unit/DiceService.test.ts (test multi-component expressions, total calculation)
- [ ] T044 [US2] Contract test for POST /api/dice/roll complex expressions in tests/contract/DiceController.test.ts (test complex expression responses, validate RollResult array structure)

### Implementation for User Story 2

- [ ] T045 [P] [US2] Extend DiceParser to parse modifiers in src/services/DiceParser.ts (regex for +N, -N, extract DiceComponent with type="modifier")
- [ ] T046 [P] [US2] Extend DiceParser to handle multiple dice groups in src/services/DiceParser.ts (parse "2d6+1d4" as two separate dice components)
- [ ] T047 [US2] Extend DiceRoller to process modifiers in src/services/DiceRoller.ts (depends on T045; handle modifier components, add/subtract from total)
- [ ] T048 [US2] Update DiceService to handle complex expressions in src/services/DiceService.ts (process multiple components, calculate grand total)
- [ ] T049 [US2] Add validation for consecutive operators in DiceParser (reject "++", "--" with ValidationError)
- [ ] T050 [US2] Update DiceController to document complex expression examples in @tsoa decorators (add example payloads for "2d6+1d4+3")

**Checkpoint**: User Stories 1 AND 2 both work independently - complex expressions like "2d6+1d4+3" evaluate correctly

---

## Phase 5: User Story 3 - Advantage and Disadvantage (Priority: P3)

**Goal**: Support D&D 5e advantage (roll twice, take higher) and disadvantage (roll twice, take lower)

**Independent Test**: Can be tested by rolling with advantage/disadvantage flags and verifying two rolls are made and correct value is selected

### Tests for User Story 3 ⚠️ REQUIRED

- [ ] T051 [P] [US3] Unit test for DiceRoller advantage mechanism in tests/unit/DiceRoller.test.ts (test roll twice, return higher, store both results)
- [ ] T052 [P] [US3] Unit test for DiceRoller disadvantage mechanism in tests/unit/DiceRoller.test.ts (test roll twice, return lower, store both results)
- [ ] T053 [P] [US3] Unit test for DiceService advantage with modifiers in tests/unit/DiceService.test.ts (test "1d20+5" with advantage, modifier applied once)
- [ ] T054 [US3] Contract test for POST /api/dice/roll advantage/disadvantage in tests/contract/DiceController.test.ts (test advantageMode parameter, validate response structure)

### Implementation for User Story 3

- [ ] T055 [P] [US3] Add advantageMode parameter to DiceService.roll() method in src/services/DiceService.ts (enum: "none", "advantage", "disadvantage")
- [ ] T056 [US3] Implement advantage logic in DiceRoller in src/services/DiceRoller.ts (depends on T055; roll twice for first dice component only, return both RollResults with higher marked)
- [ ] T057 [US3] Implement disadvantage logic in DiceRoller in src/services/DiceRoller.ts (depends on T055; roll twice, return lower)
- [ ] T058 [US3] Update DiceController to accept advantageMode in request body in src/controllers/DiceController.ts (add to DiceRollRequest schema)
- [ ] T059 [US3] Add validation for advantage/disadvantage on multiple dice in DiceService (error or warning if applied to "2d6" instead of "1d20")
- [ ] T060 [US3] Update data model to store both rolls in results array in src/models/DiceRoll.ts (store two RollResult objects for advantage/disadvantage)
- [ ] T061 [US3] Document advantage/disadvantage in OpenAPI examples via @tsoa decorators in DiceController

**Checkpoint**: All user stories 1-3 work independently - advantage/disadvantage mechanics functional

---

## Phase 6: User Story 4 - Cryptographic Randomness (Priority: P4)

**Goal**: Support cryptographically secure random number generation for high-stakes games

**Independent Test**: Can be tested by configuring crypto RNG and verifying statistical distribution and unpredictability

### Tests for User Story 4 ⚠️ REQUIRED

- [ ] T062 [P] [US4] Unit test for RandomSource cryptographic mode in tests/unit/RandomSource.test.ts (test crypto.randomInt usage, statistical distribution)
- [ ] T063 [P] [US4] Performance test for crypto RNG in tests/unit/RandomSource.test.ts (verify <200ms response time with crypto mode)
- [ ] T064 [P] [US4] Unit test for RandomSource configuration in tests/unit/RandomSource.test.ts (test switching between standard/crypto modes)
- [ ] T065 [US4] Contract test for randomSourceType parameter in tests/contract/DiceController.test.ts (test "cryptographic" in request body, verify field in response)

### Implementation for User Story 4

- [ ] T066 [P] [US4] Extend RandomSource to support cryptographic mode in src/services/RandomSource.ts (add crypto.randomInt() from Node.js crypto module)
- [ ] T067 [P] [US4] Add sourceType configuration to RandomSource constructor in src/services/RandomSource.ts (accept "standard" or "cryptographic")
- [ ] T068 [US4] Update DiceService to accept randomSourceType parameter in src/services/DiceService.ts (depends on T067; pass to RandomSource)
- [ ] T069 [US4] Update DiceController to accept randomSourceType in request body in src/controllers/DiceController.ts (add to DiceRollRequest schema, default="standard")
- [ ] T070 [US4] Add performance monitoring for crypto mode in DiceService (log warning if crypto mode causes >200ms response)
- [ ] T071 [US4] Update data model to store randomSourceType in DiceRoll in src/models/DiceRoll.ts (add field to track which RNG was used)
- [ ] T072 [US4] Document cryptographic randomness in OpenAPI via @tsoa decorators (add example with randomSourceType="cryptographic")

**Checkpoint**: All 4 user stories independently functional - crypto RNG works and performs within 200ms threshold

---

## Phase 7: History Endpoints (Cross-Cutting Feature)

**Goal**: Implement GET endpoints for roll history retrieval

**Independent Test**: Can be tested independently by creating rolls and querying history

### Tests for History Endpoints ⚠️ REQUIRED

- [ ] T073 [P] Unit test for DiceRollRepository.findById() in tests/unit/DiceRollRepository.test.ts (test retrieval by UUID, not found case)
- [ ] T074 [P] Unit test for DiceRollRepository.findMany() in tests/unit/DiceRollRepository.test.ts (test pagination with limit/offset, ordering by timestamp)
- [ ] T075 Contract test for GET /api/dice/history/{id} in tests/contract/DiceController.test.ts (test 200, 404 responses, UUID validation)
- [ ] T076 Contract test for GET /api/dice/history in tests/contract/DiceController.test.ts (test pagination parameters, response structure)

### Implementation for History Endpoints

- [ ] T077 [P] Implement DiceRollRepository.findById() in src/repositories/DiceRollRepository.ts (Prisma findUnique by id)
- [ ] T078 [P] Implement DiceRollRepository.findMany() in src/repositories/DiceRollRepository.ts (Prisma findMany with pagination, orderBy timestamp desc)
- [ ] T079 Implement GET /api/dice/history/{id} endpoint in src/controllers/DiceController.ts (depends on T077; @tsoa decorators, return 200 or 404)
- [ ] T080 Implement GET /api/dice/history endpoint in src/controllers/DiceController.ts (depends on T078; query params limit/offset, return paginated response)
- [ ] T081 Add input validation for UUID format in DiceController (return 400 if invalid UUID)
- [ ] T082 Add input validation for pagination params in DiceController (limit 1-100, offset >=0)

**Checkpoint**: History endpoints functional - rolls can be retrieved by ID or listed with pagination

---

## Phase 8: Health Check Endpoint

**Goal**: Implement health check for monitoring and uptime verification

### Tests for Health Check ⚠️ REQUIRED

- [ ] T083 Contract test for GET /api/health in tests/contract/DiceController.test.ts (test 200 response, status="healthy", version field)

### Implementation for Health Check

- [ ] T084 Implement GET /api/health endpoint in src/controllers/DiceController.ts (@tsoa decorators, return status, version, timestamp, uptime)

**Checkpoint**: Health endpoint functional - returns API status and version info

---

## Phase 9: OpenAPI Generation and Documentation

**Goal**: Generate OpenAPI 3.0.1 spec and configure Swagger UI

- [ ] T085 Configure @tsoa to generate OpenAPI spec in tsoa.json (output to contracts/openapi-generated.yaml)
- [ ] T086 Run @tsoa codegen to generate routes and OpenAPI spec: `npx tsoa spec-and-routes`
- [ ] T087 Integrate Swagger UI in src/app.ts (serve OpenAPI spec at /docs, spec at /openapi.json)
- [ ] T088 Verify generated OpenAPI spec matches contracts/openapi.yaml from design phase (validate schemas, endpoints, examples)
- [ ] T089 Add npm script in package.json: `"generate:openapi": "tsoa spec-and-routes"`

**Checkpoint**: OpenAPI spec generated automatically from TypeScript code, Swagger UI accessible

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: Final touches, optimizations, and non-functional requirements

- [ ] T090 Add Helmet.js for security headers in src/app.ts (CSP, X-Frame-Options, etc.)
- [ ] T091 [P] Configure CORS in src/app.ts (allow specified origins from .env CORS_ORIGIN)
- [ ] T092 [P] Add request logging with Morgan in src/app.ts (log all HTTP requests)
- [ ] T093 [P] Create database seeding script in prisma/seed.ts (optional: seed test rolls for development)
- [ ] T094 Add npm scripts in package.json: `"dev"`, `"build"`, `"test"`, `"test:unit"`, `"test:integration"`, `"test:contract"`, `"start"`, `"migrate"`
- [ ] T095 Create README.md with setup instructions (reference quickstart.md)
- [ ] T096 Add test coverage configuration in jest.config.js (generate coverage reports, enforce >80% threshold)
- [ ] T097 Run full test suite and verify >80% coverage: `npm test -- --coverage`
- [ ] T098 Performance benchmark with autocannon or ab: verify <200ms p95 latency for roll endpoint
- [ ] T099 Review and fix any ESLint/TypeScript warnings
- [ ] T100 Final code review: verify all constitution principles (RESTful, documented, tested, simple, performant)

**Checkpoint**: All polish tasks complete - ready for production deployment

---

## Dependencies: User Story Completion Order

### Dependency Graph

```
Setup (Phase 1)
    ↓
Foundational (Phase 2) [BLOCKING - must complete before any user story]
    ↓
    ├─→ US1: Basic Dice Rolling (P1) [MVP - independent]
    │
    ├─→ US2: Complex Expressions (P2) [depends on US1 parser/roller]
    │
    ├─→ US3: Advantage/Disadvantage (P3) [depends on US1 basic rolling]
    │
    └─→ US4: Cryptographic RNG (P4) [independent - can parallel with US2/US3]

History Endpoints (Phase 7) [depends on US1 for data model]
Health Check (Phase 8) [independent]
OpenAPI Generation (Phase 9) [depends on all controllers being complete]
Polish (Phase 10) [depends on all implementation complete]
```

### Critical Path

1. **Setup + Foundational** (T001-T025) → BLOCKING for all
2. **US1: Basic Dice Rolling** (T026-T040) → MVP, blocks US2 and US3
3. **US2: Complex Expressions** (T041-T050) → Extends US1
4. **US3: Advantage/Disadvantage** (T051-T061) → Uses US1 rolling logic
5. **US4: Cryptographic RNG** (T062-T072) → Independent, can parallel with US2/US3

### Parallel Execution Opportunities

#### During Setup (Phase 1):

- T003 (TypeScript), T004 (Express), T005 (Prisma), T006 (Jest), T007 (@tsoa), T008 (.env), T009 (Lint) can all run in parallel

#### During Foundational (Phase 2):

- T014-T018 (all model files) can be created in parallel
- T019-T023 (utils and middleware) can be created in parallel after models

#### During US1 Tests:

- T026, T027, T028, T029 (all unit tests) can be written in parallel

#### During US1 Implementation:

- T032 (DiceParser) and T033 (RandomSource) can be implemented in parallel

#### Between User Stories:

- US4 (Crypto RNG) can be developed in parallel with US2 or US3 since it's independent

**Example Parallel Workflow for US1**:

```
Day 1: T026, T027, T028, T029 in parallel (write all unit tests first)
Day 2: T032, T033 in parallel (parser + RNG), then T034 (roller)
Day 3: T035, T036 (service + controller + repository)
Day 4: T030, T031 (integration + contract tests), T037-T040 (validation + error handling)
```

---

## Task Summary

**Total Tasks**: 100

- **Phase 1 (Setup)**: 10 tasks
- **Phase 2 (Foundational)**: 15 tasks (BLOCKING)
- **Phase 3 (US1 - Basic Rolling)**: 15 tasks (6 tests + 9 implementation)
- **Phase 4 (US2 - Complex Expressions)**: 10 tasks (4 tests + 6 implementation)
- **Phase 5 (US3 - Advantage/Disadvantage)**: 11 tasks (4 tests + 7 implementation)
- **Phase 6 (US4 - Crypto RNG)**: 11 tasks (4 tests + 7 implementation)
- **Phase 7 (History Endpoints)**: 10 tasks (4 tests + 6 implementation)
- **Phase 8 (Health Check)**: 2 tasks (1 test + 1 implementation)
- **Phase 9 (OpenAPI)**: 5 tasks
- **Phase 10 (Polish)**: 11 tasks

**Test Tasks**: 28 (28% of total - exceeds constitution requirement)
**Implementation Tasks**: 62 (62% of total)
**Infrastructure Tasks**: 10 (10% of total)

**Parallelizable Tasks**: 35 tasks marked with [P]
**User Story Mapping**:

- US1: 15 tasks
- US2: 10 tasks
- US3: 11 tasks
- US4: 11 tasks
- Cross-cutting: 28 tasks

---

## Implementation Strategy

### MVP Scope (Minimum Viable Product)

**Deliver US1 only for fastest time-to-value:**

- Setup + Foundational + US1 = 40 tasks
- Estimated: 3-5 days for experienced developer
- Delivers: Basic dice rolling with "2d6", "1d20" notation, full test coverage

### Incremental Delivery Plan

1. **Week 1**: Setup + Foundational + US1 (MVP)
2. **Week 2**: US2 (Complex Expressions) + US4 (Crypto RNG in parallel)
3. **Week 3**: US3 (Advantage/Disadvantage) + History Endpoints
4. **Week 4**: OpenAPI + Polish + Performance tuning

### Quality Gates

- **After US1**: Run tests, verify >80% coverage, benchmark <200ms
- **After US2**: Integration tests pass, complex expressions work
- **After US3**: Advantage/disadvantage validated against D&D 5e rules
- **After US4**: Statistical tests pass for crypto RNG
- **Before Production**: All 28 test tasks passing, OpenAPI spec validated, performance benchmarked

---

## Format Validation ✅

All tasks follow the required checklist format:

- ✅ Checkbox: `- [ ]` at start of every task
- ✅ Task ID: Sequential (T001-T100)
- ✅ [P] marker: Only on parallelizable tasks (35 tasks)
- ✅ [Story] label: Only on user story tasks (US1, US2, US3, US4)
- ✅ Description: Clear action with exact file path
- ✅ No placeholders or example tasks - all are concrete and actionable

**Validation**: ✅ PASS - All 100 tasks meet format requirements
