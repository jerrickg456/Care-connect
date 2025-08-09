# Hospital AI Voice Agent Appointment Booking System

A modern hospital-themed AI voice agent appointment booking system with React frontend, Node.js backend, MySQL database, and Vapi integration.

## Features

- 🏥 Hospital-themed responsive design
- 🔐 User authentication (Login/Register)
- 🎤 AI voice agent integration with Vapi
- 📧 Automated email confirmations via n8n
- 📱 Mobile and desktop responsive
- 🎨 Clean, minimal UI with smooth animations

## User Flow

1. **User Registration/Login** → Backend validates → MySQL stores/checks credentials
2. **Success** → Agent Page with Start Voice Button
3. **Voice Interaction** → Vapi Agent activates
4. **Conversation Data** → Sent to n8n webhook
5. **n8n Processing** → Calls backend → Stores in MySQL
6. **Email Confirmation** → n8n sends confirmation email

## Tech Stack

- **Frontend**: React.js, Tailwind CSS
- **Backend**: Node.js, Express.js
- **Database**: MySQL
- **Voice AI**: Vapi
- **Workflow**: n8n
- **Styling**: Hospital theme (soft blues, greens, whites)

## Installation & Setup

### Prerequisites

- Node.js (v16 or higher)
- MySQL (v8 or higher)
- npm or yarn package manager

### 1. Automated Installation (Recommended)

```bash
# Make installation script executable
chmod +x install.sh

# Run automated installation
./install.sh
```

### 2. Manual Installation

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
cd ..
```

### 3. Verify Installation

```bash
# Run setup verification script
chmod +x test-setup.sh
./test-setup.sh
```

### 4. Database Setup

```sql
-- Create database
CREATE DATABASE hospital_booking;
USE hospital_booking;

-- Create users table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    age INT NOT NULL,
    phone VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create appointments table
CREATE TABLE appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    conversation_data JSON,
    appointment_date DATETIME,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### 5. Environment Variables

Create `.env` file in the backend directory:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=hospital_booking
DB_PORT=3306

# Server Configuration
PORT=5000
JWT_SECRET=your_jwt_secret_key

# Vapi Configuration
VAPI_API_KEY=your_vapi_api_key
VAPI_ASSISTANT_ID=your_vapi_assistant_id

# n8n Webhook Configuration
N8N_WEBHOOK_URL=your_n8n_webhook_url
```

### 6. Running the Application

```bash
# Option 1: Use the automated script (Recommended)
chmod +x install.sh
./install.sh
./start-dev.sh

# Option 2: Manual startup
# Terminal 1 - Backend server
cd backend
npm start

# Terminal 2 - Frontend development server  
cd frontend
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Project Structure

```
hospital-ai-voice-agent/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   └── styles/
│   └── package.json
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── server.js
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Appointments
- `POST /api/appointments` - Create appointment
- `GET /api/appointments/:userId` - Get user appointments

### Voice Agent
- `POST /api/voice/webhook` - n8n webhook endpoint

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License."# Care-connect" 
