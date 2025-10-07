const database = require('./database');

async function seedDatabase() {
    try {
        console.log('Seeding database...');
        
        // Connect to database
        await database.connect();
        
        // Read and execute seed data
        const fs = require('fs');
        const path = require('path');
        const seedPath = path.join(__dirname, '../../database/seeds-simple.sql');
        
        if (!fs.existsSync(seedPath)) {
            throw new Error('Seed file not found');
        }

        const seedData = fs.readFileSync(seedPath, 'utf8');
        await database.exec(seedData);
        
        console.log('Database seeded successfully!');
        
        // Close connection
        await database.close();
        
        process.exit(0);
    } catch (error) {
        console.error('Database seeding failed:', error);
        process.exit(1);
    }
}

// Run seeding if this file is executed directly
if (require.main === module) {
    seedDatabase();
}

module.exports = seedDatabase; 