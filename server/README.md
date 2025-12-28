# FastAPI Backend

A modern FastAPI backend with Loguru logging, SQLAlchemy ORM for PostgreSQL, and a clean controller-service-database architecture.

## Features

- ✅ FastAPI with async support
- ✅ Loguru for structured logging
- ✅ SQLAlchemy ORM with PostgreSQL
- ✅ Clean architecture (Controller → Service → Database)
- ✅ Pydantic schemas for validation
- ✅ Environment-based configuration
- ✅ CORS middleware
- ✅ Health check endpoint

## Project Structure

```
SIH-3/
├── app/
│   ├── __init__.py
│   ├── main.py                 # FastAPI application entry point
│   ├── core/
│   │   ├── __init__.py
│   │   ├── config.py           # Configuration settings
│   │   ├── database.py         # Database setup and session management
│   │   └── logging.py          # Loguru logging configuration
│   ├── models/
│   │   ├── __init__.py
│   │   ├── base.py             # Base model with common fields
│   │   └── example.py          # Example model
│   ├── schemas/
│   │   ├── __init__.py
│   │   └── example.py          # Pydantic schemas for validation
│   ├── services/
│   │   ├── __init__.py
│   │   └── example_service.py  # Business logic layer
│   └── controllers/
│       ├── __init__.py
│       └── example_controller.py  # API endpoints (routes)
├── requirements.txt
├── .env.example
└── README.md
```

## Setup

1. **Clone the repository** (if applicable)

2. **Create a virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and update the database URL and other settings.

5. **Set up PostgreSQL database**
   - Create a PostgreSQL database
   - Update `DATABASE_URL` in `.env` file:
     ```
     DATABASE_URL=postgresql://username:password@localhost:5432/dbname
     ```

6. **Run the application**
   ```bash
   uvicorn app.main:app --reload
   ```

   The API will be available at:
   - API: http://localhost:8000
   - Docs: http://localhost:8000/docs
   - ReDoc: http://localhost:8000/redoc

## Architecture

### Controller Layer (`app/controllers/`)
- Handles HTTP requests and responses
- Validates input using Pydantic schemas
- Calls service layer methods
- Returns appropriate HTTP status codes

### Service Layer (`app/services/`)
- Contains business logic
- Interacts with database models
- Handles data transformations
- Manages transactions

### Database Layer (`app/models/` & `app/core/database.py`)
- SQLAlchemy models representing database tables
- Database session management
- Connection pooling

## API Endpoints

### Example Endpoints
- `GET /api/v1/examples/` - Get all examples (with pagination)
- `GET /api/v1/examples/{id}` - Get example by ID
- `POST /api/v1/examples/` - Create a new example
- `PUT /api/v1/examples/{id}` - Update an example
- `DELETE /api/v1/examples/{id}` - Delete an example

### Utility Endpoints
- `GET /` - Root endpoint
- `GET /health` - Health check

## Logging

Logs are configured using Loguru and will:
- Output to console with colors
- Save to file (if `LOG_FILE` is set in `.env`)
- Rotate logs automatically (10 MB, 7 days retention)
- Include timestamps, log levels, and source locations

## Development

### Adding a New Feature

1. **Create a Model** (`app/models/`)
   ```python
   from app.models.base import BaseModel
   from sqlalchemy import Column, String
   
   class MyModel(BaseModel):
       name = Column(String(255), nullable=False)
   ```

2. **Create Schemas** (`app/schemas/`)
   ```python
   from pydantic import BaseModel
   
   class MyModelCreate(BaseModel):
       name: str
   ```

3. **Create Service** (`app/services/`)
   ```python
   class MyModelService:
       @staticmethod
       def create(db: Session, data: MyModelCreate):
           # Business logic here
           pass
   ```

4. **Create Controller** (`app/controllers/`)
   ```python
   router = APIRouter(prefix="/mymodels", tags=["mymodels"])
   
   @router.post("/")
   def create_mymodel(data: MyModelCreate, db: Session = Depends(get_db)):
       return MyModelService.create(db, data)
   ```

5. **Register Router** (`app/main.py`)
   ```python
   from app.controllers import mymodel_controller
   app.include_router(mymodel_controller.router, prefix=settings.API_V1_PREFIX)
   ```

## Database Migrations (Optional)

For production, consider using Alembic for database migrations:

```bash
# Initialize Alembic
alembic init alembic

# Create a migration
alembic revision --autogenerate -m "Initial migration"

# Apply migrations
alembic upgrade head
```

## License

MIT




