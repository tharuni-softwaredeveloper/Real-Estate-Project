-- Real Estate Platform Database Schema
-- This schema supports a comprehensive real estate platform with all required features

-- Enable foreign key constraints
PRAGMA foreign_keys = ON;

-- Users table - supports multiple user types
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    mobile VARCHAR(15) UNIQUE NOT NULL,
    user_type TEXT CHECK(user_type IN ('buyer', 'seller', 'broker', 'builder', 'admin')) NOT NULL,
    city VARCHAR(50),
    state VARCHAR(50),
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    profile_image VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User verification table
CREATE TABLE user_verifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    mobile_otp VARCHAR(6),
    mobile_otp_expires_at TIMESTAMP,
    email_verification_token VARCHAR(255),
    email_verified_at TIMESTAMP,
    documents_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Cities table
CREATE TABLE cities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    state VARCHAR(50) NOT NULL,
    country VARCHAR(50) DEFAULT 'India',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Localities table
CREATE TABLE localities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    city_id INTEGER NOT NULL,
    pincode VARCHAR(10),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE
);

-- Landmarks table
CREATE TABLE landmarks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    locality_id INTEGER NOT NULL,
    type TEXT CHECK(type IN ('school', 'hospital', 'market', 'metro', 'bus_stop', 'railway', 'airport', 'mall', 'park', 'other')) NOT NULL,
    distance_from_locality DECIMAL(5, 2), -- in km
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (locality_id) REFERENCES localities(id) ON DELETE CASCADE
);

-- Property types table
CREATE TABLE property_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(50) NOT NULL,
    category TEXT CHECK(category IN ('residential', 'commercial', 'agricultural', 'industrial')) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Amenities table
CREATE TABLE amenities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    category TEXT CHECK(category IN ('society', 'property', 'nearby')) NOT NULL,
    icon VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Properties table - main property listings
CREATE TABLE properties (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title VARCHAR(200) NOT NULL,
    property_for TEXT CHECK(property_for IN ('sale', 'rent', 'pg')) NOT NULL,
    property_type_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    locality_id INTEGER NOT NULL,
    project_id INTEGER,
    
    -- Property details
    bedrooms INTEGER,
    bathrooms INTEGER,
    balconies INTEGER,
    floor_number INTEGER,
    total_floors INTEGER,
    property_age VARCHAR(50),
    facing VARCHAR(20),
    built_up_area DECIMAL(10, 2),
    carpet_area DECIMAL(10, 2),
    super_built_up_area DECIMAL(10, 2),
    area_unit TEXT CHECK(area_unit IN ('sqft', 'sqmt', 'acres', 'sqyd')) DEFAULT 'sqft',
    possession_status TEXT CHECK(possession_status IN ('ready_to_move', 'under_construction', 'resale')) DEFAULT 'ready_to_move',
    furnishing_status TEXT CHECK(furnishing_status IN ('unfurnished', 'semi_furnished', 'fully_furnished')) DEFAULT 'unfurnished',
    
    -- Location details
    address TEXT NOT NULL,
    landmark VARCHAR(100),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    
    -- Pricing
    expected_price DECIMAL(15, 2),
    price_per_sqft DECIMAL(10, 2),
    negotiable BOOLEAN DEFAULT TRUE,
    maintenance_charge DECIMAL(10, 2),
    booking_amount DECIMAL(10, 2),
    currency VARCHAR(3) DEFAULT 'INR',
    
    -- Description
    description TEXT,
    highlights TEXT,
    
    -- Status and verification
    status TEXT CHECK(status IN ('active', 'inactive', 'sold', 'rented', 'under_offer')) DEFAULT 'active',
    is_verified BOOLEAN DEFAULT FALSE,
    is_featured BOOLEAN DEFAULT FALSE,
    is_premium BOOLEAN DEFAULT FALSE,
    
    -- Availability
    availability TEXT CHECK(availability IN ('immediate', 'within_15_days', 'within_30_days', 'specific_date')) DEFAULT 'immediate',
    available_from DATE,
    
    -- Stats
    views_count INTEGER DEFAULT 0,
    inquiries_count INTEGER DEFAULT 0,
    shortlisted_count INTEGER DEFAULT 0,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (property_type_id) REFERENCES property_types(id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (locality_id) REFERENCES localities(id),
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
);

-- Property amenities mapping
CREATE TABLE property_amenities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    property_id INTEGER NOT NULL,
    amenity_id INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
    FOREIGN KEY (amenity_id) REFERENCES amenities(id) ON DELETE CASCADE,
    UNIQUE(property_id, amenity_id)
);

-- Property media table
CREATE TABLE property_media (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    property_id INTEGER NOT NULL,
    media_type TEXT CHECK(media_type IN ('image', 'video', 'floor_plan', 'brochure', 'virtual_tour')) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    file_name VARCHAR(255),
    file_size INTEGER,
    mime_type VARCHAR(100),
    is_primary BOOLEAN DEFAULT FALSE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
);

-- Price breakup table
CREATE TABLE property_price_breakup (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    property_id INTEGER NOT NULL,
    component_name VARCHAR(100) NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
);

-- Inquiries/Leads table
CREATE TABLE inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    property_id INTEGER NOT NULL,
    buyer_id INTEGER NOT NULL,
    seller_id INTEGER NOT NULL,
    message TEXT,
    contact_time TEXT CHECK(contact_time IN ('morning', 'afternoon', 'evening', 'anytime')) DEFAULT 'anytime',
    is_loan_required BOOLEAN DEFAULT FALSE,
    status TEXT CHECK(status IN ('new', 'contacted', 'site_visit_scheduled', 'negotiating', 'converted', 'not_interested')) DEFAULT 'new',
    seller_notes TEXT,
    buyer_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
    FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Site visit requests
CREATE TABLE site_visits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    property_id INTEGER NOT NULL,
    buyer_id INTEGER NOT NULL,
    seller_id INTEGER NOT NULL,
    preferred_date DATE NOT NULL,
    preferred_time TEXT CHECK(preferred_time IN ('morning', 'afternoon', 'evening')) NOT NULL,
    message TEXT,
    status TEXT CHECK(status IN ('pending', 'confirmed', 'completed', 'cancelled')) DEFAULT 'pending',
    actual_date DATE,
    actual_time TIME,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
    FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Favorites/Shortlists
CREATE TABLE favorites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    property_id INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
    UNIQUE(user_id, property_id)
);

-- Saved searches
CREATE TABLE saved_searches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name VARCHAR(100) NOT NULL,
    filters TEXT NOT NULL, -- JSON stored as TEXT
    frequency TEXT CHECK(frequency IN ('instant', 'daily', 'weekly')) DEFAULT 'daily',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Projects table (for builders)
CREATE TABLE projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(200) NOT NULL,
    builder_id INTEGER NOT NULL,
    property_type_id INTEGER NOT NULL,
    locality_id INTEGER NOT NULL,
    
    -- Project details
    total_units INTEGER,
    total_towers INTEGER,
    total_area DECIMAL(10, 2),
    area_unit TEXT CHECK(area_unit IN ('acres', 'sqft', 'sqmt')) DEFAULT 'acres',
    launch_date DATE,
    possession_date DATE,
    rera_number VARCHAR(50),
    
    -- Location
    address TEXT NOT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    
    -- Description
    description TEXT,
    highlights TEXT,
    
    -- Status
    status TEXT CHECK(status IN ('planning', 'launched', 'under_construction', 'ready_to_move', 'completed')) DEFAULT 'planning',
    is_verified BOOLEAN DEFAULT FALSE,
    is_featured BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (builder_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (property_type_id) REFERENCES property_types(id),
    FOREIGN KEY (locality_id) REFERENCES localities(id)
);

-- Project units
CREATE TABLE project_units (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    unit_type VARCHAR(50) NOT NULL, -- 1BHK, 2BHK, etc.
    size_range VARCHAR(50), -- 850-950 sqft
    price_range VARCHAR(50), -- 1.2-1.5 Cr
    total_units INTEGER,
    available_units INTEGER,
    base_price DECIMAL(15, 2),
    price_per_sqft DECIMAL(10, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- Project amenities
CREATE TABLE project_amenities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    amenity_id INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (amenity_id) REFERENCES amenities(id) ON DELETE CASCADE,
    UNIQUE(project_id, amenity_id)
);

-- Brokers table
CREATE TABLE brokers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    firm_name VARCHAR(100) NOT NULL,
    rera_number VARCHAR(50),
    experience_years INTEGER,
    specialization TEXT, -- JSON stored as TEXT
    operating_areas TEXT, -- JSON stored as TEXT
    description TEXT,
    bio TEXT,
    services TEXT, -- JSON stored as TEXT
    working_hours TEXT,
    languages TEXT, -- JSON stored as TEXT
    locality_id INTEGER,
    profile_image VARCHAR(255),
    rating DECIMAL(3, 2) DEFAULT 0,
    total_reviews INTEGER DEFAULT 0,
    properties_count INTEGER DEFAULT 0,
    completed_deals INTEGER DEFAULT 0,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (locality_id) REFERENCES localities(id)
);

-- Reviews table
CREATE TABLE reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    property_id INTEGER,
    project_id INTEGER,
    broker_id INTEGER,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review TEXT,
    living_status TEXT CHECK(living_status IN ('currently_living', 'previously_lived', 'visited')) DEFAULT 'visited',
    aspects TEXT, -- JSON stored as TEXT
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (broker_id) REFERENCES brokers(id) ON DELETE CASCADE,
    CHECK ((property_id IS NOT NULL) OR (project_id IS NOT NULL) OR (broker_id IS NOT NULL))
);

-- Price trends table
CREATE TABLE price_trends (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    locality_id INTEGER NOT NULL,
    property_type_id INTEGER NOT NULL,
    date DATE NOT NULL, -- Changed from month_year to date
    avg_price_per_sqft DECIMAL(10, 2) NOT NULL,
    min_price_per_sqft DECIMAL(10, 2),
    max_price_per_sqft DECIMAL(10, 2),
    total_transactions INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (locality_id) REFERENCES localities(id) ON DELETE CASCADE,
    FOREIGN KEY (property_type_id) REFERENCES property_types(id) ON DELETE CASCADE,
    UNIQUE(locality_id, property_type_id, date)
);

-- Subscriptions/Packages table
CREATE TABLE subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    type TEXT CHECK(type IN ('listing', 'featured', 'premium')) NOT NULL,
    duration_days INTEGER NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    features TEXT, -- JSON stored as TEXT
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User subscriptions
CREATE TABLE user_subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    subscription_id INTEGER NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status TEXT CHECK(status IN ('active', 'expired', 'cancelled')) DEFAULT 'active',
    payment_status TEXT CHECK(payment_status IN ('pending', 'completed', 'failed')) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (subscription_id) REFERENCES subscriptions(id)
);

-- Notifications table
CREATE TABLE notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    type TEXT CHECK(type IN ('inquiry', 'site_visit', 'property_match', 'price_alert', 'system')) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    data TEXT, -- JSON stored as TEXT
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Property alerts
CREATE TABLE property_alerts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name VARCHAR(100) NOT NULL,
    filters TEXT NOT NULL, -- JSON stored as TEXT
    frequency TEXT CHECK(frequency IN ('instant', 'daily', 'weekly')) DEFAULT 'daily',
    is_active BOOLEAN DEFAULT TRUE,
    last_sent_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Notification settings table
CREATE TABLE notification_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    email_notifications BOOLEAN DEFAULT TRUE,
    sms_notifications BOOLEAN DEFAULT TRUE,
    push_notifications BOOLEAN DEFAULT TRUE,
    property_alerts BOOLEAN DEFAULT TRUE,
    price_drops BOOLEAN DEFAULT TRUE,
    new_properties BOOLEAN DEFAULT TRUE,
    inquiry_updates BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Review reports table
CREATE TABLE review_reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    review_id INTEGER NOT NULL,
    reported_by INTEGER NOT NULL,
    reason TEXT NOT NULL,
    description TEXT,
    status TEXT CHECK(status IN ('pending', 'resolved', 'dismissed')) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE,
    FOREIGN KEY (reported_by) REFERENCES users(id) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX idx_properties_user_id ON properties(user_id);
CREATE INDEX idx_properties_locality_id ON properties(locality_id);
CREATE INDEX idx_properties_status ON properties(status);
CREATE INDEX idx_properties_property_for ON properties(property_for);
CREATE INDEX idx_properties_created_at ON properties(created_at);
CREATE INDEX idx_properties_price ON properties(expected_price);
CREATE INDEX idx_properties_bedrooms ON properties(bedrooms);
CREATE INDEX idx_properties_verified ON properties(is_verified);

CREATE INDEX idx_inquiries_property_id ON inquiries(property_id);
CREATE INDEX idx_inquiries_buyer_id ON inquiries(buyer_id);
CREATE INDEX idx_inquiries_seller_id ON inquiries(seller_id);
CREATE INDEX idx_inquiries_status ON inquiries(status);

CREATE INDEX idx_favorites_user_id ON favorites(user_id);
CREATE INDEX idx_favorites_property_id ON favorites(property_id);

CREATE INDEX idx_reviews_property_id ON reviews(property_id);
CREATE INDEX idx_reviews_user_id ON reviews(user_id);
CREATE INDEX idx_reviews_rating ON reviews(rating);

CREATE INDEX idx_price_trends_locality_type ON price_trends(locality_id, property_type_id);
CREATE INDEX idx_price_trends_date ON price_trends(date);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);

-- Create triggers for updated_at timestamps
CREATE TRIGGER update_properties_timestamp 
    AFTER UPDATE ON properties
    BEGIN
        UPDATE properties SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

CREATE TRIGGER update_inquiries_timestamp 
    AFTER UPDATE ON inquiries
    BEGIN
        UPDATE inquiries SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

CREATE TRIGGER update_site_visits_timestamp 
    AFTER UPDATE ON site_visits
    BEGIN
        UPDATE site_visits SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

CREATE TRIGGER update_reviews_timestamp 
    AFTER UPDATE ON reviews
    BEGIN
        UPDATE reviews SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END; 