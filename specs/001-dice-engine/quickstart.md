# Quickstart Guide: Dice Rolling Engine

**Last Updated**: 2026-02-06  
**Target Audience**: Developers setting up the project for the first time

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 20 LTS or higher ([download](https://nodejs.org/))
- **PostgreSQL** 15 or higher ([download](https://www.postgresql.org/download/))
- **Git** ([download](https://git-scm.com/downloads))
- **npm** 9+ or **yarn** 1.22+ (comes with Node.js)

**Recommended Tools**:

- **VS Code** with TypeScript and Prisma extensions
- **Postman** or **Insomnia** for API testing
- **Docker** (optional, for containerized PostgreSQL)

---

## Setup Steps

### 1. Clone the Repository

```bash
git clone <repository-url>
cd dice-engine
git checkout 001-dice-engine  # Feature branch
```

### 2. Install Dependencies

```bash
npm install
```

This installs:

- Express.js (REST API framework)
- Prisma (ORM)
- Jest (testing framework)
- TypeScript and related tooling
- @tsoa (OpenAPI generation)

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```bash
cp config/.env.example .env
```

Edit `.env` with your configuration:

```env
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/dice_engine_dev"

# Server Configuration
PORT=3000
NODE_ENV=development

# Random Source Configuration
DEFAULT_RANDOM_SOURCE=standard  # or "cryptographic"

# Performance Monitoring
LOG_LEVEL=info
ENABLE_PERFORMANCE_LOGGING=true

# CORS Configuration (for frontend integration)
CORS_ORIGIN=http://localhost:5173
```

**Docker PostgreSQL** (optional):

```bash
docker run --name dice-engine-db \
  -e POSTGRES_USER=diceuser \
  -e POSTGRES_PASSWORD=dicepass \
  -e POSTGRES_DB=dice_engine_dev \
  -p 5432:5432 \
  -d postgres:15
```

### 4. Setup Database

Run Prisma migrations to create the database schema:

```bash
# Generate Prisma Client from schema
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# (Optional) Seed database with test data
npx prisma db seed
```

Verify the database:

```bash
npx prisma studio  # Opens GUI at http://localhost:5555
```

### 5. Build TypeScript

Compile TypeScript to JavaScript:

```bash
npm run build
```

This creates a `dist/` folder with compiled code.

### 6. Start the Development Server

```bash
npm run dev
```

The server starts at `http://localhost:3000`. You should see:

```
🎲 Dice Rolling Engine API
✓ Database connected
✓ OpenAPI spec generated
✓ Server listening on http://localhost:3000
✓ Swagger UI available at http://localhost:3000/docs
```

---

## Testing the API

### 1. Health Check

```bash
curl http://localhost:3000/api/health
```

Expected response:

```json
{
  "status": "healthy",
  "version": "1.0.0",
  "timestamp": "2026-02-06T10:00:00Z",
  "uptime": 30
}
```

### 2. Basic Dice Roll

```bash
curl -X POST http://localhost:3000/api/dice/roll \
  -H "Content-Type: application/json" \
  -d '{"expression": "2d6"}'
```

Expected response:

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "expression": "2d6",
  "results": [
    {
      "diceCount": 2,
      "diceSides": 6,
      "individualRolls": [4, 5],
      "subtotal": 9,
      "rollType": "dice"
    }
  ],
  "total": 9,
  "timestamp": "2026-02-06T10:01:00Z",
  "advantageMode": "none",
  "randomSourceType": "standard"
}
```

### 3. Complex Expression

```bash
curl -X POST http://localhost:3000/api/dice/roll \
  -H "Content-Type: application/json" \
  -d '{"expression": "2d6+1d4+3"}'
```

### 4. Advantage Roll (D&D 5e)

```bash
curl -X POST http://localhost:3000/api/dice/roll \
  -H "Content-Type: application/json" \
  -d '{
    "expression": "1d20",
    "advantageMode": "advantage"
  }'
```

### 5. Cryptographic Randomness

```bash
curl -X POST http://localhost:3000/api/dice/roll \
  -H "Content-Type: application/json" \
  -d '{
    "expression": "1d20+5",
    "randomSourceType": "cryptographic"
  }'
```

### 6. Get Roll History

```bash
curl http://localhost:3000/api/dice/history?limit=10&offset=0
```

---

## Swagger UI

The API includes interactive documentation via Swagger UI:

1. Open browser to: `http://localhost:3000/docs`
2. Explore all endpoints
3. Test requests directly from the UI
4. View request/response schemas

The OpenAPI 3.0.1 spec is available at: `http://localhost:3000/openapi.json`

---

## Running Tests

### Unit Tests

Test individual components (parser, roller, service):

```bash
npm run test:unit
```

Expected output:

```
PASS tests/unit/DiceParser.test.ts
PASS tests/unit/DiceRoller.test.ts
PASS tests/unit/RandomSource.test.ts
PASS tests/unit/DiceService.test.ts

Test Suites: 4 passed, 4 total
Tests:       42 passed, 42 total
Coverage:    87% statements, 85% branches
```

### Integration Tests

Test service + database interaction:

```bash
npm run test:integration
```

### Contract Tests

Test API endpoints against OpenAPI spec:

```bash
npm run test:contract
```

### All Tests + Coverage

```bash
npm test
```

Generates coverage report in `coverage/` folder.

---

## Project Structure

```
dice-engine/
├── src/
│   ├── controllers/        # Express route controllers
│   ├── services/           # Business logic (parser, roller, service)
│   ├── repositories/       # Prisma data access
│   ├── models/             # TypeScript types and interfaces
│   ├── middleware/         # Error handling, logging, validation
│   ├── utils/              # Constants, helpers, errors
│   ├── app.ts              # Express app configuration
│   └── server.ts           # Entry point
├── prisma/
│   ├── schema.prisma       # Database schema
│   └── migrations/         # Migration history
├── tests/
│   ├── unit/               # Unit tests
│   ├── integration/        # Integration tests
│   └── contract/           # API contract tests
├── config/
│   ├── tsconfig.json       # TypeScript config
│   ├── jest.config.js      # Jest config
│   └── .env.example        # Environment template
├── specs/
│   └── 001-dice-engine/    # Feature specification and design docs
└── package.json
```

---

## Development Workflow

### 1. Make Changes

Edit files in `src/`:

- **Controllers**: HTTP request/response handling
- **Services**: Business logic (add features here)
- **Repositories**: Database queries
- **Models**: Type definitions

### 2. Watch Mode (Auto-Reload)

```bash
npm run dev  # Auto-reloads on file changes
```

### 3. Run Tests

```bash
npm run test:watch  # Re-runs tests on changes
```

### 4. Check Types

```bash
npm run typecheck  # TypeScript compilation check
```

### 5. Lint Code

```bash
npm run lint         # Check for issues
npm run lint:fix     # Auto-fix issues
```

### 6. Format Code

```bash
npm run format       # Format with Prettier
```

---

## Common Tasks

### Adding a New Endpoint

1. Define route in `src/controllers/DiceController.ts`
2. Add method with `@Post`, `@Get`, etc. decorators
3. Implement business logic in `src/services/`
4. Update OpenAPI (auto-generated via @tsoa)
5. Add tests in `tests/contract/`

### Adding a New Feature

1. Update `prisma/schema.prisma` with new fields/tables
2. Run `npx prisma migrate dev --name <feature-name>`
3. Update models in `src/models/`
4. Implement in services
5. Add tests

### Database Migrations

```bash
# Create new migration
npx prisma migrate dev --name add_user_table

# Apply migrations (production)
npx prisma migrate deploy

# Reset database (DESTRUCTIVE - dev only)
npx prisma migrate reset
```

### Prisma Studio (Database GUI)

```bash
npx prisma studio  # Opens at http://localhost:5555
```

---

## Troubleshooting

### "Database connection failed"

**Solution**:

1. Verify PostgreSQL is running: `pg_isready -h localhost -p 5432`
2. Check `.env` DATABASE_URL is correct
3. Test connection: `psql -h localhost -U <username> -d dice_engine_dev`

### "Port 3000 already in use"

**Solution**:

1. Change PORT in `.env` to another value (e.g., 3001)
2. Or kill existing process: `lsof -ti:3000 | xargs kill`

### "Module not found" errors

**Solution**:

1. Delete `node_modules/` and `package-lock.json`
2. Run `npm install` again
3. Rebuild: `npm run build`

### Tests failing

**Solution**:

1. Ensure test database is set up: `DATABASE_URL` in `.env.test`
2. Run migrations on test DB: `npx dotenv -e .env.test prisma migrate dev`
3. Clear Jest cache: `npm test -- --clearCache`

### OpenAPI spec not updating

**Solution**:

1. Rebuild the project: `npm run build`
2. Restart dev server: `npm run dev`
3. Check `@tsoa` decorators are correctly applied

---

## Performance Benchmarking

### Response Time Testing

```bash
# Install Apache Bench
apt-get install apache2-utils  # Linux
brew install httpd              # macOS

# Benchmark roll endpoint
ab -n 1000 -c 10 -p payload.json -T application/json \
  http://localhost:3000/api/dice/roll
```

**Target**: p95 < 200ms (per constitution)

### Load Testing

```bash
# Using autocannon
npm install -g autocannon

autocannon -c 100 -d 30 -m POST \
  -H "Content-Type: application/json" \
  -b '{"expression":"2d6"}' \
  http://localhost:3000/api/dice/roll
```

---

## Next Steps

1. **Read the Spec**: See [spec.md](spec.md) for feature requirements
2. **Review Architecture**: See [plan.md](plan.md) for technical design
3. **Explore Data Model**: See [data-model.md](data-model.md) for entities
4. **Run Tests**: Familiarize yourself with test suite
5. **Try Examples**: Use Swagger UI to experiment with API
6. **Implement Features**: Follow [tasks.md](tasks.md) for implementation order

---

## Resources

- **OpenAPI Spec**: [contracts/openapi.yaml](contracts/openapi.yaml)
- **TypeScript Docs**: https://www.typescriptlang.org/docs/
- **Express.js Guide**: https://expressjs.com/en/guide/routing.html
- **Prisma Docs**: https://www.prisma.io/docs/
- **Jest Docs**: https://jestjs.io/docs/getting-started
- **@tsoa Docs**: https://tsoa-community.github.io/docs/

---

## Support

For issues or questions:

- Check [spec.md](spec.md) for requirements clarification
- Review [plan.md](plan.md) for architecture decisions
- Consult [data-model.md](data-model.md) for entity details
- Open an issue on the repository

Happy coding! 🎲
