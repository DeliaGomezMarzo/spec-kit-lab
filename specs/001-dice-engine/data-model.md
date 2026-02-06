# Data Model: Dice Rolling Engine

**Phase**: 1 - Design & Contracts  
**Date**: 2026-02-06  
**Purpose**: Define domain entities, relationships, and validation rules

## Overview

This document defines the data model for the dice rolling engine. The model supports basic dice rolling (P1), complex expressions (P2), advantage/disadvantage mechanics (P3), and cryptographic randomness configuration (P4).

## Entity Definitions

### 1. DiceRoll

**Description**: Represents a completed dice roll operation with full details

**Attributes**:

| Attribute          | Type         | Required | Description                                      | Validation                             |
| ------------------ | ------------ | -------- | ------------------------------------------------ | -------------------------------------- |
| `id`               | UUID         | Yes      | Unique identifier for the roll                   | Auto-generated                         |
| `expression`       | String       | Yes      | Original dice notation (e.g., "2d6+3")           | 1-1000 characters, valid dice notation |
| `results`          | RollResult[] | Yes      | Individual results for each dice group           | 1-1000 elements                        |
| `total`            | Integer      | Yes      | Grand total of all dice + modifiers              | -∞ to +∞                               |
| `timestamp`        | DateTime     | Yes      | When the roll was executed                       | ISO 8601 format                        |
| `advantageMode`    | Enum         | No       | "none", "advantage", "disadvantage"              | Default: "none"                        |
| `randomSourceType` | Enum         | Yes      | "standard" or "cryptographic"                    | Default: "standard"                    |
| `metadata`         | JSON         | No       | Additional context (user ID, game session, etc.) | Max 10KB                               |

**Relationships**:

- `results`: One-to-many with RollResult (embedded)

**Indexes**:

- Primary key on `id`
- Index on `timestamp` for history queries
- Optional index on `metadata.userId` for user-specific queries

**Lifecycle**:

1. Created when roll request received
2. Immutable after creation (rolls are historical records)
3. Can be retrieved by ID or queried by timestamp range

**Validation Rules**:

- Expression must match dice notation pattern: `/^[\dd+\-\s]+$/`
- Total must equal sum of all roll results + modifiers
- Results array must not be empty
- Timestamp must not be in the future

---

### 2. RollResult

**Description**: Represents the results of a single dice group (e.g., "2d6" within an expression)

**Attributes**:

| Attribute         | Type      | Required | Description             | Validation                             |
| ----------------- | --------- | -------- | ----------------------- | -------------------------------------- |
| `diceCount`       | Integer   | Yes      | Number of dice rolled   | 1-1000                                 |
| `diceSides`       | Integer   | Yes      | Number of sides per die | 1-1000000                              |
| `individualRolls` | Integer[] | Yes      | Each die's result       | Length = diceCount, values 1-diceSides |
| `subtotal`        | Integer   | Yes      | Sum of individual rolls | Sum of individualRolls                 |
| `rollType`        | String    | Yes      | "dice" or "modifier"    | Enum: ["dice", "modifier"]             |

**Relationships**:

- Belongs to one DiceRoll (embedded, not a separate table)

**Validation Rules**:

- `individualRolls.length` must equal `diceCount`
- Each roll in `individualRolls` must be between 1 and `diceSides` (inclusive)
- `subtotal` must equal sum of `individualRolls`
- If `rollType` is "modifier", `diceCount` should be 0 and `individualRolls` empty

**Example**:

```json
{
  "diceCount": 2,
  "diceSides": 6,
  "individualRolls": [4, 5],
  "subtotal": 9,
  "rollType": "dice"
}
```

---

### 3. DiceExpression

**Description**: Parsed representation of a dice notation before execution (transient, not persisted)

**Attributes**:

| Attribute          | Type            | Required | Description                            |
| ------------------ | --------------- | -------- | -------------------------------------- |
| `original`         | String          | Yes      | Original input expression              |
| `normalized`       | String          | Yes      | Whitespace-normalized expression       |
| `components`       | DiceComponent[] | Yes      | Parsed dice groups and modifiers       |
| `isValid`          | Boolean         | Yes      | Whether expression passed validation   |
| `validationErrors` | String[]        | No       | List of validation errors (if invalid) |

**Relationships**:

- Not persisted (transient object used during parsing)
- Used by DiceService to validate before rolling

**Validation Rules**:

- At least one dice component or modifier
- No consecutive operators (e.g., "++", "--")
- All dice components have positive count and sides
- Total dice count across all components <= 1000

**Example**:

```typescript
{
  original: "2d6 + 1d4 + 3",
  normalized: "2d6+1d4+3",
  components: [
    { type: "dice", count: 2, sides: 6 },
    { type: "dice", count: 1, sides: 4 },
    { type: "modifier", value: 3 }
  ],
  isValid: true,
  validationErrors: []
}
```

---

### 4. DiceComponent

**Description**: Individual component of a dice expression (transient, not persisted)

**Attributes**:

| Attribute  | Type    | Required    | Description                                  |
| ---------- | ------- | ----------- | -------------------------------------------- |
| `type`     | Enum    | Yes         | "dice" or "modifier"                         |
| `count`    | Integer | Conditional | Number of dice (required if type="dice")     |
| `sides`    | Integer | Conditional | Number of sides (required if type="dice")    |
| `value`    | Integer | Conditional | Modifier value (required if type="modifier") |
| `operator` | Enum    | Conditional | "+" or "-" (required for modifiers)          |

**Validation Rules**:

- If `type` is "dice": `count` and `sides` must be present and positive
- If `type` is "modifier": `value` and `operator` must be present
- `count` <= 1000, `sides` <= 1000000, `value` <= 1000000

---

### 5. RandomSourceConfig

**Description**: Configuration for random number generation (application-level, not per-roll)

**Attributes**:

| Attribute            | Type    | Required | Description                              | Default    |
| -------------------- | ------- | -------- | ---------------------------------------- | ---------- |
| `sourceType`         | Enum    | Yes      | "standard" or "cryptographic"            | "standard" |
| `seed`               | Integer | No       | Optional seed for deterministic testing  | null       |
| `statisticsTracking` | Boolean | Yes      | Whether to track distribution statistics | false      |

**Relationships**:

- Singleton configuration at application level
- Can be overridden per-request via API parameter

**Validation Rules**:

- `sourceType` must be one of the valid enum values
- If `seed` is provided, must be a 32-bit integer
- `statisticsTracking` is boolean only

**Usage**:

- Configured at application startup via environment variables
- Can be overridden by API clients who need cryptographic randomness

---

## Relationships Diagram

```
┌─────────────────────────────────────────┐
│           DiceRoll                      │
│  ┌──────────────────────────────────┐  │
│  │ id: UUID                         │  │
│  │ expression: String               │  │
│  │ results: RollResult[]            │◄─┼──┐
│  │ total: Integer                   │  │  │
│  │ timestamp: DateTime              │  │  │
│  │ advantageMode: Enum              │  │  │
│  │ randomSourceType: Enum           │  │  │
│  │ metadata: JSON                   │  │  │
│  └──────────────────────────────────┘  │  │
└─────────────────────────────────────────┘  │
                                              │
                              Embeds multiple │
                                              │
                     ┌────────────────────────┘
                     │
                     ▼
        ┌──────────────────────────────┐
        │       RollResult             │
        │  ┌────────────────────────┐  │
        │  │ diceCount: Integer     │  │
        │  │ diceSides: Integer     │  │
        │  │ individualRolls: Int[] │  │
        │  │ subtotal: Integer      │  │
        │  │ rollType: String       │  │
        │  └────────────────────────┘  │
        └──────────────────────────────┘

┌─────────────────────────────────────────┐
│      RandomSourceConfig (Singleton)     │
│  ┌──────────────────────────────────┐  │
│  │ sourceType: Enum                 │  │
│  │ seed: Integer?                   │  │
│  │ statisticsTracking: Boolean      │  │
│  └──────────────────────────────────┘  │
└─────────────────────────────────────────┘

Transient Objects (Not Persisted):
┌──────────────────────────────────┐
│       DiceExpression             │
│  ┌────────────────────────────┐  │
│  │ original: String           │  │
│  │ normalized: String         │  │
│  │ components: Component[]    │◄─┼──┐
│  │ isValid: Boolean           │  │  │
│  │ validationErrors: String[] │  │  │
│  └────────────────────────────┘  │  │
└──────────────────────────────────┘  │
                                      │
                       Contains many  │
                                      │
              ┌───────────────────────┘
              │
              ▼
   ┌──────────────────────────┐
   │     DiceComponent        │
   │  ┌────────────────────┐  │
   │  │ type: Enum         │  │
   │  │ count?: Integer    │  │
   │  │ sides?: Integer    │  │
   │  │ value?: Integer    │  │
   │  │ operator?: Enum    │  │
   │  └────────────────────┘  │
   └──────────────────────────┘
```

---

## State Transitions

### DiceRoll Lifecycle

```
┌─────────────┐
│   Request   │  User sends dice expression
│   Received  │  (e.g., "2d6+3")
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Parsing &  │  DiceExpression created
│ Validation  │  Components extracted
└──────┬──────┘  Validation rules checked
       │
       ├──[Invalid]──► Error Response (400)
       │
       ▼ [Valid]
┌─────────────┐
│   Rolling   │  For each component:
│  Execution  │   - Roll dice or apply modifier
└──────┬──────┘   - Store in RollResult[]
       │
       ▼
┌─────────────┐
│ Persistence │  Create DiceRoll entity
│             │  Save to database
└──────┬──────┘  Assign UUID
       │
       ▼
┌─────────────┐
│  Response   │  Return DiceRoll to client
│   Success   │  HTTP 200 with full details
└─────────────┘

[Note: DiceRoll entities are immutable after creation]
```

### Advantage/Disadvantage State

For rolls with advantage/disadvantage (D&D 5e mechanics):

```
Standard Roll (advantageMode: "none"):
  Roll dice once → Store results → Return total

Advantage Roll (advantageMode: "advantage"):
  Roll dice TWICE → Store both as separate RollResult → Return higher total

Disadvantage Roll (advantageMode: "disadvantage"):
  Roll dice TWICE → Store both as separate RollResult → Return lower total

[Note: Advantage/disadvantage only applies to the first dice component,
        typically a 1d20. Modifiers are added once to the chosen result.]
```

---

## Database Schema (Prisma)

```prisma
// prisma/schema.prisma

model DiceRoll {
  id                String   @id @default(uuid())
  expression        String   @db.VarChar(1000)
  results           Json     // Array of RollResult objects
  total             Int
  timestamp         DateTime @default(now())
  advantageMode     AdvantageMode @default(NONE)
  randomSourceType  RandomSource  @default(STANDARD)
  metadata          Json?    @db.JsonB

  @@index([timestamp])
  @@index([metadata(path: "$.userId")])
  @@map("dice_rolls")
}

enum AdvantageMode {
  NONE
  ADVANTAGE
  DISADVANTAGE
}

enum RandomSource {
  STANDARD
  CRYPTOGRAPHIC
}
```

**Notes**:

- `results` stored as JSON array for flexibility (RollResult objects)
- `metadata` uses JSONB in PostgreSQL for efficient querying
- Indexes on `timestamp` for history queries
- Optional user-specific index on metadata path

---

## Validation Summary

### Expression-Level Validation

| Rule       | Check                         | Error Message                                           |
| ---------- | ----------------------------- | ------------------------------------------------------- |
| Length     | 1-1000 characters             | "Expression too long (max 1000 characters)"             |
| Format     | Matches dice notation pattern | "Invalid dice notation format"                          |
| Components | At least one dice or modifier | "Expression must contain at least one dice or modifier" |
| Dice Count | Total dice <= 1000            | "Too many dice (max 1000 per expression)"               |
| Dice Sides | Each die sides <= 1000000     | "Too many sides (max 1000000 per die)"                  |
| Operators  | No consecutive operators      | "Invalid operator sequence"                             |

### Roll-Level Validation

| Rule           | Check                          | Error Message                                              |
| -------------- | ------------------------------ | ---------------------------------------------------------- |
| Advantage Mode | Only for single dice component | "Advantage/disadvantage only applies to single dice rolls" |
| Random Source  | Valid enum value               | "Invalid random source type"                               |
| Metadata Size  | <= 10KB                        | "Metadata too large (max 10KB)"                            |

---

## Data Access Patterns

### Common Queries

1. **Create New Roll**:

   ```typescript
   await prisma.diceRoll.create({
     data: {
       expression: "2d6+3",
       results: [...],
       total: 15,
       advantageMode: "NONE",
       randomSourceType: "STANDARD"
     }
   });
   ```

2. **Get Roll by ID**:

   ```typescript
   await prisma.diceRoll.findUnique({
     where: { id: rollId },
   });
   ```

3. **Get Recent Rolls** (with pagination):

   ```typescript
   await prisma.diceRoll.findMany({
     orderBy: { timestamp: "desc" },
     take: 20,
     skip: offset,
   });
   ```

4. **Get User's Roll History** (if metadata.userId exists):
   ```typescript
   await prisma.diceRoll.findMany({
     where: {
       metadata: {
         path: ["userId"],
         equals: userId,
       },
     },
     orderBy: { timestamp: "desc" },
   });
   ```

### Performance Considerations

- **Read-Heavy**: Most queries are historical lookups (GET operations)
- **Write Pattern**: Each roll writes once, never updated
- **Indexing Strategy**: Index on timestamp for chronological queries
- **Partitioning**: Future enhancement for large datasets (partition by month)

---

## Extension Points

Future enhancements that may require schema changes:

1. **User Accounts**: Add `userId` foreign key to DiceRoll (currently in metadata)
2. **Named Presets**: Table for saved dice expressions per user
3. **Statistics Aggregation**: Separate table for pre-computed statistics
4. **Game Sessions**: Link rolls to game sessions for campaign tracking
5. **Webhooks**: Table for webhook subscriptions on certain roll patterns

These are not implemented in Phase 1 but the schema is designed to accommodate them.

---

## Next Steps

Proceed with:

1. Generate OpenAPI contract in `contracts/openapi.yaml`
2. Create `quickstart.md` for developer setup
