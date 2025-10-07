const database = require('./database');

async function initializeDatabase() {
    try {
        console.log('Initializing database...');
        
        // Connect to database
        await database.connect();
        
        // Initialize schema
        await database.initializeDatabase();
        
        console.log('Database initialization completed successfully!');
        
        // Close connection
        await database.close();
        
        process.exit(0);
    } catch (error) {
        console.error('Database initialization failed:', error);
        process.exit(1);
    }
}

// Run initialization if this file is executed directly
if (require.main === module) {
    initializeDatabase();
}

module.exports = initializeDatabase; 