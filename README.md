# 🏠 Real Estate Platform API

A comprehensive backend API for a real estate platform similar to 99acres, built with Node.js, Express.js, and SQLite.

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Installation](#-installation)
- [Database Setup](#-database-setup)
- [API Documentation](#-api-documentation)
- [Authentication](#-authentication)
- [Usage Examples](#-usage-examples)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Contributing](#-contributing)

## ✨ Features

### 🔐 Authentication & Security
- JWT-based authentication
- Role-based access control (Buyer, Seller, Broker, Builder, Admin)
- Password hashing with bcrypt
- Input validation and sanitization
- Rate limiting and security headers

### 🏘️ Property Management
- Advanced property search with filters
- Property listings with media upload
- Favorites and comparisons
- Property verification system
- Price trend analysis

### 👥 User Management
- Multi-role user system
- Profile management
- User verification
- Activity tracking

### 🔍 Search & Discovery
- Location-based search
- Map integration
- Advanced filters
- Autocomplete suggestions
- Property alerts

### 💼 Lead Management
- Inquiry system
- Lead tracking
- Site visit scheduling
- Communication history

### 🏗️ Project Management
- Builder projects
- Project listings
- Price trends
- Unit management

### 👨‍💼 Broker Services
- Broker profiles
- Service listings
- Reviews and ratings
- Lead management

### ⭐ Reviews & Ratings
- Property reviews
- Broker reviews
- Review moderation
- Rating analytics

### 🔔 Notifications
- Real-time notifications
- Property alerts
- Email notifications
- Notification preferences

### 📊 Admin Dashboard
- User management
- Content moderation
- Analytics and reports
- System settings

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: SQLite
- **Authentication**: JWT
- **File Upload**: Multer + Sharp
- **Validation**: Joi
- **Security**: bcrypt, helmet, cors
- **Rate Limiting**: express-rate-limit

## 📁 Project Structure

```
Realestate/
├── database/
│   ├── schema.sql          # Database schema
│   └── seeds.sql           # Sample data
├── src/
│   ├── app.js              # Main application
│   ├── config/
│   │   ├── database.js     # Database configuration
│   │   └── initDatabase.js # Database initialization
│   ├── controllers/        # Business logic
│   ├── middleware/         # Custom middleware
│   ├── routes/            # API routes
│   └── utils/             # Helper functions
├── package.json
├── .env.example
└── README.md
```

## 🚀 Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Realestate
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment setup**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` file with your configuration:
   ```env
   PORT=3000
   JWT_SECRET=your_jwt_secret_key
   JWT_EXPIRES_IN=7d
   UPLOAD_PATH=./uploads
   MAX_FILE_SIZE=5242880
   ```

4. **Initialize database**
   ```bash
   npm run db:init
   npm run db:seed
   ```

5. **Start the server**
   ```bash
   npm start
   ```

   For development with auto-restart:
   ```bash
   npm run dev
   ```

## 🗄️ Database Setup

The application uses SQLite with a comprehensive schema covering:

- **Users**: Buyers, sellers, brokers, builders, admins
- **Properties**: Detailed property information with media
- **Projects**: Builder projects and units
- **Inquiries**: Lead management system
- **Reviews**: Property and broker reviews
- **Notifications**: User notifications and alerts
- **Content**: Cities, localities, property types, amenities

### Database Initialization

```bash
# Initialize database schema
npm run db:init

# Seed with sample data
npm run db:seed

# Reset database (drops and recreates)
npm run db:reset
```

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "mobile": "9876543210",
  "password": "password123",
  "userType": "buyer"
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Profile
```http
GET /auth/profile
Authorization: Bearer <token>
```

### Property Endpoints

#### Search Properties
```http
GET /properties/search?city=Mumbai&propertyFor=sale&bedrooms=2&budgetMin=5000000&budgetMax=10000000&page=1&limit=10
```

#### Get Property Details
```http
GET /properties/:id
```

#### Create Property
```http
POST /properties
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "propertyFor": "sale",
  "propertyType": "Apartment",
  "propertyDetails": {
    "bedrooms": 2,
    "bathrooms": 2,
    "builtUpArea": 1200
  },
  "location": {
    "city": "Mumbai",
    "locality": "Bandra West"
  },
  "pricing": {
    "expectedPrice": 7500000
  },
  "description": "Beautiful 2BHK apartment",
  "images": [file1, file2]
}
```

#### Add to Favorites
```http
POST /properties/:id/favorites
Authorization: Bearer <token>
```

### Search Endpoints

#### Location Suggestions
```http
GET /search/locations/suggest?query=ban&type=all
```

#### Map Search
```http
POST /search/map-search
Content-Type: application/json

{
  "bounds": {
    "northEast": {"lat": 19.076, "lng": 72.8777},
    "southWest": {"lat": 19.075, "lng": 72.8776}
  },
  "filters": {
    "propertyFor": "sale",
    "budgetMax": 10000000
  }
}
```

### Inquiry Endpoints

#### Send Inquiry
```http
POST /inquiries
Authorization: Bearer <token>
Content-Type: application/json

{
  "propertyId": 1,
  "message": "I am interested in this property",
  "contactTime": "evening",
  "isLoanRequired": true
}
```

#### Get My Inquiries
```http
GET /inquiries/my-inquiries
Authorization: Bearer <token>
```

### Project Endpoints

#### Get All Projects
```http
GET /projects?city=Mumbai&status=under_construction&page=1&limit=10
```

#### Create Project
```http
POST /projects
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "name": "Sunrise Towers",
  "description": "Luxury residential project",
  "propertyType": "Apartment",
  "city": "Mumbai",
  "locality": "Andheri West",
  "startingPrice": 5000000,
  "possessionDate": "2024-12-31"
}
```

### Broker Endpoints

#### Get All Brokers
```http
GET /brokers?city=Mumbai&verified=true&sortBy=rating&page=1&limit=10
```

#### Register as Broker
```http
POST /brokers/register
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "experienceYears": 5,
  "specializations": ["residential", "commercial"],
  "bio": "Experienced real estate broker",
  "city": "Mumbai",
  "locality": "Bandra West"
}
```

### Review Endpoints

#### Get Property Reviews
```http
GET /reviews/property/:propertyId?page=1&limit=10
```

#### Add Property Review
```http
POST /reviews/property/:propertyId
Authorization: Bearer <token>
Content-Type: application/json

{
  "rating": 5,
  "review": "Excellent property with great amenities"
}
```

### Notification Endpoints

#### Get Notifications
```http
GET /notifications?page=1&limit=20
Authorization: Bearer <token>
```

#### Create Property Alert
```http
POST /notifications/alerts
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "2BHK in Bandra",
  "propertyFor": "sale",
  "propertyType": "Apartment",
  "city": "Mumbai",
  "locality": "Bandra West",
  "minPrice": 5000000,
  "maxPrice": 10000000,
  "minArea": 1000,
  "maxArea": 1500,
  "bedrooms": 2
}
```

### Admin Endpoints

#### Get Dashboard Stats
```http
GET /admin/dashboard
Authorization: Bearer <admin_token>
```

#### Get All Users
```http
GET /admin/users?userType=buyer&verified=true&page=1&limit=20
Authorization: Bearer <admin_token>
```

#### Verify User
```http
PUT /admin/users/:id/verify
Authorization: Bearer <admin_token>
```

## 🔐 Authentication

### JWT Token
All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

### User Roles
- **buyer**: Can search properties, send inquiries, add favorites
- **seller**: Can list properties, manage inquiries
- **broker**: Can list properties, manage leads, provide services
- **builder**: Can create projects, manage units
- **admin**: Full system access

### Token Expiration
- Default: 7 days
- Configurable via `JWT_EXPIRES_IN` environment variable

## 💡 Usage Examples

### Complete Property Search Flow

1. **Search for properties**
   ```javascript
   const response = await fetch('/api/properties/search?city=Mumbai&propertyFor=sale&bedrooms=2');
   const properties = await response.json();
   ```

2. **Get property details**
   ```javascript
   const response = await fetch('/api/properties/1');
   const property = await response.json();
   ```

3. **Send inquiry**
   ```javascript
   const response = await fetch('/api/inquiries', {
     method: 'POST',
     headers: {
       'Content-Type': 'application/json',
       'Authorization': `Bearer ${token}`
     },
     body: JSON.stringify({
       propertyId: 1,
       message: 'I am interested in this property',
       contactTime: 'evening',
       isLoanRequired: true
     })
   });
   ```

4. **Add to favorites**
   ```javascript
   const response = await fetch('/api/properties/1/favorites', {
     method: 'POST',
     headers: {
       'Authorization': `Bearer ${token}`
     }
   });
   ```

### Admin Management Flow

1. **Get dashboard stats**
   ```javascript
   const response = await fetch('/api/admin/dashboard', {
     headers: {
       'Authorization': `Bearer ${adminToken}`
     }
   });
   ```

2. **Verify a property**
   ```javascript
   const response = await fetch('/api/admin/properties/1/verify', {
     method: 'PUT',
     headers: {
       'Authorization': `Bearer ${adminToken}`
     }
   });
   ```

## 🧪 Testing

### Using Postman Collection

1. Import the provided `RealEstate_API_Collection.json` into Postman
2. Set up environment variables:
   - `base_url`: `http://localhost:3000/api`
   - `auth_token`: Your JWT token after login

### Manual Testing

```bash
# Test health check
curl http://localhost:3000/api/health

# Test authentication
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'

# Test property search
curl "http://localhost:3000/api/properties/search?city=Mumbai&propertyFor=sale"
```

## 🚀 Deployment

### Environment Variables
```env
NODE_ENV=production
PORT=3000
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880
```

### Production Setup

1. **Install dependencies**
   ```bash
   npm install --production
   ```

2. **Set up environment**
   ```bash
   cp .env.example .env
   # Edit .env with production values
   ```

3. **Initialize database**
   ```bash
   npm run db:init
   npm run db:seed
   ```

4. **Start application**
   ```bash
   npm start
   ```

### Using PM2
```bash
npm install -g pm2
pm2 start src/app.js --name "real-estate-api"
pm2 save
pm2 startup
```

## 📊 API Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    // Response data
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": {
    "code": "ERROR_CODE",
    "details": "Additional error details"
  }
}
```

### Pagination Format
```json
{
  "success": true,
  "data": {
    "items": [],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "pages": 5,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

## 🔧 Configuration

### File Upload
- **Max file size**: 5MB (configurable)
- **Supported formats**: JPG, PNG, PDF, DOC
- **Upload path**: `./uploads` (configurable)
- **Image processing**: Automatic resizing and optimization

### Rate Limiting
- **Window**: 15 minutes
- **Max requests**: 100 per window
- **Headers**: X-RateLimit-* headers included

### Security
- **CORS**: Configured for web applications
- **Helmet**: Security headers enabled
- **Input validation**: Joi schemas for all endpoints
- **SQL injection**: Parameterized queries

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the API documentation
- Review the Postman collection for examples

## 🔄 Changelog

### v1.0.0
- Initial release
- Complete API implementation
- Authentication system
- Property management
- Search functionality
- Admin dashboard
- Documentation and examples 
