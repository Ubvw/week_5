# 🚀 Smart Systems Dashboard

A unified dashboard that combines four intelligent systems into one cohesive interface with microservices architecture.

## 📋 Overview

This project integrates four distinct modules, each offering unique functionality while maintaining their autonomy as microservices:

- **🚗 OSRM Routing** - Advanced routing with North Korea road network
- **📊 Driver Analytics** - Real-time driver behavior monitoring  
- **🌊 Flood Route Optimizer** - Smart routing with flood risk assessment
- **📦 Warehouse Dashboard** - RFID inventory tracking & analytics

## 🏗️ Architecture

### Microservices Structure
- **Week 1 (OSRM Routing)**: `localhost:8001` - OSRM routing service
- **Week 2 (Driver Analytics)**: `localhost:8002` - Driver analytics service  
- **Week 3 (Flood Route Optimizer)**: `localhost:8003` - Route optimizer service
- **Week 4 (Warehouse Dashboard)**: `localhost:8004` - Warehouse dashboard service

### Frontend Structure
- **Main Navigation**: `index.html` - Landing page with module overview
- **Module Pages**: 
  - `week1.html` - OSRM routing interface
  - `week2.html` - Driver analytics dashboard
  - `week3.html` - Route optimizer interface
  - `week4.html` - Warehouse dashboard

### Shared Components
- **Navigation Sidebar**: Consistent across all pages with service health indicators
- **Shared Styling**: Unified theme with modern, clean design
- **Error Handling**: Consistent service unavailable messages

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- PostgreSQL (for Week 2 and Week 4)
- OSRM server (for Week 1)
- OpenRouteService API key (for Week 3)

### Installation

1. **Clone the repository**:
```bash
git clone <repository-url>
cd week_5
```

2. **Install dependencies**:
```bash
uv sync
```

3. **Start individual microservices**:

**Option A: Using the provided startup scripts (Recommended)**

**Linux/Mac:**
```bash
python start_services.py
```

**Option B: Manual startup**

#### Week 1 - OSRM Routing
```bash
# Start OSRM server (if not already running)
docker run -t -i -p 5000:5000 -v "${PWD}:/data" osrm/osrm-backend osrm-routed /data/north-korea-latest.osrm

# Start Week 1 service
uv run uvicorn week_1.main:app --reload --port 8001
```

#### Week 2 - Driver Analytics
```bash
cd week_2
uv run uvicorn app.api.main:app --reload --port 8002
```

#### Week 3 - Flood Route Optimizer
```bash
cd week_3
# Set up environment variables
echo "ORS_API_KEY=your_openrouteservice_api_key_here" > .env
uv run uvicorn app:app --reload --port 8003
```

#### Week 4 - Warehouse Dashboard
```bash
cd week_4
uv run uvicorn app.main:app --reload --port 8004
```

4. **Open the unified dashboard**:
```bash
# Open index.html in your browser
# Or serve it with a simple HTTP server
python -m http.server 8000
```

Then visit: `http://localhost:8000`

## 🎯 Features

### Unified Navigation
- **Sidebar Navigation**: Clean, modern sidebar with descriptive module names and icons
- **Service Health Monitoring**: Real-time status indicators for each microservice
- **Mobile Responsive**: Collapsible sidebar for mobile devices
- **Active Page Highlighting**: Current page is highlighted in navigation


### Modern UI/UX
- **Clean Design**: Glassmorphism effects with backdrop blur
- **Consistent Theming**: Unified color scheme and typography
- **Smooth Animations**: Hover effects and transitions
- **Responsive Layout**: Works on desktop, tablet, and mobile



## 🔧 Configuration

### Service Ports
The frontend is configured to connect to services on specific ports:
- Week 1: `localhost:8001`
- Week 2: `localhost:8002`
- Week 3: `localhost:8003`
- Week 4: `localhost:8004`

### Environment Variables
Each module may require specific environment variables:

#### Week 3 (Flood Route Optimizer)
```bash
ORS_API_KEY=your_openrouteservice_api_key_here
```

#### Week 2 & Week 4 (Database Services)
```bash
DATABASE_URL=postgresql://username:password@localhost:5432/database_name
```

## 🎨 Design System

### Color Palette
- **Primary**: `#667eea` to `#764ba2` (Gradient)
- **Success**: `#28a745`
- **Warning**: `#ffc107`
- **Danger**: `#dc3545`
- **Text**: `#2d3748` (Primary), `#718096` (Secondary)

### Typography
- **Font Family**: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif
- **Font Weights**: 400 (Normal), 500 (Medium), 600 (Semi-bold), 700 (Bold)

### Components
- **Cards**: Glassmorphism with backdrop blur
- **Buttons**: Gradient backgrounds with hover effects
- **Tables**: Clean borders with subtle backgrounds
- **Charts**: Responsive with consistent styling

### Common Issues

#### Week 1 - OSRM Not Responding
- Ensure OSRM server is running with North Korea data
- Check if port 5000 is available and not blocked

#### Week 2 - Database Connection Issues
- Verify PostgreSQL is running
- Check database credentials in environment variables
- Ensure database tables are initialized

#### Week 3 - API Key Issues
- Verify OpenRouteService API key is valid
- Check API rate limits and quotas

#### Week 4 - Warehouse Data Not Loading
- Ensure mock data is generated
- Check database connection and table structure

## 🚀 Deployment

### Development
For local development, run each service individually:
```bash
# Terminal 1 - Week 1
uv run uvicorn week_1.main:app --reload --port 8001

# Terminal 2 - Week 2  
uv run uvicorn week_2.app.main:app --reload --port 8002

# Terminal 3 - Week 3
uv run uvicorn week_3.app:app --reload --port 8003

# Terminal 4 - Week 4
uv run uvicorn week_4.app.main:app --reload --port 8004
```

### Production
For production deployment:

1. **Use a reverse proxy** (nginx/Apache) to route requests to appropriate services
2. **Set up proper CORS** configuration for cross-origin requests
3. **Use environment variables** for configuration
4. **Implement proper logging** and monitoring
5. **Set up health checks** for each service

## 🙏 Acknowledgments

- **OSRM** for routing engine
- **OpenRouteService** for route optimization
- **Chart.js** for data visualization
- **Leaflet** for interactive maps
- **Font Awesome** for icons

