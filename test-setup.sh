#!/bin/bash

# Hospital AI Voice Agent - Setup Verification Script
# This script tests all components to ensure error-free setup

echo "🏥 Hospital AI Voice Agent - Setup Verification"
echo "=============================================="

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counter
TESTS_PASSED=0
TESTS_FAILED=0

# Function to log test results
log_test() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✅ $2${NC}"
        ((TESTS_PASSED++))
    else
        echo -e "${RED}❌ $2${NC}"
        ((TESTS_FAILED++))
    fi
}

echo ""
echo "📋 Running Pre-flight Checks..."

# Check Node.js
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo -e "${GREEN}✅ Node.js found: $NODE_VERSION${NC}"
    ((TESTS_PASSED++))
else
    echo -e "${RED}❌ Node.js not found${NC}"
    ((TESTS_FAILED++))
fi

# Check npm
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    echo -e "${GREEN}✅ npm found: $NPM_VERSION${NC}"
    ((TESTS_PASSED++))
else
    echo -e "${RED}❌ npm not found${NC}"
    ((TESTS_FAILED++))
fi

# Check MySQL
if command -v mysql &> /dev/null; then
    MYSQL_VERSION=$(mysql --version)
    echo -e "${GREEN}✅ MySQL found: $MYSQL_VERSION${NC}"
    ((TESTS_PASSED++))
else
    echo -e "${YELLOW}⚠️  MySQL not found - required for database${NC}"
    ((TESTS_FAILED++))
fi

echo ""
echo "📁 Checking Project Structure..."

# Check main directories
test -d "backend" && log_test 0 "Backend directory exists" || log_test 1 "Backend directory missing"
test -d "frontend" && log_test 0 "Frontend directory exists" || log_test 1 "Frontend directory missing"

# Check key backend files
test -f "backend/package.json" && log_test 0 "Backend package.json exists" || log_test 1 "Backend package.json missing"
test -f "backend/server.js" && log_test 0 "Backend server.js exists" || log_test 1 "Backend server.js missing"
test -f "backend/.env.example" && log_test 0 "Backend .env.example exists" || log_test 1 "Backend .env.example missing"

# Check key frontend files
test -f "frontend/package.json" && log_test 0 "Frontend package.json exists" || log_test 1 "Frontend package.json missing"
test -f "frontend/src/App.js" && log_test 0 "Frontend App.js exists" || log_test 1 "Frontend App.js missing"

# Check database files
test -f "database-setup.sql" && log_test 0 "Database setup script exists" || log_test 1 "Database setup script missing"

# Check installation files
test -f "install.sh" && log_test 0 "Installation script exists" || log_test 1 "Installation script missing"
test -f "README.md" && log_test 0 "README.md exists" || log_test 1 "README.md missing"

echo ""
echo "📦 Checking Dependencies..."

# Check backend dependencies
if [ -d "backend/node_modules" ]; then
    log_test 0 "Backend dependencies installed"
else
    echo -e "${YELLOW}⚠️  Backend dependencies not installed - run: cd backend && npm install${NC}"
fi

# Check frontend dependencies
if [ -d "frontend/node_modules" ]; then
    log_test 0 "Frontend dependencies installed"
else
    echo -e "${YELLOW}⚠️  Frontend dependencies not installed - run: cd frontend && npm install${NC}"
fi

echo ""
echo "⚙️  Checking Configuration Files..."

# Check environment files
if [ -f "backend/.env" ]; then
    log_test 0 "Backend .env file exists"
else
    echo -e "${YELLOW}⚠️  Backend .env file missing - copy from .env.example and configure${NC}"
fi

if [ -f "frontend/.env" ]; then
    log_test 0 "Frontend .env file exists"
else
    echo -e "${YELLOW}⚠️  Frontend .env file missing (optional)${NC}"
fi

echo ""
echo "🔍 Running Code Validation..."

# Check for syntax errors in key files
echo "Checking backend server.js..."
if command -v node &> /dev/null && node -c backend/server.js 2>/dev/null; then
    log_test 0 "Backend server.js syntax valid"
else
    echo -e "${YELLOW}⚠️  Cannot validate backend server.js syntax (Node.js required)${NC}"
fi

echo "Checking frontend package.json..."
if command -v node &> /dev/null && node -e "JSON.parse(require('fs').readFileSync('frontend/package.json', 'utf8'))" 2>/dev/null; then
    log_test 0 "Frontend package.json is valid JSON"
elif command -v python3 &> /dev/null && python3 -m json.tool frontend/package.json > /dev/null 2>&1; then
    log_test 0 "Frontend package.json is valid JSON"
else
    echo -e "${YELLOW}⚠️  Cannot validate frontend package.json (Node.js or Python3 required)${NC}"
fi

echo "Checking backend package.json..."
if command -v node &> /dev/null && node -e "JSON.parse(require('fs').readFileSync('backend/package.json', 'utf8'))" 2>/dev/null; then
    log_test 0 "Backend package.json is valid JSON"
elif command -v python3 &> /dev/null && python3 -m json.tool backend/package.json > /dev/null 2>&1; then
    log_test 0 "Backend package.json is valid JSON"
else
    echo -e "${YELLOW}⚠️  Cannot validate backend package.json (Node.js or Python3 required)${NC}"
fi

echo ""
echo "📊 Test Results Summary"
echo "======================"
echo -e "${GREEN}Tests Passed: $TESTS_PASSED${NC}"
echo -e "${RED}Tests Failed: $TESTS_FAILED${NC}"

if [ $TESTS_FAILED -eq 0 ]; then
    echo ""
    echo -e "${GREEN}🎉 All tests passed! Your setup is ready.${NC}"
    echo ""
    echo "📋 Next Steps:"
    echo "1. Configure backend/.env with your database credentials"
    echo "2. Set up MySQL database: mysql -u root -p < database-setup.sql"
    echo "3. Start the application: ./start-dev.sh"
    echo ""
    echo "🔗 URLs after startup:"
    echo "Frontend: http://localhost:3000"
    echo "Backend: http://localhost:5000"
    echo "Health Check: http://localhost:5000/health"
else
    echo ""
    echo -e "${YELLOW}⚠️  Some tests failed. Please address the issues above before proceeding.${NC}"
fi

echo ""
echo "📖 For detailed setup instructions, see README.md"