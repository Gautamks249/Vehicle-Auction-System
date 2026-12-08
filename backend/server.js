const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();
const nodemailer = require('nodemailer');

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Ensure data directory exists for persistence
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Persistence helpers for users and otps
const usersFile = path.join(dataDir, 'users.json');
const otpsFile = path.join(dataDir, 'otps.json');
const vehiclesFile = path.join(dataDir, 'vehicles.json');
const bidsFile = path.join(dataDir, 'bids.json');
const purchasesFile = path.join(dataDir, 'purchases.json');

function saveUsers() {
  try {
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
  } catch (err) {
    console.error('Failed to save users:', err);
  }
}

function loadUsers() {
  try {
    if (fs.existsSync(usersFile)) {
      const raw = fs.readFileSync(usersFile, 'utf8');
      const parsed = JSON.parse(raw);
      users.length = 0;
      users.push(...parsed);
    }
  } catch (err) {
    console.error('Failed to load users:', err);
  }
}

function saveVehicles() {
  try {
    fs.writeFileSync(vehiclesFile, JSON.stringify(vehicles, null, 2));
  } catch (err) {
    console.error('Failed to save vehicles:', err);
  }
}

function loadVehicles() {
  try {
    if (fs.existsSync(vehiclesFile)) {
      const raw = fs.readFileSync(vehiclesFile, 'utf8');
      const parsed = JSON.parse(raw);
      vehicles.length = 0;
      vehicles.push(...parsed);
    }
  } catch (err) {
    console.error('Failed to load vehicles:', err);
  }
}

function saveBids() {
  try {
    fs.writeFileSync(bidsFile, JSON.stringify(bids, null, 2));
  } catch (err) {
    console.error('Failed to save bids:', err);
  }
}

function loadBids() {
  try {
    if (fs.existsSync(bidsFile)) {
      const raw = fs.readFileSync(bidsFile, 'utf8');
      const parsed = JSON.parse(raw);
      bids.length = 0;
      bids.push(...parsed);
    }
  } catch (err) {
    console.error('Failed to load bids:', err);
  }
}

function savePurchases() {
  try {
    fs.writeFileSync(purchasesFile, JSON.stringify(purchases, null, 2));
  } catch (err) {
    console.error('Failed to save purchases:', err);
  }
}

function loadPurchases() {
  try {
    if (fs.existsSync(purchasesFile)) {
      const raw = fs.readFileSync(purchasesFile, 'utf8');
      const parsed = JSON.parse(raw);
      purchases.length = 0;
      purchases.push(...parsed);
    }
  } catch (err) {
    console.error('Failed to load purchases:', err);
  }
}

function saveOtps() {
  try {
    const obj = Object.fromEntries(otps);
    fs.writeFileSync(otpsFile, JSON.stringify(obj, null, 2));
  } catch (err) {
    console.error('Failed to save otps:', err);
  }
}

function loadOtps() {
  try {
    if (fs.existsSync(otpsFile)) {
      const raw = fs.readFileSync(otpsFile, 'utf8');
      const parsed = JSON.parse(raw);
      otps.clear();
      Object.entries(parsed).forEach(([k, v]) => otps.set(k, v));
    }
  } catch (err) {
    console.error('Failed to load otps:', err);
  }
}

function setOtp(email, record) {
  otps.set(email, record);
  saveOtps();
}

function deleteOtp(email) {
  otps.delete(email);
  saveOtps();
}

// Serve uploaded images
app.use('/uploads', express.static('uploads'));

// In-memory database
const users = [];
const vehicles = [];
const bids = [];
const purchases = [];

// OTP store: key = email, value = { code, expiresAt, lastSent, attempts }
const otps = new Map();

// Email transporter (SMTP via env or Ethereal for dev)
let transporterPromise = (async () => {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: (process.env.SMTP_SECURE === 'true'),
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }

  // Fallback to ethereal for development if no SMTP configured
  const testAccount = await nodemailer.createTestAccount();
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass
    }
  });
})();

async function sendOtpEmail(to, code) {
  try {
    const transporter = await transporterPromise;
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'no-reply@vehicle-auction.local',
      to,
      subject: 'Your verification code',
      html: `<p>Your verification code is: <strong>${code}</strong></p><p>The code expires in 10 minutes.</p>`
    });

    const preview = nodemailer.getTestMessageUrl(info);
    if (preview) console.log('OTP preview URL:', preview);
    return info;
  } catch (err) {
    console.error('Failed to send OTP email', err);
    throw err;
  }
}

// Demo data
const demoUsers = [
  {
    id: '1',
    email: 'john@example.com',
    password: '$2a$10$YDd3XVZXmV5iZ.jF1ZK6DuZ3ZK3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z', // password123
    username: 'john_doe',
    fullName: 'John Doe',
    phone: '+1-555-0101',
    address: '123 Main St, New York, NY 10001',
    city: 'New York',
    state: 'NY',
    zipCode: '10001'
      ,verified: true, approved: true
    },
  {
    id: '2',
    email: 'jane@example.com',
    password: '$2a$10$YDd3XVZXmV5iZ.jF1ZK6DuZ3ZK3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z', // password123
    username: 'jane_smith',
    fullName: 'Jane Smith',
    phone: '+1-555-0102',
    address: '456 Oak Ave, Los Angeles, CA 90001',
    city: 'Los Angeles',
    state: 'CA',
    zipCode: '90001'
    ,verified: true, approved: true
  },
  {
    id: '3',
    email: 'mike@example.com',
    password: '$2a$10$YDd3XVZXmV5iZ.jF1ZK6DuZ3ZK3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z', // password123
    username: 'mike_wilson',
    fullName: 'Mike Wilson',
    phone: '+1-555-0103',
    address: '789 Pine Rd, Chicago, IL 60601',
    city: 'Chicago',
    state: 'IL',
    zipCode: '60601'
    ,verified: true, approved: true
  }
];

const demoVehicles = [
  {
    id: '1',
    sellerId: '1',
    make: 'BMW',
    model: '3 Series',
    year: 2021,
    color: 'Black',
    mileage: 15000,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    condition: 'Excellent',
    description: 'Well-maintained BMW with complete service history and premium sound system',
    startingBid: 25000,
    currentBid: 28500,
    status: 'active',
    image: 'https://images.unsplash.com/photo-1607853554439-0069ec0f29b6?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=627',
    createdAt: new Date('2025-11-01'),
    auctionEndsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    sellerInfo: demoUsers[0]
  },
  {
    id: '2',
    sellerId: '2',
    make: 'Toyota',
    model: 'Camry',
    year: 2020,
    color: 'Silver',
    mileage: 32000,
    fuelType: 'Hybrid',
    transmission: 'Automatic',
    condition: 'Very Good',
    description: 'Reliable hybrid sedan with excellent fuel economy and safety features',
    startingBid: 18000,
    currentBid: 21000,
    status: 'active',
    image: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&h=600&fit=crop',
    createdAt: new Date('2025-11-02'),
    auctionEndsAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    sellerInfo: demoUsers[1]
  },
  {
    id: '3',
    sellerId: '3',
    make: 'Tesla',
    model: 'Model 3',
    year: 2022,
    color: 'White',
    mileage: 8000,
    fuelType: 'Electric',
    transmission: 'Automatic',
    condition: 'Like New',
    description: 'Almost new Tesla with full autopilot and extended warranty coverage',
    startingBid: 40000,
    currentBid: 45500,
    status: 'active',
    image: 'https://images.unsplash.com/photo-1617531653332-bd46c24f2068?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1215',
    createdAt: new Date('2025-11-03'),
    auctionEndsAt: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
    sellerInfo: demoUsers[2]
  },
  {
    id: '4',
    sellerId: '1',
    make: 'Mercedes-Benz',
    model: 'C-Class',
    year: 2019,
    color: 'Gray',
    mileage: 45000,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    condition: 'Good',
    description: 'Luxury sedan with premium features, leather interior, and climate control',
    startingBid: 22000,
    currentBid: 25000,
    status: 'active',
    image: 'https://plus.unsplash.com/premium_photo-1686730540277-c7e3a5571553?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=764',
    createdAt: new Date('2025-11-04'),
    auctionEndsAt: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
    sellerInfo: demoUsers[0]
  },
  {
    id: '5',
    sellerId: '2',
    make: 'Honda',
    model: 'Civic',
    year: 2018,
    color: 'Blue',
    mileage: 58000,
    fuelType: 'Gasoline',
    transmission: 'Manual',
    condition: 'Fair',
    description: 'Affordable reliable car with good fuel economy, perfect for daily commuting',
    startingBid: 12000,
    currentBid: 14500,
    status: 'active',
    image: 'https://images.unsplash.com/flagged/photo-1553505192-acca7d4509be?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1190',
    createdAt: new Date('2025-11-05'),
    auctionEndsAt: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
    sellerInfo: demoUsers[1]
  },
  {
    id: '6',
    sellerId: '3',
    make: 'Audi',
    model: 'A4',
    year: 2021,
    color: 'Red',
    mileage: 22000,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    condition: 'Excellent',
    description: 'Sporty and elegant Audi with advanced technology features and premium audio',
    startingBid: 28000,
    currentBid: 31500,
    status: 'active',
    image: 'https://images.unsplash.com/photo-1600268330186-76564be81357?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170',
    createdAt: new Date('2025-11-06'),
    auctionEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    sellerInfo: demoUsers[2]
  },
  {
    id: '7',
    sellerId: '1',
    make: 'Lexus',
    model: 'RX 350',
    year: 2020,
    color: 'Pearl White',
    mileage: 35000,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    condition: 'Very Good',
    description: 'Luxury SUV with spacious interior, advanced navigation, and premium comfort features',
    startingBid: 32000,
    currentBid: 36000,
    status: 'active',
    image: 'https://images.unsplash.com/photo-1583692717320-0c9661d49d9a?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=635',
    createdAt: new Date('2025-11-07'),
    auctionEndsAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    sellerInfo: demoUsers[0]
  },
  {
    id: '8',
    sellerId: '2',
    make: 'Ford',
    model: 'F-150',
    year: 2019,
    color: 'Blue',
    mileage: 52000,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    condition: 'Good',
    description: 'Powerful pickup truck with towing capacity, crew cab, and all-terrain capability',
    startingBid: 24000,
    currentBid: 27500,
    status: 'active',
    image: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=764',
    createdAt: new Date('2025-11-08'),
    auctionEndsAt: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000),
    sellerInfo: demoUsers[1]
  },
  {
    id: '9',
    sellerId: '3',
    make: 'Nissan',
    model: 'Altima',
    year: 2020,
    color: 'Black',
    mileage: 28000,
    fuelType: 'Gasoline',
    transmission: 'CVT Automatic',
    condition: 'Very Good',
    description: 'Modern sedan with smart connectivity, safety suite, and fuel-efficient engine',
    startingBid: 16000,
    currentBid: 19000,
    status: 'active',
    image: 'https://images.unsplash.com/photo-1556189250-72ba954cfc2b?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170',
    createdAt: new Date('2025-11-09'),
    auctionEndsAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    sellerInfo: demoUsers[2]
  },
  {
    id: '10',
    sellerId: '1',
    make: 'Chevrolet',
    model: 'Silverado 1500',
    year: 2021,
    color: 'Gray',
    mileage: 18000,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    condition: 'Excellent',
    description: 'Rugged pickup truck with 4WD, towing package, and modern truck bed features',
    startingBid: 26000,
    currentBid: 29000,
    status: 'active',
    image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170',
    createdAt: new Date('2025-11-10'),
    auctionEndsAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    sellerInfo: demoUsers[0]
  },
  {
    id: '11',
    sellerId: '2',
    make: 'Hyundai',
    model: 'Elantra',
    year: 2022,
    color: 'Silver',
    mileage: 12000,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    condition: 'Like New',
    description: 'Compact sedan with stylish design, excellent warranty, and advanced driver assistance',
    startingBid: 15000,
    currentBid: 17500,
    status: 'active',
    image: 'https://images.unsplash.com/photo-1617531653635-4b0e357c091b?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=777',
    createdAt: new Date('2025-11-11'),
    auctionEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    sellerInfo: demoUsers[2]
  },
  {
    id: '12',
    sellerId: '3',
    make: 'Mazda',
    model: 'CX-5',
    year: 2021,
    color: 'Red',
    mileage: 24000,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    condition: 'Excellent',
    description: 'Compact crossover SUV with premium interior, responsive handling, and AWD capability',
    startingBid: 21000,
    currentBid: 24000,
    status: 'active',
    image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=687',
    createdAt: new Date('2025-11-11'),
    auctionEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    sellerInfo: demoUsers[2]
  },
  {
    id: '13',
    sellerId: '1',
    make: 'Volkswagen',
    model: 'Jetta',
    year: 2020,
    color: 'White',
    mileage: 31000,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    condition: 'Very Good',
    description: 'Practical sedan with German engineering, fuel efficiency, and reliable performance',
    startingBid: 14000,
    currentBid: 16500,
    status: 'active',
    image: 'https://images.unsplash.com/photo-1699017200186-cc4d9f7d569b?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1215',
    createdAt: new Date('2025-11-11'),
    auctionEndsAt: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
    sellerInfo: demoUsers[0]
  },
  {
    id: '14',
    sellerId: '2',
    make: 'Subaru',
    model: 'Outback',
    year: 2021,
    color: 'Brown',
    mileage: 19000,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    condition: 'Excellent',
    description: 'Adventure-ready wagon with AWD standard, spacious cargo area, and all-terrain prowess',
    startingBid: 23000,
    currentBid: 26000,
    status: 'active',
    image: 'https://images.unsplash.com/photo-1616455164843-dc474e264ba6?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=687',
    createdAt: new Date('2025-11-12'),
    auctionEndsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    sellerInfo: demoUsers[1]
  },
  {
    id: '15',
    sellerId: '3',
    make: 'Kia',
    model: 'Sportage',
    year: 2020,
    color: 'Orange',
    mileage: 29000,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    condition: 'Very Good',
    description: 'Modern SUV with bold styling, comfortable interior, and impressive warranty coverage',
    startingBid: 18000,
    currentBid: 21000,
    status: 'active',
    image: 'https://images.unsplash.com/photo-1610809376778-928ee2c3a561?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170',
    createdAt: new Date('2025-11-12'),
    auctionEndsAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    sellerInfo: demoUsers[2]
  }
];

// Initialize with demo data, but load persisted users/otps first
loadUsers();
loadOtps();
loadVehicles();
loadBids();
loadPurchases();

if (users.length === 0) {
  users.push(...demoUsers);
  saveUsers();
}

if (vehicles.length === 0) {
  vehicles.push(...demoVehicles);
  saveVehicles();
}

// Mock JWT token (in production, use real JWT)
const generateToken = (userId) => {
  return 'token_' + userId + '_' + Date.now();
};

const verifyToken = (token) => {
  const parts = token.split('_');
  return parts[1];
};

// Routes

// Auth Routes
app.post('/api/auth/register', (req, res) => {
  const { email, username, password, fullName, phone } = req.body;

  if (users.find(u => u.email === email || u.username === username)) {
    return res.status(400).json({ message: 'User already exists' });
  }

  const newUser = {
    id: Date.now().toString(),
    email,
    username,
    password, // In production, hash this
    fullName,
    phone,
    address: '',
    city: '',
    state: '',
    zipCode: ''
    ,verified: false
    ,approved: false
  };

  users.push(newUser);
  saveUsers();
  // Generate and send OTP for email verification
  try {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes
    setOtp(email, { code, expiresAt, lastSent: Date.now(), attempts: 0 });
    // send email asynchronously
    sendOtpEmail(email, code).catch(err => console.error('OTP send failed', err));
  } catch (err) {
    console.error('OTP generation error', err);
  }

  res.status(201).json({
    message: 'User registered. An OTP was sent to your email. After verifying your email, an admin must approve your account before you can login.',
    user: { ...newUser, password: undefined }
  });
});

// Endpoint to resend/send OTP (supports resend)
app.post('/api/auth/send-otp', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: 'Email required' });

  const now = Date.now();
  const existing = otps.get(email);
  if (existing && now - existing.lastSent < 60 * 1000) {
    return res.status(429).json({ message: 'Please wait before requesting another code' });
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = now + 10 * 60 * 1000;
  setOtp(email, { code, expiresAt, lastSent: now, attempts: 0 });

  try {
    await sendOtpEmail(email, code);
    res.json({ message: 'OTP sent' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to send OTP' });
  }
});

// Verify OTP endpoint
app.post('/api/auth/verify-otp', (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) return res.status(400).json({ message: 'Email and code required' });

  const record = otps.get(email);
  if (!record) return res.status(400).json({ message: 'No OTP requested for this email' });

  if (Date.now() > record.expiresAt) {
    deleteOtp(email);
    return res.status(400).json({ message: 'OTP expired' });
  }

  record.attempts = (record.attempts || 0) + 1;
  if (record.attempts > 5) {
    deleteOtp(email);
    return res.status(429).json({ message: 'Too many attempts' });
  }

  if (record.code !== code.toString()) {
    setOtp(email, record);
    return res.status(400).json({ message: 'Invalid OTP' });
  }

  // mark user as verified if exists
  const user = users.find(u => u.email === email);
  if (user) {
    user.verified = true;
    saveUsers();
  }
  deleteOtp(email);
  return res.json({ message: 'Email verified. Waiting for admin approval.' });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  const user = users.find(u => u.email === email);
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  // Demo users are pre-verified and pre-approved
  const isDemoUser = (user.id <= '3');

  // Require verification and admin approval for non-demo users
  if (!isDemoUser) {
    if (!user.verified) return res.status(403).json({ message: 'Email not verified. Please verify your email before logging in.' });
    if (!user.approved) return res.status(403).json({ message: 'Account pending admin approval.' });
  }

  // Password check (demo users bypass password check for convenience)
  if (isDemoUser || user.password === password) {
    const token = generateToken(user.id);
    res.json({
      message: 'Login successful',
      token,
      user: { ...user, password: undefined }
    });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
});

app.get('/api/auth/me', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const userId = verifyToken(token);
  const user = users.find(u => u.id === userId);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.json({ user: { ...user, password: undefined } });
});

// Admin Login Route
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;

  // Admin credentials
  const ADMIN_USERNAME = 'admin';
  const ADMIN_PASSWORD = 'admin123';

  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    const token = generateToken('admin');
    res.json({
      message: 'Admin login successful',
      token,
      admin: {
        id: 'admin',
        username: ADMIN_USERNAME,
        role: 'admin',
        createdAt: new Date()
      }
    });
  } else {
    res.status(401).json({ message: 'Invalid admin credentials' });
  }
});

// Admin - approve a user (requires admin token)
app.post('/api/admin/approve-user/:id', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Unauthorized' });
  const actor = verifyToken(token);
  if (actor !== 'admin') return res.status(403).json({ message: 'Admin access required' });

  const user = users.find(u => u.id === req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  user.approved = true;
  saveUsers();
  res.json({ message: 'User approved', user: { ...user, password: undefined } });
});

// Admin Routes - Get all users (no auth required for admin dashboard)
app.get('/api/users', (req, res) => {
  const allUsers = users.map(u => ({ ...u, password: undefined }));
  res.json(allUsers);
});

// Admin Routes - Get all purchases (no auth required for admin dashboard)
app.get('/api/purchases/admin/all', (req, res) => {
  res.json(purchases);
});

// Admin Routes - Delete user and all associated data
app.delete('/api/users/:id', (req, res) => {
  const userIndex = users.findIndex(u => u.id === req.params.id);
  if (userIndex === -1) {
    return res.status(404).json({ message: 'User not found' });
  }

  const userId = req.params.id;
  const deletedUser = users.splice(userIndex, 1)[0];
  
  // Remove all bids placed by this user
  const bidIndices = [];
  for (let i = bids.length - 1; i >= 0; i--) {
    if (bids[i].bidderId === userId) {
      bidIndices.unshift(i);
    }
  }
  bidIndices.forEach(i => bids.splice(i, 1));

  // Remove all vehicles listed by this user
  const vehicleIndices = [];
  for (let i = vehicles.length - 1; i >= 0; i--) {
    if (vehicles[i].sellerId === userId) {
      vehicleIndices.unshift(i);
      // Also remove all bids for vehicles by this seller
      for (let j = bids.length - 1; j >= 0; j--) {
        if (bids[j].vehicleId === vehicles[i].id) {
          bids.splice(j, 1);
        }
      }
    }
  }
  vehicleIndices.forEach(i => vehicles.splice(i, 1));

  // Remove all purchases by this user (as buyer or seller)
  const purchaseIndices = [];
  for (let i = purchases.length - 1; i >= 0; i--) {
    if (purchases[i].buyerId === userId || purchases[i].sellerId === userId) {
      purchaseIndices.unshift(i);
    }
  }
  purchaseIndices.forEach(i => purchases.splice(i, 1));

  // Persist all changes
  saveUsers();
  saveBids();
  saveVehicles();
  savePurchases();

  res.json({ 
    message: 'User and all associated data deleted successfully', 
    user: { ...deletedUser, password: undefined },
    stats: {
      bidsRemoved: bidIndices.length,
      vehiclesRemoved: vehicleIndices.length,
      purchasesRemoved: purchaseIndices.length
    }
  });
});

// Admin Routes - Delete vehicle
app.delete('/api/vehicles/:id', (req, res) => {
  const vehicleIndex = vehicles.findIndex(v => v.id === req.params.id);
  if (vehicleIndex === -1) {
    return res.status(404).json({ message: 'Vehicle not found' });
  }

  const deletedVehicle = vehicles.splice(vehicleIndex, 1);
  res.json({ message: 'Vehicle deleted successfully', vehicle: deletedVehicle[0] });
});

// Vehicle Routes
app.get('/api/vehicles', (req, res) => {
  const allVehicles = vehicles
    .filter(v => v.status === 'active' || v.status === 'sold')
    .map(vehicle => {
      // Recalculate currentBid from actual bids in system
      const vehicleBids = bids.filter(b => b.vehicleId === vehicle.id);
      const highestBid = vehicleBids.length > 0 
        ? Math.max(...vehicleBids.map(b => b.amount))
        : vehicle.startingBid;
      
      return {
        ...vehicle,
        currentBid: highestBid
      };
    });
  res.json(allVehicles);
});

app.get('/api/vehicles/:id', (req, res) => {
  const vehicle = vehicles.find(v => v.id === req.params.id);
  if (!vehicle) {
    return res.status(404).json({ message: 'Vehicle not found' });
  }

  const vehicleBids = bids.filter(b => b.vehicleId === vehicle.id);
  res.json({
    ...vehicle,
    bidHistory: vehicleBids.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  });
});

app.post('/api/vehicles', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const userId = verifyToken(token);
  const { make, model, year, color, mileage, fuelType, transmission, condition, description, startingBid, auctionDuration, images } = req.body;

  const newVehicle = {
    id: Date.now().toString(),
    sellerId: userId,
    make,
    model,
    year,
    color,
    mileage,
    fuelType,
    transmission,
    condition,
    description,
    startingBid,
    currentBid: startingBid,
    status: 'active',
    images: images || [],
    createdAt: new Date(),
    auctionEndsAt: new Date(Date.now() + auctionDuration * 24 * 60 * 60 * 1000),
    sellerInfo: users.find(u => u.id === userId)
  };

  vehicles.push(newVehicle);
  saveVehicles();
  res.status(201).json(newVehicle);
});

// Bid Routes
app.post('/api/bids', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const bidderId = verifyToken(token);
  const bidder = users.find(u => u.id === bidderId);

  // Ensure bidder exists
  if (!bidder) {
    return res.status(404).json({ message: 'User not found' });
  }

  // Ensure user is verified AND approved before allowing bids
  const isDemoUser = (bidder.id <= '3');
  if (!isDemoUser && (!bidder.verified || !bidder.approved)) {
    return res.status(403).json({ message: 'You must be verified and approved by admin before placing bids.' });
  }

  const { vehicleId, amount } = req.body;

  const vehicle = vehicles.find(v => v.id === vehicleId);
  if (!vehicle) {
    return res.status(404).json({ message: 'Vehicle not found' });
  }

  if (vehicle.status !== 'active') {
    return res.status(400).json({ message: 'Vehicle auction is not active' });
  }

  if (amount <= vehicle.currentBid) {
    return res.status(400).json({ message: 'Bid must be higher than current bid' });
  }

  const newBid = {
    id: Date.now().toString(),
    vehicleId,
    bidderId,
    amount,
    bidderInfo: users.find(u => u.id === bidderId),
    createdAt: new Date()
  };

  bids.push(newBid);
  vehicle.currentBid = amount;
  
  // Persist data
  saveBids();
  saveVehicles();

  res.status(201).json(newBid);
});

app.get('/api/bids/:vehicleId', (req, res) => {
  const vehicleBids = bids.filter(b => b.vehicleId === req.params.vehicleId);
  res.json(vehicleBids.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});

// Get bidding history with full details for a vehicle
app.get('/api/vehicles/:vehicleId/bidding-history', (req, res) => {
  const vehicleBids = bids.filter(b => b.vehicleId === req.params.vehicleId);
  const sortedBids = vehicleBids.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  // Get highest bidder
  const highestBid = sortedBids.length > 0 ? sortedBids[0] : null;
  
  res.json({
    totalBids: sortedBids.length,
    highestBid: highestBid,
    allBids: sortedBids,
    biddersCount: new Set(sortedBids.map(b => b.bidderId)).size
  });
});

// Admin endpoint to approve the highest bid and create purchase
app.post('/api/admin/approve-bid/:vehicleId', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const actor = verifyToken(token);
  // admin token is generated as token_admin_<ts> in /api/admin/login
  if (actor !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  const { vehicleId } = req.params;
  const vehicle = vehicles.find(v => v.id === vehicleId);
  
  if (!vehicle) {
    return res.status(404).json({ message: 'Vehicle not found' });
  }

  // Get all bids for this vehicle, sorted by amount (highest first)
  const vehicleBids = bids.filter(b => b.vehicleId === vehicleId);
  const sortedBids = vehicleBids.sort((a, b) => b.amount - a.amount);
  
  if (sortedBids.length === 0) {
    return res.status(400).json({ message: 'No bids placed for this vehicle' });
  }

  const highestBid = sortedBids[0];
  const winner = users.find(u => u.id === highestBid.bidderId);

  if (!winner) {
    return res.status(404).json({ message: 'Winner not found' });
  }

  // Mark the highest bid as approved
  highestBid.approved = true;
  highestBid.approvedAt = new Date();
  highestBid.approvedBy = adminId;

  // Mark other bids as rejected
  sortedBids.forEach((bid, index) => {
    if (index > 0) {
      bid.approved = false;
      bid.rejected = true;
    }
  });

  // Create a purchase record for the winning bid
  const purchase = {
    id: Date.now().toString(),
    vehicleId,
    buyerId: highestBid.bidderId,
    sellerId: vehicle.sellerId,
    winningBidId: highestBid.id,
    purchasePrice: highestBid.amount,
    status: 'approved',
    createdAt: new Date(),
    approvedBy: adminId,
    vehicleDetails: vehicle,
    winnerInfo: winner
  };

  purchases.push(purchase);
  vehicle.status = 'sold';
  vehicle.soldTo = highestBid.bidderId;
  vehicle.finalPrice = highestBid.amount;
  vehicle.soldAt = new Date();

  // Persist changes
  saveBids();
  savePurchases();
  saveVehicles();

  res.json({
    message: 'Bid approved successfully',
    winningBid: highestBid,
    winner: {
      id: winner.id,
      fullName: winner.fullName,
      email: winner.email,
      phone: winner.phone
    },
    purchase: purchase,
    vehicle: vehicle
  });
});

// Get all pending bids (for admin dashboard)
app.get('/api/admin/pending-bids', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const actor = verifyToken(token);
  if (actor !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  // Get all vehicles with active auctions and their highest bids
  const pendingBids = vehicles
    .filter(v => v.status === 'active')
    .map(vehicle => {
      const vehicleBids = bids
        .filter(b => b.vehicleId === vehicle.id)
        .sort((a, b) => b.amount - a.amount);
      
      const highestBid = vehicleBids.length > 0 ? vehicleBids[0] : null;

      return {
        vehicleId: vehicle.id,
        vehicleYear: vehicle.year,
        vehicleMake: vehicle.make,
        vehicleModel: vehicle.model,
        vehicleImage: vehicle.images?.[0],
        totalBids: vehicleBids.length,
        biddersCount: new Set(vehicleBids.map(b => b.bidderId)).size,
        highestBid: highestBid ? {
          id: highestBid.id,
          amount: highestBid.amount,
          bidderName: highestBid.bidderInfo?.fullName || 'Anonymous',
          timestamp: highestBid.createdAt
        } : null,
        allBids: vehicleBids.map(b => ({
          id: b.id,
          amount: b.amount,
          bidderName: b.bidderInfo?.fullName || 'Anonymous',
          timestamp: b.createdAt,
          status: b.approved ? 'approved' : b.rejected ? 'rejected' : 'pending'
        })),
        startingBid: vehicle.startingBid,
        auctionEndsAt: vehicle.auctionEndsAt,
        status: 'pending_approval'
      };
    })
    .filter(item => item.highestBid !== null)
    .sort((a, b) => new Date(b.highestBid.timestamp) - new Date(a.highestBid.timestamp));

  res.json(pendingBids);
});

// Reject a bid
app.post('/api/admin/reject-bid/:bidId', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const actor = verifyToken(token);
  if (actor !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  const bid = bids.find(b => b.id === req.params.bidId);
  if (!bid) {
    return res.status(404).json({ message: 'Bid not found' });
  }

  bid.rejected = true;
  bid.rejectedAt = new Date();
  bid.rejectedBy = adminId;

  // Persist changes
  saveBids();

  res.json({
    message: 'Bid rejected',
    bid: bid
  });
});

// Purchase Routes
app.post('/api/purchases', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const buyerId = verifyToken(token);
  const { vehicleId, buyerDetails } = req.body;

  const vehicle = vehicles.find(v => v.id === vehicleId);
  if (!vehicle) {
    return res.status(404).json({ message: 'Vehicle not found' });
  }

  if (vehicle.status === 'sold') {
    return res.status(400).json({ message: 'Vehicle is already sold' });
  }

  const purchase = {
    id: Date.now().toString(),
    vehicleId,
    buyerId,
    sellerId: vehicle.sellerId,
    buyerDetails,
    purchasePrice: vehicle.currentBid,
    createdAt: new Date(),
    vehicleDetails: vehicle
  };

  purchases.push(purchase);
  vehicle.status = 'sold';
  
  // Persist data
  savePurchases();
  saveVehicles();

  res.status(201).json(purchase);
});

// Invoice Generation Endpoint
app.get('/api/invoices/:purchaseId', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const purchase = purchases.find(p => p.id === req.params.purchaseId);
  if (!purchase) {
    return res.status(404).json({ message: 'Invoice not found' });
  }

  // Generate invoice HTML
  const invoiceHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Invoice #${purchase.id}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          margin: 0;
          padding: 20px;
          background-color: #f5f5f5;
        }
        .container {
          max-width: 900px;
          margin: 0 auto;
          background-color: white;
          padding: 40px;
          border-radius: 8px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 3px solid #667eea;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        h1 {
          margin: 0;
          color: #667eea;
        }
        .invoice-number {
          text-align: right;
        }
        .invoice-number p {
          margin: 5px 0;
          color: #666;
        }
        .parties {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 40px;
          margin-bottom: 40px;
          padding: 20px;
          background-color: #f8f9fa;
          border-radius: 6px;
        }
        .party h3 {
          margin-top: 0;
          color: #333;
          border-bottom: 2px solid #667eea;
          padding-bottom: 10px;
        }
        .party p {
          margin: 5px 0;
          color: #666;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 30px;
        }
        th {
          background-color: #667eea;
          color: white;
          padding: 12px;
          text-align: left;
          font-weight: 600;
        }
        td {
          padding: 12px;
          border-bottom: 1px solid #e0e0e0;
        }
        tr:nth-child(even) {
          background-color: #f9f9f9;
        }
        .summary {
          display: flex;
          justify-content: flex-end;
          margin-bottom: 30px;
        }
        .summary-box {
          width: 400px;
          border: 2px solid #667eea;
          border-radius: 6px;
          padding: 20px;
        }
        .summary-row {
          display: flex;
          justify-content: space-between;
          padding: 10px 0;
          border-bottom: 1px solid #e0e0e0;
        }
        .summary-row:last-child {
          border-bottom: none;
          font-weight: 700;
          font-size: 1.2em;
          color: #10b981;
          padding-top: 10px;
        }
        .footer {
          text-align: center;
          color: #999;
          border-top: 1px solid #e0e0e0;
          padding-top: 20px;
          margin-top: 30px;
        }
        .status-badge {
          display: inline-block;
          background-color: #10b981;
          color: white;
          padding: 6px 12px;
          border-radius: 4px;
          font-size: 0.9em;
          font-weight: 600;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <header>
          <h1>🚗 VEHICLE AUCTION INVOICE</h1>
          <div class="invoice-number">
            <p><strong>Invoice #</strong> ${purchase.id}</p>
            <p><strong>Date:</strong> ${new Date(purchase.createdAt).toLocaleDateString()}</p>
            <p><span class="status-badge">PAID</span></p>
          </div>
        </header>

        <div class="parties">
          <div class="party">
            <h3>From (Seller)</h3>
            <p><strong>${purchase.vehicleDetails?.sellerInfo?.fullName || 'N/A'}</strong></p>
            <p>Email: ${purchase.vehicleDetails?.sellerInfo?.email || 'N/A'}</p>
            <p>Phone: ${purchase.vehicleDetails?.sellerInfo?.phone || 'N/A'}</p>
            <p>Address: ${purchase.vehicleDetails?.sellerInfo?.address || 'N/A'}</p>
            <p>${purchase.vehicleDetails?.sellerInfo?.city || ''}, ${purchase.vehicleDetails?.sellerInfo?.state || ''} ${purchase.vehicleDetails?.sellerInfo?.zipCode || ''}</p>
          </div>
          <div class="party">
            <h3>To (Buyer)</h3>
            <p><strong>${purchase.buyerDetails?.fullName || 'N/A'}</strong></p>
            <p>Email: ${purchase.buyerDetails?.email || 'N/A'}</p>
            <p>Phone: ${purchase.buyerDetails?.phone || 'N/A'}</p>
            <p>Address: ${purchase.buyerDetails?.address || 'N/A'}</p>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th>Details</th>
              <th>Unit Price</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>${purchase.vehicleDetails?.year || ''} ${purchase.vehicleDetails?.make || ''} ${purchase.vehicleDetails?.model || ''}</strong><br>
                <small>VIN: ${purchase.vehicleDetails?.id || 'N/A'}</small>
              </td>
              <td>
                Mileage: ${purchase.vehicleDetails?.mileage?.toLocaleString() || 'N/A'} miles<br>
                Condition: ${purchase.vehicleDetails?.condition || 'N/A'}<br>
                Fuel: ${purchase.vehicleDetails?.fuelType || 'N/A'}
              </td>
              <td style="text-align: right;"><strong>$${purchase.purchasePrice?.toLocaleString() || '0'}</strong></td>
            </tr>
          </tbody>
        </table>

        <div class="summary">
          <div class="summary-box">
            <div class="summary-row">
              <span>Subtotal:</span>
              <span>$${purchase.purchasePrice?.toLocaleString() || '0'}</span>
            </div>
            <div class="summary-row">
              <span>Tax (0%):</span>
              <span>$0.00</span>
            </div>
            <div class="summary-row">
              <span>Total Amount:</span>
              <span>$${purchase.purchasePrice?.toLocaleString() || '0'}</span>
            </div>
          </div>
        </div>

        <div class="footer">
          <p>Thank you for your purchase! This is an automated invoice from Vehicle Auction System.</p>
          <p>For inquiries, please contact the seller directly using the contact information above.</p>
          <p style="color: #ccc; font-size: 0.9em;">Generated on ${new Date().toLocaleString()}</p>
        </div>
      </div>
    </body>
    </html>
  `;

  res.setHeader('Content-Type', 'text/html');
  res.setHeader('Content-Disposition', `attachment; filename="invoice-${purchase.id}.html"`);
  res.send(invoiceHTML);
});

app.get('/api/purchases', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const userId = verifyToken(token);
  const userPurchases = purchases.filter(p => p.buyerId === userId || p.sellerId === userId);
  res.json(userPurchases);
});

// Update purchase buyer details (buyer can update their own details)
app.put('/api/purchases/:id', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Unauthorized' });

  const userId = verifyToken(token);
  const purchase = purchases.find(p => p.id === req.params.id);
  if (!purchase) return res.status(404).json({ message: 'Purchase not found' });

  // Only buyer can update buyerDetails
  if (purchase.buyerId !== userId) return res.status(403).json({ message: 'Forbidden' });

  const { buyerDetails } = req.body;
  if (!buyerDetails) return res.status(400).json({ message: 'buyerDetails required' });

  purchase.buyerDetails = {
    ...purchase.buyerDetails,
    ...buyerDetails
  };

  // persist
  savePurchases();

  res.json({ message: 'Purchase updated', purchase });
});

// User Routes
app.put('/api/users/profile', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const userId = verifyToken(token);
  const user = users.find(u => u.id === userId);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  Object.assign(user, req.body, { id: user.id, email: user.email, password: user.password });
  saveUsers();
  res.json({ user: { ...user, password: undefined } });
});

app.get('/api/users/:id', (req, res) => {
  const user = users.find(u => u.id === req.params.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const userVehicles = vehicles.filter(v => v.sellerId === user.id);
  res.json({ ...user, password: undefined, vehiclesListed: userVehicles.length });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
