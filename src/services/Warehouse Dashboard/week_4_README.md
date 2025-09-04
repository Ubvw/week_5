# 📦 Smart Warehouse Dashboard

A simple inventory tracking system built with **FastAPI**,
**PostgreSQL**, and a lightweight **vanilla JS + Chart.js** frontend.\
This project simulates a warehouse with RFID scans, provides analytics
APIs, and visualizes results in a dashboard.

------------------------------------------------------------------------

## 🚀 Features

-   **RFID Scan Simulation**: Mock data generator with `IN` and `OUT`
    movements.\
-   **Analytics API** (FastAPI):
    -   📊 Total items on hand\
    -   ⚠️ SKUs below reorder point\
    -   ⏱️ Top movers (last 24h)\
    -   🔄 Stock movement (IN vs OUT over time)\
-   **Dashboard (Chart.js + HTML)**:
    -   KPI cards with live metrics\
    -   Dual-line chart for inventory flow\
    -   Low-stock alerts table\
    -   Fast-moving SKUs table

------------------------------------------------------------------------

## 🛠️ Tech Stack

-   **Backend**: FastAPI (Python)\
-   **Database**: PostgreSQL\
-   **Frontend**: Vanilla HTML/CSS + Chart.js\
-   **Data**: Synthetic data generator (Python script)

------------------------------------------------------------------------

## 📂 Project Structure

    .
    ├── backend/
    │   ├── main.py              # FastAPI app
    │   ├── db.py                # PostgreSQL connection
    │   └── mock_data.py         # Synthetic data generator
    ├── frontend/
    │   └── dashboard.html       # Chart.js dashboard
    └── README.md

------------------------------------------------------------------------

## ⚡ Getting Started

### 1. Install UV

https://docs.astral.sh/uv/

### 2. Setup Database

``` bash
psql -U <username> -d <dbname> -f schema.sql
```

### 3. Generate Mock Data

``` bash
python backend/mock_data.py
```

### 4. Run Backend API

``` bash
uv run uvicorn backend.main:app --reload
```

Swagger Docs available at 👉 <http://127.0.0.1:8000/docs>

### 5. Run Frontend Dashboard

Open `frontend/dashboard.html` in your browser\
(or use VSCode Live Server extension).

------------------------------------------------------------------------