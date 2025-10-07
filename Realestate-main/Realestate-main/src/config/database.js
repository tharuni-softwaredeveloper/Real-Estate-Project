const sqlite3 = require('sqlite3').verbose();
const path = require('path');
require('dotenv').config();

class Database {
    constructor() {
        this.dbPath = process.env.DB_PATH || './database/realestate.db';
        this.db = null;
    }

    // Initialize database connection
    async connect() {
        return new Promise((resolve, reject) => {
            // Ensure database directory exists
            const dbDir = path.dirname(this.dbPath);
            const fs = require('fs');
            if (!fs.existsSync(dbDir)) {
                fs.mkdirSync(dbDir, { recursive: true });
            }

            this.db = new sqlite3.Database(this.dbPath, (err) => {
                if (err) {
                    console.error('Error opening database:', err.message);
                    reject(err);
                } else {
                    console.log('Connected to SQLite database');
                    this.enableForeignKeys();
                    resolve();
                }
            });
        });
    }

    // Enable foreign key constraints
    enableForeignKeys() {
        this.db.run('PRAGMA foreign_keys = ON');
    }

    // Close database connection
    async close() {
        return new Promise((resolve, reject) => {
            if (this.db) {
                this.db.close((err) => {
                    if (err) {
                        console.error('Error closing database:', err.message);
                        reject(err);
                    } else {
                        console.log('Database connection closed');
                        resolve();
                    }
                });
            } else {
                resolve();
            }
        });
    }

    // Execute a query with parameters
    async run(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.run(sql, params, function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({
                        id: this.lastID,
                        changes: this.changes
                    });
                }
            });
        });
    }

    // Get a single row
    async get(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.get(sql, params, (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row);
                }
            });
        });
    }

    // Get multiple rows
    async all(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.all(sql, params, (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    // Execute multiple statements
    async exec(sql) {
        return new Promise((resolve, reject) => {
            this.db.exec(sql, (err) => {
                if (err) {
                    reject(err);
                } else {
                    resolve();
                }
            });
        });
    }

    // Begin transaction
    async beginTransaction() {
        return this.run('BEGIN TRANSACTION');
    }

    // Commit transaction
    async commit() {
        return this.run('COMMIT');
    }

    // Rollback transaction
    async rollback() {
        return this.run('ROLLBACK');
    }

    // Check if table exists
    async tableExists(tableName) {
        const sql = `
            SELECT name FROM sqlite_master 
            WHERE type='table' AND name=?
        `;
        const result = await this.get(sql, [tableName]);
        return !!result;
    }

    // Get table schema
    async getTableSchema(tableName) {
        const sql = `PRAGMA table_info(${tableName})`;
        return this.all(sql);
    }

    // Initialize database with schema
    async initializeDatabase() {
        try {
            const fs = require('fs');
            const schemaPath = path.join(__dirname, '../../database/schema.sql');
            
            if (!fs.existsSync(schemaPath)) {
                throw new Error('Schema file not found');
            }

            const schema = fs.readFileSync(schemaPath, 'utf8');
            await this.exec(schema);
            console.log('Database schema initialized successfully');
        } catch (error) {
            console.error('Error initializing database:', error);
            throw error;
        }
    }

    // Health check
    async healthCheck() {
        try {
            await this.get('SELECT 1 as health');
            return true;
        } catch (error) {
            console.error('Database health check failed:', error);
            return false;
        }
    }
}

// Create singleton instance
const database = new Database();

module.exports = database; 