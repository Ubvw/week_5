@echo off
echo 🎯 Unified Dashboard - Service Manager
echo ================================================

echo.
echo 📋 Available Services:
echo    • Driver Analytics (Port 8002)
echo    • Flood Route Optimizer (Port 8003) 
echo    • Warehouse Dashboard (Port 8004)
echo.
echo ⚠️  Note: Week 1 (OSRM Routing) is not a FastAPI service.
echo    It uses external OSRM routing APIs and doesn't need to be started.
echo.

echo 🤔 Which services would you like to start?
echo    1. Start all services
echo    2. Start individual services
echo    3. Exit
echo.

set /p choice="Enter your choice (1-3): "

if "%choice%"=="1" goto start_all
if "%choice%"=="2" goto start_individual
if "%choice%"=="3" goto exit
echo ❌ Invalid choice. Please enter 1, 2, or 3.
pause
goto exit

:start_all
echo.
echo 🚀 Starting all services...
echo.

echo Starting Driver Analytics (Port 8002)...
start "Driver Analytics" cmd /k "cd "src\services\Driver Analytics" && uv run uvicorn app.main:app --reload --port 8002"

echo Starting Flood Route Optimizer (Port 8003)...
start "Flood Route Optimizer" cmd /k "cd src\services\week_3 && uv run uvicorn app:app --reload --port 8003"

echo Starting Warehouse Dashboard (Port 8004)...
start "Warehouse Dashboard" cmd /k "cd src\services\week_4 && uv run uvicorn app.main:app --reload --port 8004"

echo.
echo ✅ All services started successfully!
echo.
echo 🌐 Access your dashboard at: http://localhost:8000
echo.
echo 📱 Services running:
echo    • Driver Analytics: http://localhost:8002
echo    • Flood Route Optimizer: http://localhost:8003
echo    • Warehouse Dashboard: http://localhost:8004
echo.
echo ⏹️  Close the command windows to stop the services.
pause
goto exit

:start_individual
echo.
echo Select services to start:
echo    1. Driver Analytics (Port 8002)
echo    2. Flood Route Optimizer (Port 8003)
echo    3. Warehouse Dashboard (Port 8004)
echo.

set /p selections="Enter service numbers (comma-separated, e.g., 1,2,3): "

echo.
echo 🚀 Starting selected services...
echo.

for %%i in (%selections%) do (
    if "%%i"=="1" (
        echo Starting Driver Analytics (Port 8002)...
        start "Driver Analytics" cmd /k "cd "src\services\Driver Analytics" && uv run uvicorn app.main:app --reload --port 8002"
    )
    if "%%i"=="2" (
        echo Starting Flood Route Optimizer (Port 8003)...
        start "Flood Route Optimizer" cmd /k "cd src\services\week_3 && uv run uvicorn app:app --reload --port 8003"
    )
    if "%%i"=="3" (
        echo Starting Warehouse Dashboard (Port 8004)...
        start "Warehouse Dashboard" cmd /k "cd src\services\week_4 && uv run uvicorn app.main:app --reload --port 8004"
    )
)

echo.
echo ✅ Selected services started successfully!
echo.
echo 🌐 Access your dashboard at: http://localhost:8000
echo.
echo ⏹️  Close the command windows to stop the services.
pause
goto exit

:exit
echo 👋 Goodbye!
pause
