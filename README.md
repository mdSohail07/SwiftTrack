# SwiftTrack - Real-Time Location Tracking & Chat

A modern, full-stack (MERN) web application for real-time user tracking and communication. Built with a premium **professional light theme** featuring deep slate blue and vibrant orange accents.

## 🚀 Features

- **Real-Time Map**: OpenStreetMap integration with Leaflet showing your location and nearby partners.
- **Proximity Tracking**: Dynamic marker updates and filtering based on selected radius (1km, 3km, 5km, 10km).
- **Authentication**: Secure JWT-based registration and login system.
- **Instant Chat**: Real-time private messaging with typing indicators and connection status.
- **Modern UI**: Clean, professional interface with high-contrast design and smooth animations.
- **Partner Simulation**: Deploy mock partners for testing and demonstration purposes.

## 🛠️ Tech Stack

- **Frontend**: React, Tailwind CSS, Leaflet (OpenStreetMap), Socket.IO Client, Lucide Icons
- **Backend**: Node.js, Express, Socket.IO, JWT, bcrypt
- **Database**: MongoDB (Mongoose)

## 📋 Installation & Setup

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v14 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) running locally or a cloud URI

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Update .env with your MongoDB URI and JWT Secret
npm run dev
```

The backend will run on `http://localhost:5001`

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

The frontend will run on `http://localhost:5173`

### 4. Environment Variables

**Backend (.env)**
```
MONGO_URI=mongodb://localhost:27017/swifttrack_db
JWT_SECRET=your_secret_key_here
```

**Frontend** - No environment variables required (uses localhost:5001 for socket connection)

## 📍 Key Components

### Frontend
- **`Auth.jsx`**: Modern authentication with clean card-based design
- **`Dashboard.jsx`**: Main application hub with sidebar, map, and activity logs
- **`MapComponent.jsx`**: Leaflet map with custom markers, popups, and radius circles
- **`Chat.jsx`**: Real-time messaging interface with typing indicators

### Backend
- **`server.js`**: Express server with Socket.IO integration
- **`socketHandlers.js`**: Real-time location broadcasting and chat synchronization
- **`authRoutes.js`**: JWT authentication endpoints
- **`User.js`**: Mongoose user model with location tracking

## 🎨 Design System

### Color Palette
- **Primary Blue**: `#0A2540` - Headers, navigation, and primary elements
- **Accent Orange**: `#FF8200` - CTAs, highlights, and active states
- **Background**: `#F8FAFC` - Soft light gray for main background
- **Text**: High-contrast slate tones for optimal readability

### UI Principles
- High-contrast design for accessibility
- Consistent spacing and typography
- Smooth animations and transitions
- Professional, enterprise-grade aesthetics

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Secure socket connections
- Token validation on protected routes

## 📱 Usage

1. **Register/Login**: Create an account or sign in
2. **View Map**: See your location and nearby partners in real-time
3. **Adjust Radius**: Select search radius (1K, 3K, 5K, 10K)
4. **Deploy Partners**: Use simulation to add mock partners for testing
5. **Chat**: Click on any partner marker to open direct messaging
6. **Track Activity**: Monitor network events in the activity log

---

**SwiftTrack** - A production-ready real-time tracking platform with modern UI/UX and enterprise-grade polish.

