# No More Tumor API

A FastAPI-based web service that uses machine learning to detect brain tumors in MRI images.

## Features

- 🔬 **AI-Powered Detection**: Uses pre-trained transformer models for brain tumor classification
- 📸 **Image Upload**: Support for various image formats (JPEG, PNG, etc.)
- 📊 **Confidence Scoring**: Returns prediction confidence levels
- 💾 **History Tracking**: Stores all predictions in PostgreSQL database
- 👥 **User Management**: User registration and authentication system

## Tech Stack

- **Backend**: FastAPI (Python)
- **Database**: PostgreSQL
- **ML Framework**: PyTorch + Hugging Face Transformers
- **Image Processing**: Pillow (PIL)

## Installation

### Prerequisites

- Python 3.8+
- PostgreSQL

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd no-more-tumor
   ```

2. **Create and activate virtual environment**
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install --upgrade pip
   pip install -r requirements.txt
   ```

4. **Setup PostgreSQL**
   - Install PostgreSQL locally
   - Create a database for the project
   - Update database connection settings in `app/core/db.py`

5. **Initialize database schema**
   ```bash
   # Run the SQL schema to create tables
   psql -d your_database -f app/schema.sql
   ```

6. **Start the server**
   ```bash
   uvicorn app.main:app --reload
   ```

The API will be available at `http://localhost:8000`

### Interactive Documentation

Visit `http://localhost:8000/docs` for interactive API documentation (Swagger UI).


## Project Structure
```


## Development

### Running in Development Mode

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Environment Variables

You may want to set up environment variables for:
- Database connection URL
- Secret keys
- Model cache directory
(DATABASE_USER, DATABASE_PASSWORD, SECRET_KEY)
