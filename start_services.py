#!/usr/bin/env python3
"""
Start all microservices for the unified dashboard.
This script helps you run all FastAPI applications on their designated ports.
"""

import subprocess
import sys
import time
import os
from pathlib import Path

# Service configurations
SERVICES = {
    "week2": {
        "name": "Driver Analytics",
        "path": "src/services/Driver Analytics",
        "command": ["uv", "run", "uvicorn", "app.main:app", "--reload", "--port", "8002"],
        "description": "AI Driver Behavior Analytics MVP"
    },
    "week3": {
        "name": "Flood Route Optimizer", 
        "path": "src/services/Flood Route Optimizer",
        "command": ["uv", "run", "uvicorn", "app:app", "--reload", "--port", "8003"],
        "description": "Bataan Smart Route Optimizer"
    },
    "week4": {
        "name": "Warehouse Dashboard",
        "path": "src/services/Warehouse Dashboard", 
        "command": ["uv", "run", "uvicorn", "app.main:app", "--reload", "--port", "8004"],
        "description": "Smart Warehouse Dashboard"
    }
}

def check_port_available(port):
    """Check if a port is available."""
    import socket
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        return s.connect_ex(('localhost', port)) != 0

def start_service(service_key, service_config):
    """Start a single service."""
    print(f"\n🚀 Starting {service_config['name']}...")
    print(f"   Path: {service_config['path']}")
    print(f"   Port: {service_config['command'][-1]}")
    print(f"   Description: {service_config['description']}")
    
    # Check if port is available
    port = int(service_config['command'][-1])
    if not check_port_available(port):
        print(f"   ⚠️  Warning: Port {port} is already in use!")
        print(f"   Make sure no other service is running on this port.")
    
    # Change to service directory
    original_cwd = os.getcwd()
    os.chdir(service_config['path'])
    
    try:
        # Start the service
        process = subprocess.Popen(
            service_config['command'],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )
        
        # Wait a moment to see if it starts successfully
        time.sleep(2)
        
        if process.poll() is None:
            print(f"   ✅ {service_config['name']} started successfully!")
            print(f"   🌐 Access at: http://localhost:{port}")
            return process
        else:
            stdout, stderr = process.communicate()
            print(f"   ❌ Failed to start {service_config['name']}")
            print(f"   Error: {stderr}")
            return None
            
    except Exception as e:
        print(f"   ❌ Error starting {service_config['name']}: {e}")
        return None
    finally:
        # Return to original working directory
        os.chdir(original_cwd)

def main():
    """Main function to start all services."""
    print("🎯 Unified Dashboard - Service Manager")
    print("=" * 50)
    
    # Check if we're in the right directory
    if not Path("src/services/Driver Analytics").exists() or not Path("src/services/Flood Route Optimizer").exists() or not Path("src/services/Warehouse Dashboard").exists():
        print("❌ Error: Please run this script from the project root.")
        print("   Required directories:")
        print("   - src/services/Driver Analytics")
        print("   - src/services/Flood Route Optimizer")
        print("   - src/services/Warehouse Dashboard")
        sys.exit(1)
    
    print("\n📋 Starting all services automatically...")
    print("   • Driver Analytics (Port 8002)")
    print("   • Flood Route Optimizer (Port 8003)")
    print("   • Warehouse Dashboard (Port 8004)")
    
    print("\n⚠️  Note: Week 1 (OSRM Routing) is not a FastAPI service.")
    print("   It uses external OSRM routing APIs and doesn't need to be started.")
    
    # Start all services automatically
    processes = {}
    for key, config in SERVICES.items():
        process = start_service(key, config)
        if process:
            processes[key] = process
    
    if processes:
        print(f"\n✅ Started {len(processes)} services successfully!")
        print("\n🌐 Access your dashboard at: http://localhost:8000")
        print("\n📱 Services running:")
        for key, process in processes.items():
            port = SERVICES[key]['command'][-1]
            print(f"   • {SERVICES[key]['name']}: http://localhost:{port}")
        
        print("\n⏹️  Press Ctrl+C to stop all services...")
        try:
            # Keep the script running
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            print("\n🛑 Stopping all services...")
            for process in processes.values():
                if process:
                    process.terminate()
            print("✅ All services stopped.")
    else:
        print("❌ No services were started successfully.")
        sys.exit(1)

if __name__ == "__main__":
    main()
