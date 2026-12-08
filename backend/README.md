# Vehicle Auction System - Backend

## Installation

```bash
npm install
```

## Running the Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

### Vehicles
- `GET /api/vehicles` - Get all active vehicles
- `GET /api/vehicles/:id` - Get vehicle details with bid history
- `POST /api/vehicles` - List a new vehicle (requires auth)

### Bids
- `POST /api/bids` - Place a bid (requires auth)
- `GET /api/bids/:vehicleId` - Get bids for a vehicle

### Purchases
- `POST /api/purchases` - Buy a vehicle (requires auth)
- `GET /api/purchases` - Get user's purchases and sales (requires auth)

### Users
- `GET /api/users/:id` - Get user public profile
- `PUT /api/users/profile` - Update user profile (requires auth)

## Demo Credentials

The system comes with pre-populated demo data. You can login with:

Email: `john@example.com` | Password: `password123`
Email: `jane@example.com` | Password: `password123`
Email: `mike@example.com` | Password: `password123`
