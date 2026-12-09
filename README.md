# Vehicle Auction System

A vehicle-auction application with a React frontend and a Node.js/Express backend.

## Preview

### Browse vehicles

![Vehicle auction home page](docs/images/vehicle-auction-home.png)

### Vehicle details and bidding

![Vehicle details and bidding page](docs/images/vehicle-details.png)

### List a vehicle for auction

![Sell your vehicle page](docs/images/sell-vehicle.png)

## Requirements

- Node.js and npm
- Git

## Run locally

Clone the repository and enter its folder:

```powershell
git clone https://github.com/Gautamks249/Vehicle-Auction-System.git
cd Vehicle-Auction-System
```

Open two terminals in the repository folder.

### Terminal 1: start the backend

```powershell
cd .\backend
npm install
npm start
```

The backend runs at `http://localhost:5000`.

### Terminal 2: start the frontend

```powershell
cd .\frontend
npm install
npm start
```

Open `http://localhost:3000` in your browser. Keep both terminals running while using the app.

There is no root-level `npm start`; install dependencies separately in `backend` and `frontend`.

## Email configuration

The backend can start without SMTP settings. To send OTP emails to real inboxes, create `backend/.env` and set:

```env
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=
```

Without these settings, the backend uses an Ethereal test-mail account; test messages are not delivered to real inboxes.

## Local data

The backend creates `backend/data` and stores application data there as JSON files. These files are local runtime data and are not included in the repository. A fresh copy seeds demo users and vehicles when the backend starts.

## Troubleshooting

- If the frontend cannot reach the API, make sure the backend is running on port `5000`.
- If port `3000` or `5000` is already in use, stop the other process or free that port before starting the app.
- If a start command reports a missing package, run `npm install` again in that app's folder.
