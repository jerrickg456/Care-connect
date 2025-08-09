const { testConnection, initializeTables } = require('./config/database');

async function initializeDatabase() {
  console.log('🏥 Initializing Hospital AI Voice Agent Database...');
  
  try {
    // Test database connection
    const isConnected = await testConnection();
    
    if (!isConnected) {
      console.error('❌ Database connection failed. Please check your configuration.');
      process.exit(1);
    }
    
    // Initialize tables
    await initializeTables();
    
    console.log('✅ Database initialization completed successfully!');
    console.log('🚀 You can now start the server with: npm start');
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    process.exit(1);
  }
}

// Run initialization if this file is executed directly
if (require.main === module) {
  initializeDatabase();
}

module.exports = { initializeDatabase };