# Feature Specification: Dice Rolling Engine

**Feature Branch**: `001-dice-engine`  
**Created**: 2026-02-06  
**Status**: Draft  
**Input**: User description: "Build a dice rolling engine that supports: Standard dice notation (e.g., 2d6, 1d20+5, 3d8-2), Parsing expressions like 2d6+1d4+3, Return individual rolls and total, Support for advantage/disadvantage (roll twice, take higher/lower), Cryptographically secure random number generation"

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Basic Dice Rolling (Priority: P1) 🎯 MVP

A game developer wants to roll standard dice using simple notation like "2d6" or "1d20" to generate random outcomes for game mechanics.

**Why this priority**: This is the core functionality that all other features depend on. Without basic dice rolling, the engine has no value. This represents the minimum viable product.

**Independent Test**: Can be fully tested by calling the roll function with simple notation (e.g., "2d6") and verifying that it returns the expected number of dice results within valid ranges (1-6 for d6). Delivers immediate value for basic game mechanics.

**Acceptance Scenarios**:

1. **Given** a dice notation "2d6", **When** the user rolls the dice, **Then** the system returns two individual results between 1-6 and their sum
2. **Given** a dice notation "1d20", **When** the user rolls the dice, **Then** the system returns one result between 1-20 and the total
3. **Given** a dice notation "3d8", **When** the user rolls the dice, **Then** the system returns three individual results between 1-8 and their sum
4. **Given** an invalid dice notation "abc", **When** the user attempts to roll, **Then** the system returns a clear error message
5. **Given** a dice notation with zero dice "0d6", **When** the user attempts to roll, **Then** the system returns an error or handles gracefully

---

### User Story 2 - Complex Expression Parsing (Priority: P2)

A game developer needs to evaluate complex dice expressions with multiple dice types and modifiers like "2d6+1d4+3" for spells that combine different damage types and bonuses.

**Why this priority**: Many game systems require combining multiple dice types and adding modifiers. This extends the basic functionality to handle real-world game mechanics but isn't required for MVP.

**Independent Test**: Can be tested by parsing expressions like "2d6+1d4+3" and verifying correct evaluation of all components. Works independently from advantage/disadvantage features.

**Acceptance Scenarios**:

1. **Given** an expression "2d6+3", **When** the user rolls, **Then** the system returns individual dice results for 2d6, the modifier +3, and the total sum
2. **Given** an expression "1d20-2", **When** the user rolls, **Then** the system returns the d20 result, the modifier -2, and the total (with proper subtraction)
3. **Given** an expression "2d6+1d4+5", **When** the user rolls, **Then** the system returns individual results for each dice group, the modifier, and the grand total
4. **Given** an expression with multiple negative modifiers "3d8-2-1", **When** the user rolls, **Then** the system correctly subtracts all modifiers
5. **Given** an expression with invalid syntax "2d6++3", **When** the user attempts to roll, **Then** the system returns a clear parsing error

---

### User Story 3 - Advantage and Disadvantage (Priority: P3)

A game developer implementing D&D 5e mechanics needs to support advantage (roll twice, take higher) and disadvantage (roll twice, take lower) for checks and saves.

**Why this priority**: This is a specific game mechanic used in popular systems like D&D 5e. It's valuable but not essential for all games, making it a lower priority enhancement.

**Independent Test**: Can be tested by rolling with advantage/disadvantage flags and verifying two rolls are made and correct value is selected. Works with basic rolling (P1) but doesn't require complex expressions (P2).

**Acceptance Scenarios**:

1. **Given** a dice notation "1d20" with advantage flag, **When** the user rolls, **Then** the system rolls twice and returns both results with the higher value marked as the final result
2. **Given** a dice notation "1d20" with disadvantage flag, **When** the user rolls, **Then** the system rolls twice and returns both results with the lower value marked as the final result
3. **Given** a complex expression "1d20+5" with advantage, **When** the user rolls, **Then** the system rolls the d20 twice, takes the higher roll, and adds the modifier once
4. **Given** a dice notation "2d6" (multiple dice) with advantage, **When** the user attempts to roll, **Then** the system either applies advantage to each die or returns an error (depending on game rules interpretation)

---

### User Story 4 - Cryptographic Randomness (Priority: P4)

A game developer building a high-stakes online game needs cryptographically secure random number generation to prevent cheating and ensure fairness.

**Why this priority**: For most casual games, standard PRNG is sufficient. Cryptographic randomness is important for competitive/monetary games but adds complexity and potential performance overhead.

**Independent Test**: Can be tested by configuring the engine to use a cryptographic RNG source and verifying through statistical tests that the output is unpredictable. Can be tested independently from all other features.

**Acceptance Scenarios**:

1. **Given** the engine is configured for cryptographic randomness, **When** a user rolls "1d6" 10,000 times, **Then** each number (1-6) appears approximately 16.67% of the time (±2% tolerance)
2. **Given** the engine is configured for cryptographic randomness, **When** a user rolls "1d20" repeatedly, **Then** the sequence of results is non-predictable (passes statistical randomness tests)
3. **Given** the engine is configured for cryptographic randomness, **When** comparing performance to standard PRNG, **Then** the response time remains under 200ms per roll (constitution requirement)
4. **Given** the engine is configured for standard randomness, **When** a user rolls dice, **Then** the system documents that standard PRNG is being used (transparency)

---

### Edge Cases

- What happens when the user inputs extremely large dice counts (e.g., "1000000d6") that could cause memory or performance issues?
- How does the system handle negative dice counts (e.g., "-2d6")?
- What happens when dice sides are zero or negative (e.g., "2d0" or "2d-6")?
- How does the system handle whitespace variations in expressions (e.g., "2d6 + 3" vs "2d6+3")?
- What happens when an expression exceeds maximum length limits?
- How does the system handle concurrent roll requests in a multi-user environment?
- What happens if the cryptographic RNG source is unavailable or fails?

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: System MUST parse standard dice notation in the format "NdS" where N is the number of dice and S is the number of sides
- **FR-002**: System MUST support dice with common side counts (d4, d6, d8, d10, d12, d20, d100)
- **FR-003**: System MUST parse and evaluate expressions containing multiple dice rolls and arithmetic modifiers (e.g., "2d6+1d4+3")
- **FR-004**: System MUST return both individual roll results and the total sum for each roll operation
- **FR-005**: System MUST support positive and negative modifiers in expressions (e.g., "1d20+5", "3d6-2")
- **FR-006**: System MUST implement advantage mechanism (roll twice, return higher result)
- **FR-007**: System MUST implement disadvantage mechanism (roll twice, return lower result)
- **FR-008**: System MUST use cryptographically secure random number generation when configured to do so
- **FR-009**: System MUST validate dice notation before attempting to roll (fail fast on invalid input)
- **FR-010**: System MUST return clear, actionable error messages for invalid notation or parsing failures
- **FR-011**: System MUST complete each roll operation within 200ms (per constitution performance requirement)
- **FR-012**: System MUST support custom dice with arbitrary side counts (e.g., "2d7", "1d37")
- **FR-013**: System MUST handle expressions with multiple operations in the correct order (left-to-right evaluation)
- **FR-014**: System MUST protect against resource exhaustion from malicious inputs (limit max dice count and max sides)

### Key Entities

- **DiceRoll**: Represents a completed dice roll operation
  - Attributes: original expression (string), individual results (array of integers), total (integer), timestamp, advantage/disadvantage flag, random source type
- **DiceExpression**: Represents a parsed dice notation before evaluation
  - Attributes: dice components (array of {count, sides}), modifiers (array of {operator, value}), validation status
- **RollResult**: Represents a single dice group's results
  - Attributes: dice count, dice sides, individual rolls (array), subtotal
- **RandomSource**: Configuration for random number generation
  - Attributes: source type (standard/cryptographic), seed (optional), statistics tracking

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: System correctly parses and evaluates 100% of valid standard dice notations (d4, d6, d8, d10, d12, d20, d100) without errors
- **SC-002**: System completes all roll operations in under 200ms for expressions with up to 100 dice
- **SC-003**: When rolling 10,000 times with a fair d6, each face (1-6) appears between 15.67% and 17.67% of the time (within 1% of expected 16.67%)
- **SC-004**: System correctly handles and reports errors for 100% of malformed expressions with clear, actionable error messages
- **SC-005**: Advantage/disadvantage mechanics produce correct results (higher/lower of two rolls) in 100% of test cases
- **SC-006**: Cryptographic RNG mode passes NIST Statistical Test Suite for random number quality
- **SC-007**: System protects against resource exhaustion by rejecting expressions exceeding safety limits (max 1000 dice per expression)
- **SC-008**: Complex expressions with multiple dice types and modifiers evaluate with 100% mathematical accuracy

## Assumptions

- The engine will be implemented as a library/service that can be integrated into a larger game system (not a standalone application)
- Standard dice notation follows industry conventions (NdS format where N and S are positive integers)
- Advantage/disadvantage mechanics follow D&D 5e rules (applicable only to single d20 rolls)
- For cryptographic randomness, we can use the platform's secure random source (e.g., `crypto.getRandomValues()` in JavaScript, `RandomNumberGenerator` in C#)
- Maximum expression length is limited to 1000 characters to prevent abuse
- Maximum dice count per expression is 1000 to balance functionality with performance
- Floating-point dice (e.g., "2.5d6") are not supported and should be rejected
- Division and multiplication operators are not required in expressions (only addition and subtraction)
