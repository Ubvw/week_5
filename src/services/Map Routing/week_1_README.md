# Routing using OSRM

A modern, interactive web application that demonstrates OSRM (Open Source Routing Machine) routing capabilities with a focus on North Korea road network data.

## 🚀 Features

### Core Functionality
- **Interactive Map Interface**: Click to add waypoints that automatically snap to nearest road nodes
- **Multiple Routing Services**: 
  - **Route**: Point-to-point routing (2 waypoints only)
  - **Trip**: TSP (Traveling Salesman Problem) optimization for multiple waypoints
- **Smart Location Handling**: Automatic snapping to nearest road nodes with out-of-bounds detection
- **Real-time Route Visualization**: Color-coded routes displayed on the map
- **Route Statistics**: Distance, duration, and service type information



### Technical Features
- **North Korea Dataset**: Optimized for North Korea OSM road network data
- **Driving Mode Only**: Configured for vehicle routing
- **Nearest Node Snapping**: Ensures all waypoints are on valid road segments
- **Test Data**: Pre-loaded test waypoints for quick demonstration

## 🛠️ Setup Instructions

### Prerequisites
- OSRM server running locally on port 5000
- North Korea OSM dataset loaded in OSRM
- Modern web browser with JavaScript enabled

### Installation
1. **Clone or download** the project files
2. **Start your OSRM server** with North Korea data:
   ```bash
   # Refer to OSRM github to find the proper setup using docker: https://github.com/Project-OSRM/osrm-backend
   # example setup
   docker run -t -i -p 5000:5000 -v "${PWD}:/data" osrm/osrm-backend osrm-routed /data/north-korea-latest.osrm
   ```
3. **Open** `index.html` in your web browser
4. **Verify connection** by clicking "Add Test Points" and "Calculate Route"

### File Structure
```
osrm_demo/
├── index.html         # Main application file
├── main.js            # JavaScript logic and API integration
└── README.md          # This file
```

## 📖 Usage Guide

### Getting Started
1. **Open the application** in your web browser
2. **Select routing service**:
   - **Route**: For simple A-to-B routing (2 waypoints max)
   - **Trip**: For multi-point optimization (TSP)
3. **Add waypoints** by clicking on the map
4. **Calculate route** using the "Calculate Route" button

### Adding Waypoints
- **Click anywhere** on the map to add a waypoint
- **Points automatically snap** to the nearest road node
- **Drag markers** to move them (they'll snap to roads)
- **Click markers** to remove them
- **Use "Add Test Points"** for quick demonstration

### Route Types

#### Route (Point-to-Point)
- **Purpose**: Simple A-to-B routing
- **Limitation**: Maximum 2 waypoints
- **Display**: Blue route line with distance/duration stats

#### Trip (TSP Optimization)
- **Purpose**: Multi-point route optimization
- **Limitation**: No waypoint limit
- **Display**: Green route line with optimized sequence
- **Features**: Shows visit order for optimal efficiency

### Understanding the Interface

#### Sidebar Sections
- **Routing Service**: Choose between Route and Trip
- **Action Buttons**: Calculate, add test points, clear all
- **About This Demo**: Usage instructions and limitations
- **Route Details**: Statistics and sequence (when available)


### Data Requirements
- **OSRM Server**: Must be running on localhost:5000
- **Dataset**: North Korea OSM road network data
- **Profiles**: Driving profile only (configured for vehicle routing)
