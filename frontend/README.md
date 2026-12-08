# Vehicle Auction System - Frontend

A modern React-based frontend for the Vehicle Auction System with real-time bidding and vehicle management.

## Features

- User authentication and profile management
- Browse and filter vehicles
- Real-time bidding system
- Vehicle listing and auction management
- Purchase history tracking
- Responsive mobile-friendly design

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```
REACT_APP_API_URL=http://localhost:5000
```

3. Start development server:
```bash
npm start
```

## Available Scripts

### `npm start`
Runs the app in development mode. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### `npm build`
Builds the app for production to the `build` folder.

### `npm test`
Launches the test runner in interactive watch mode.

## Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Navbar.js
│   │   └── Navbar.css
│   ├── pages/
│   │   ├── HomePage.js
│   │   ├── LoginPage.js
│   │   ├── RegisterPage.js
│   │   ├── VehicleDetailsPage.js
│   │   ├── ListVehiclePage.js
│   │   ├── MyAccountPage.js
│   │   ├── MyPurchasesPage.js
│   │   └── (corresponding CSS files)
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
└── package.json
```

## Dependencies

- **react**: 18.2.0 - UI library
- **react-dom**: 18.2.0 - React DOM rendering
- **react-router-dom**: 6.8.0 - Client-side routing
- **axios**: 1.3.2 - HTTP client
- **react-icons**: 4.7.1 - Icon library
- **date-fns**: 2.29.3 - Date utilities
- **lucide-react**: 0.263.1 - Modern icons

## Key Pages

### Home Page
- Browse all active vehicle auctions
- Filter by fuel type and category
- View vehicle cards with current bids

### Login/Register
- User authentication
- Create new account
- Demo credentials available

### Vehicle Details
- Full vehicle information and specifications
- Seller details and contact info
- Bidding interface
- Bid history
- Direct purchase option

### List Vehicle
- Sell your vehicle on the platform
- Detailed form with all vehicle specifications
- Set starting bid and auction duration

### My Purchases
- View all purchased and sold vehicles
- Transaction history with details
- Summary statistics

## Environment Variables

- `REACT_APP_API_URL` - Backend API URL (default: http://localhost:5000)

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Notes

- Ensure backend server is running on port 5000
- Token is stored in localStorage after login
- API calls include JWT token in Authorization header

## Troubleshooting

If the app doesn't connect to the backend:
1. Verify backend is running on port 5000
2. Check REACT_APP_API_URL in .env
3. Clear browser cache and localStorage
4. Check browser console for CORS errors
