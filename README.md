# SGN Project - Run in VS Code (Without Cursor)

This guide explains how to run the full SGN project manually in VS Code.

## Project Structure

- Frontend (React + Vite): `frontend/SGN-UI`
- Backend (ASP.NET Core): `backend/SGN`
- ML Service (FastAPI): `ml-service`

## Prerequisites

- Node.js and npm
- .NET SDK
- Python 3.x with `venv`
- SQL Server (for backend database connection)

## 1) Run Backend (.NET)

Open a terminal in VS Code:

```powershell
cd backend/SGN
dotnet restore
dotnet build
dotnet run
```

Expected backend URL:

- `http://localhost:5285`

Notes:

- The backend project folder is `backend/SGN` (not `backend/SGN-Backend`).
- HTTPS may also be available on `https://localhost:7186`.

## 2) Run Frontend (React + Vite)

Open another terminal:

```powershell
cd frontend/SGN-UI
npm install
npm run dev
```

Expected frontend URL:

- `http://localhost:5173`

## 3) Run ML Service (FastAPI)

Open a third terminal:

```powershell
cd ml-service
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```

Expected ML URL:

- `http://localhost:8000`

Important:

- The FastAPI entry file is `app.py`, so use `uvicorn app:app` (not `main:app`).

## 4) Environment Configuration Check

### Frontend

Create or verify `frontend/SGN-UI/.env`:

```env
VITE_API_URL=http://localhost:5285
```

### Backend

Verify `backend/SGN/appsettings.json` contains:

```json
"MlService": {
  "BaseUrl": "http://127.0.0.1:8000"
}
```

`127.0.0.1:8000` is equivalent to `localhost:8000`.

## 5) Correct Startup Order

Start services in this order:

1. ML service
2. Backend
3. Frontend

Use 3 separate VS Code terminals so all services stay running.

## 6) Common Errors and Fixes

### Port already in use

Check which process is using a port:

```powershell
netstat -ano | findstr :8000
netstat -ano | findstr :5285
netstat -ano | findstr :5173
```

Kill a process by PID:

```powershell
taskkill /PID <PID> /F
```

### CORS issues

- Confirm frontend calls `http://localhost:5285` (via `VITE_API_URL`).
- Confirm backend is running.
- Restart frontend after changing `.env`.

### Backend not connecting to ML

- Confirm ML service is running at `http://localhost:8000`.
- Confirm backend `MlService:BaseUrl` is `http://127.0.0.1:8000`.
- Start ML service before backend.

### npm install errors

Check versions:

```powershell
node -v
npm -v
```

Clean reinstall:

```powershell
cd frontend/SGN-UI
rmdir /s /q node_modules
del package-lock.json
npm install
```

## Expected Result

When all three services are running, the project should work in VS Code exactly like Cursor, including:

- Authentication
- Cart
- Disease detection
- Admin and nursery panels
