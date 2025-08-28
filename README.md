# 🌱 Garden Guru - Smart Garden Planning App

A modern, full-stack garden planner that helps you track plants, manage garden spaces, and never miss a harvest! Built with cutting-edge technologies that are highly sought after in the industry.

## ✨ Features

- **Garden Management**: Create and manage multiple garden spaces with custom dimensions
- **Plant Database**: Maintain a database of plant varieties with maturity times and harvest frequencies
- **Planting Tracker**: Add plants to gardens with planting dates and notes
- **Harvest Timeline**: Visual timeline showing when plants will be ready for harvest
- **Continuous Harvest**: Support for plants that produce multiple harvests (tomatoes, cucumbers, etc.)
- **Modern UI**: Beautiful, responsive interface built with modern design principles

## 🚀 Tech Stack

### Backend (Python)
- **FastAPI** - Modern, fast async web framework with automatic OpenAPI docs
- **SQLAlchemy 2.0** - Async ORM with type hints
- **PostgreSQL** - Robust relational database
- **Pydantic v2** - Data validation and serialization
- **Alembic** - Database migrations
- **Uvicorn** - ASGI server

### Frontend
- **Next.js 14** - React framework with App Router and SSR
- **TypeScript** - Type safety and modern JavaScript features
- **Tailwind CSS** - Utility-first CSS framework
- **TanStack Query** - Powerful data synchronization for React
- **Recharts** - Composable charting library
- **Lucide React** - Beautiful icon library

### Infrastructure
- **Docker** - Containerization for easy deployment
- **PostgreSQL** - Production-ready database
- **Docker Compose** - Multi-container orchestration

## 🏃‍♂️ Quick Start

### Option 1: Docker Compose (Recommended)

1. **Clone and navigate to the project:**
   ```bash
   cd Garden-Guru
   ```

2. **Start all services:**
   ```bash
   docker-compose up --build
   ```

3. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

### Option 2: Development Mode

#### Backend Setup
```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Start PostgreSQL (using Docker or local installation)
docker run -d --name postgres -e POSTGRES_DB=garden_guru -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=password -p 5432:5432 postgres:15

# Run the development server
python run.py
```

#### Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

## 🌿 Usage Guide

### 1. Create Your First Garden
- Click "New Garden" on the home page
- Enter garden name, dimensions, and measurement unit
- Your garden is now ready for planting!

### 2. Add Plant Varieties
- Go to the "Plants" page
- Click "New Plant" to add plant varieties to your database
- Specify days to maturity and harvest frequency for continuous producers

### 3. Plant in Your Garden
- Visit your garden page
- Click "Add Plant" to place plants in your garden
- Select the plant variety and planting date

### 4. Track Harvest Timeline
- Visit the "Timeline" page to see upcoming harvests
- View harvest schedules across all your gardens
- Plan your gardening activities accordingly

## 🔧 API Documentation

The FastAPI backend automatically generates interactive API documentation:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### Key Endpoints
- `GET /gardens/` - List all gardens
- `POST /gardens/` - Create a new garden
- `GET /gardens/{id}` - Get garden details with plant instances and harvest dates
- `GET /plants/` - List all plant varieties
- `POST /plants/` - Add a new plant variety
- `POST /plant-instances/` - Plant something in a garden

## 🚀 Deployment

### Production Deployment Options

1. **Vercel (Frontend) + Railway/Render (Backend)**
   - Deploy frontend to Vercel with automatic builds
   - Deploy backend to Railway or Render with PostgreSQL addon

2. **Docker-based Deployment**
   - Use the provided Docker configuration
   - Deploy to any cloud provider supporting containers

3. **Traditional VPS**
   - Use nginx as reverse proxy
   - Run services with systemd
   - PostgreSQL as database

### Environment Variables

**Backend:**
- `DATABASE_URL`: PostgreSQL connection string

**Frontend:**
- `NEXT_PUBLIC_API_URL`: Backend API URL

## 🤖 AI Integration Ready

The architecture is designed for easy AI integration:

- **FastAPI Backend**: Perfect for integrating Python ML/AI libraries
- **Modular Design**: Easy to add AI microservices
- **Rich Data Model**: Plant and garden data ready for AI recommendations
- **REST API**: Easy integration with AI services

**Potential AI Features:**
- Plant recommendation based on location and season
- Optimal garden layout suggestions
- Pest and disease identification
- Harvest prediction optimization
- Companion planting recommendations

## 🛠️ Development

### Project Structure
```
Garden-Guru/
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── models.py       # Database models
│   │   ├── schemas.py      # Pydantic schemas
│   │   ├── routers/        # API endpoints
│   │   └── main.py         # FastAPI app
│   ├── requirements.txt    # Python dependencies
│   └── Dockerfile          # Backend container
├── frontend/               # Next.js frontend
│   ├── src/
│   │   ├── app/           # Next.js app router pages
│   │   ├── components/    # React components
│   │   ├── hooks/         # Custom React hooks
│   │   └── lib/           # Utilities and API client
│   ├── package.json       # Node dependencies
│   └── Dockerfile         # Frontend container
└── docker-compose.yml     # Full stack orchestration
```

### Key Features Implemented
- ✅ Garden space management with dimensions
- ✅ Plant database with maturity tracking
- ✅ Planting instances with dates
- ✅ Harvest date calculations
- ✅ Continuous harvest support
- ✅ Timeline visualization
- ✅ Modern responsive UI
- ✅ Docker deployment
- ✅ Type-safe API with automatic docs

### Future Enhancements
- Advanced garden layout visualization
- Mobile app with React Native
- Weather integration
- Notification system for harvest reminders
- Social features for sharing gardens
- Advanced analytics and reporting

## 🤝 Contributing

This is a personal project, but contributions are welcome! The codebase uses modern best practices and is well-structured for collaboration.

## 📄 License

MIT License - feel free to use this project as a foundation for your own garden planning applications!

---

**Built with ❤️ and modern technologies for the gardening community** 🌱