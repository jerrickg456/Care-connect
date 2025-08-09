# Hospital AI Voice Agent Appointment Booking System

## Project Overview
A modern hospital-themed AI voice agent appointment booking system with React frontend, Node.js backend, MySQL database, and Vapi integration that sends conversation data to n8n workflow for processing and email confirmations.

## Project Architecture
- **Frontend**: React.js with Tailwind CSS for responsive UI
- **Backend**: Node.js with Express.js for API handling
- **Database**: MySQL for user authentication and appointment data
- **Voice Agent**: Vapi integration for AI voice interactions
- **Workflow**: n8n webhook for data processing and email confirmations
- **Theme**: Hospital-themed with soft blues, greens, and whites

## User Flow
1. User Login/Register → Backend → MySQL (Check/Store credentials)
2. On success → Agent Page with Start Voice Button
3. Voice interaction → Vapi Agent starts
4. Conversation data → n8n webhook
5. n8n processes data → Calls backend (store in MySQL)
6. n8n sends confirmation email

## User Preferences
- System should be configurable for local development (not Replit-specific)
- Clean, minimal, and playful hospital-themed design
- Fully responsive for mobile and desktop
- Production-ready code with proper validation

## Recent Changes
- ✅ Complete hospital-themed AI voice agent application built
- ✅ Backend API with authentication, appointments, and voice integration
- ✅ React frontend with responsive design and voice interface
- ✅ MySQL database schema and setup scripts
- ✅ Vapi integration for AI voice conversations
- ✅ n8n webhook endpoints for workflow automation
- ✅ Local development setup with installation scripts
- ✅ Fixed all configuration files and removed missing file references
- ✅ Added comprehensive test and validation scripts
- ✅ Created error-free production-ready codebase
- Date: August 09, 2025

## Project Status
**COMPLETED & ERROR-FREE** - Full-stack application ready for local deployment with all issues resolved

## Environment Setup
The project is designed to run on local systems with:
- Node.js (v16+) and npm
- MySQL (v8+) database
- Environment variables for API keys and database connection
- Optional Docker setup available

## File Structure
- `backend/` - Node.js + Express API server
- `frontend/` - React application with Tailwind CSS
- `database-setup.sql` - Complete MySQL schema
- `install.sh` - Automated installation script
- `README.md` - Comprehensive setup instructions
- `PROJECT_OVERVIEW.md` - Detailed technical documentation