#!/bin/bash

# Hospital AI Voice Agent Installation Script
# This script sets up the complete application for local development

echo "🏥 Hospital AI Voice Agent Installation"
echo "======================================"

# Check for Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js (v16 or higher) and try again."
    exit 1
fi

# Check for MySQL
if ! command -v mysql &> /dev/null; then
    echo "❌ MySQL is not installed. Please install MySQL (v8 or higher) and try again."
    exit 1
fi

echo "✅ Prerequisites check passed"

# Create project directories
echo "📁 Creating project structure..."
mkdir -p logs

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install
cd ..

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd frontend
npm install
cd ..

echo "✅ Dependencies installed successfully"

# Setup environment files
echo "⚙️  Setting up environment configuration..."

# Backend environment
if [ ! -f "backend/.env" ]; then
    echo "📝 Creating backend .env file..."
    cp backend/.env.example backend/.env
    echo "⚠️  Please edit backend/.env with your configuration before starting the server"
else
    echo "✅ Backend .env file already exists"
fi

# Frontend environment (optional)
if [ ! -f "frontend/.env" ]; then
    echo "📝 Creating frontend .env file..."
    cat > frontend/.env << EOL
# Frontend Environment Variables
REACT_APP_API_URL=http://localhost:5000/api
GENERATE_SOURCEMAP=false
EOL
    echo "✅ Frontend .env file created"
fi

# Database setup
echo "🗄️  Database setup instructions:"
echo "1. Make sure MySQL is running"
echo "2. Run: mysql -u your_username -p < database-setup.sql"
echo "3. Update backend/.env with your database credentials"

# Create start scripts
echo "📜 Creating startup scripts..."

# Backend start script
cat > start-backend.sh << 'EOL'
#!/bin/bash
echo "🏥 Starting Hospital AI Backend..."
cd backend
npm start
EOL

# Frontend start script
cat > start-frontend.sh << 'EOL'
#!/bin/bash
echo "🖥️  Starting Hospital AI Frontend..."
cd frontend
npm start
EOL

# Development start script
cat > start-dev.sh << 'EOL'
#!/bin/bash
echo "🚀 Starting Hospital AI Voice Agent (Development Mode)"
echo "Backend will run on http://localhost:5000"
echo "Frontend will run on http://localhost:3000"
echo ""

# Function to kill background processes on exit
cleanup() {
    echo ""
    echo "🛑 Shutting down services..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

# Set up trap for cleanup
trap cleanup SIGINT SIGTERM

# Start backend in background
echo "📡 Starting backend server..."
cd backend && npm start &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

# Start frontend in background
echo "🖥️  Starting frontend server..."
cd frontend && npm start &
FRONTEND_PID=$!

# Wait for both processes
echo "✅ Both servers started successfully!"
echo "📱 Frontend: http://localhost:3000"
echo "🔌 Backend: http://localhost:5000"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for processes to finish
wait $BACKEND_PID $FRONTEND_PID
EOL

# Make scripts executable
chmod +x start-backend.sh
chmod +x start-frontend.sh
chmod +x start-dev.sh

echo "✅ Installation completed successfully!"
echo ""
echo "📋 Next Steps:"
echo "1. Set up MySQL database: mysql -u root -p < database-setup.sql"
echo "2. Configure backend/.env with your settings"
echo "3. Run: ./start-dev.sh (or start backend and frontend separately)"
echo ""
echo "🔗 Important URLs:"
echo "Frontend: http://localhost:3000"
echo "Backend API: http://localhost:5000"
echo "Health Check: http://localhost:5000/health"
echo ""
echo "📖 For detailed setup instructions, see README.md"