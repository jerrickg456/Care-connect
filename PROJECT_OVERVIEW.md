# Hospital AI Voice Agent - Project Overview

## 🏥 Complete Application Structure

This is a full-stack hospital-themed AI voice agent appointment booking system designed for local development. The system includes React frontend, Node.js backend, MySQL database, and integrations with Vapi and n8n.

## 📁 Directory Structure

```
hospital-ai-voice-agent/
├── backend/                    # Node.js + Express backend
│   ├── config/
│   │   └── database.js        # MySQL configuration & connection
│   ├── controllers/           # (Auto-generated via routes)
│   ├── middleware/
│   │   └── auth.js           # JWT authentication middleware
│   ├── models/
│   │   ├── User.js           # User model with validation
│   │   └── Appointment.js    # Appointment model
│   ├── routes/
│   │   ├── auth.js          # Authentication endpoints
│   │   ├── appointments.js  # Appointment CRUD operations
│   │   └── voice.js         # Vapi integration & n8n webhooks
│   ├── .env.example         # Environment variables template
│   ├── package.json         # Backend dependencies
│   ├── server.js           # Express server setup
│   └── init-db.js          # Database initialization script
├── frontend/                   # React frontend
│   ├── public/
│   │   ├── index.html       # Main HTML template
│   │   └── manifest.json    # PWA manifest
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   ├── Button.js
│   │   │   ├── Card.js
│   │   │   ├── Input.js
│   │   │   ├── LoadingSpinner.js
│   │   │   └── ProtectedRoute.js
│   │   ├── contexts/
│   │   │   └── AuthContext.js # Global authentication state
│   │   ├── pages/
│   │   │   ├── Login.js     # User login page
│   │   │   ├── Register.js  # User registration page
│   │   │   ├── Dashboard.js # Main dashboard
│   │   │   └── VoiceAgent.js # Voice interaction interface
│   │   ├── services/        # API service layers
│   │   │   ├── apiClient.js
│   │   │   ├── authService.js
│   │   │   ├── appointmentService.js
│   │   │   └── voiceService.js
│   │   ├── App.js           # Main React application
│   │   ├── index.js         # React entry point
│   │   └── index.css        # Global styles (Tailwind + custom)
│   ├── package.json         # Frontend dependencies
│   ├── tailwind.config.js   # Tailwind CSS configuration
│   └── postcss.config.js    # PostCSS configuration
├── database-setup.sql         # Complete MySQL schema
├── docker-compose.yml         # Optional Docker setup
├── install.sh                # Automated installation script
├── README.md                 # Comprehensive setup guide
├── replit.md                 # Project documentation
└── PROJECT_OVERVIEW.md       # This file
```

## 🚀 Key Features

### User Authentication
- Secure user registration with validation
- JWT-based authentication system
- Password hashing with bcrypt
- Protected routes and middleware

### AI Voice Integration
- Vapi integration for voice conversations
- Real-time audio processing
- Web-based voice chat interface
- Conversation data processing

### Appointment Management
- Create, read, update, delete appointments
- Status tracking (pending, confirmed, completed, cancelled)
- User-specific appointment views
- Appointment history

### n8n Workflow Integration
- Webhook endpoints for conversation data
- Automated email confirmations
- Data processing pipeline
- Test connection functionality

### Responsive UI/UX
- Hospital-themed design (blues, greens, whites)
- Mobile and desktop responsive
- Smooth animations with Framer Motion
- Accessible form components
- Loading states and error handling

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL with connection pooling
- **Authentication**: JWT + bcrypt
- **Security**: Helmet, CORS, rate limiting
- **Validation**: Custom validation functions

### Frontend
- **Framework**: React 18
- **Routing**: React Router DOM
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **HTTP Client**: Axios
- **State Management**: React Context API
- **Notifications**: React Hot Toast

### Database
- **Primary DB**: MySQL 8.0+
- **Schema**: Users and Appointments tables
- **Indexes**: Optimized for performance
- **Views**: Upcoming appointments view

### External Integrations
- **Voice AI**: Vapi API
- **Workflow**: n8n webhooks
- **Email**: Handled by n8n workflow

## 🔧 Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MySQL (v8 or higher)
- npm package manager

### Quick Start
1. **Run Installation Script**:
   ```bash
   chmod +x install.sh
   ./install.sh
   ```

2. **Setup Database**:
   ```bash
   mysql -u root -p < database-setup.sql
   ```

3. **Configure Environment**:
   - Edit `backend/.env` with your database credentials
   - Add Vapi API keys and n8n webhook URL

4. **Start Application**:
   ```bash
   ./start-dev.sh
   ```

### Manual Setup
See `README.md` for detailed manual installation instructions.

## 🌐 Application URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/health

## 📱 User Flow

1. **Registration/Login** → User creates account or signs in
2. **Dashboard** → View appointments and profile information
3. **Voice Agent** → Click to start AI voice conversation
4. **Conversation** → Speak naturally about appointment needs
5. **Processing** → Data sent to n8n workflow for processing
6. **Confirmation** → Email sent and appointment created

## 🔒 Security Features

- Password hashing with bcrypt (12 salt rounds)
- JWT tokens with 7-day expiration
- Protected API routes
- CORS configuration
- Rate limiting
- SQL injection prevention
- Input validation and sanitization

## 📊 Database Schema

### Users Table
- id, name, email, password (hashed)
- age, phone, created_at, updated_at
- Unique email constraint

### Appointments Table
- id, user_id (foreign key), conversation_data (JSON)
- appointment_date, doctor_name, department
- status (enum), notes, timestamps

## 🎨 Design System

### Colors
- **Primary**: Blue tones (#0ea5e9)
- **Secondary**: Green tones (#22c55e)
- **Medical**: Gray tones for neutral elements
- **Background**: Soft gradient medical theme

### Typography
- **Font**: Inter (Google Fonts)
- **Sizes**: Responsive sizing with Tailwind

### Components
- Reusable Button component with variants
- Input component with validation display
- Card component with different styling options
- Loading spinners and state indicators

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile

### Appointments
- `GET /api/appointments/my-appointments` - Get user appointments
- `POST /api/appointments` - Create appointment
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Delete appointment

### Voice Integration
- `POST /api/voice/start-web-call` - Start Vapi call
- `POST /api/voice/webhook` - Vapi webhook handler
- `POST /api/voice/test-n8n` - Test n8n connection

## 🔧 Configuration

### Environment Variables (Backend)
```
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=hospital_booking
JWT_SECRET=your_jwt_secret
VAPI_API_KEY=your_vapi_key
N8N_WEBHOOK_URL=your_n8n_webhook
```

### Environment Variables (Frontend)
```
REACT_APP_API_URL=http://localhost:5000/api
```

## 🎯 Future Enhancements

- Real-time notifications
- Calendar integration
- Doctor availability checking
- Appointment reminders
- Video consultation support
- Multi-language support
- Mobile app development

## 🐛 Troubleshooting

Common issues and solutions are documented in the main README.md file.

## 📄 License

MIT License - Free for personal and commercial use.