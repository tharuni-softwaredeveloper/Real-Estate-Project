/* Seed Data for Real Estate Platform */
/* This file contains sample data to populate the database */

/* Insert Cities */
INSERT INTO cities (name, state, country) VALUES
('Mumbai', 'Maharashtra', 'India'),
('Delhi', 'Delhi', 'India'),
('Bangalore', 'Karnataka', 'India'),
('Hyderabad', 'Telangana', 'India'),
('Chennai', 'Tamil Nadu', 'India'),
('Pune', 'Maharashtra', 'India'),
('Kolkata', 'West Bengal', 'India'),
('Ahmedabad', 'Gujarat', 'India'),
('Noida', 'Uttar Pradesh', 'India'),
('Gurgaon', 'Haryana', 'India');

/* Insert Localities for Mumbai */
INSERT INTO localities (name, city_id, pincode, latitude, longitude) VALUES
('Andheri West', 1, '400058', 19.1352, 72.8294),
('Andheri East', 1, '400069', 19.1197, 72.8464),
('Bandra West', 1, '400050', 19.0596, 72.8295),
('Bandra East', 1, '400051', 19.0596, 72.8295),
('Worli', 1, '400018', 19.0176, 72.8138),
('Powai', 1, '400076', 19.1197, 72.9064),
('Juhu', 1, '400049', 19.0996, 72.8295),
('Vashi', 1, '400703', 19.0760, 72.9987),
('Thane West', 1, '400601', 19.2183, 72.9781),
('Navi Mumbai', 1, '400614', 19.0330, 73.0297);

/* Insert Localities for Delhi */
INSERT INTO localities (name, city_id, pincode, latitude, longitude) VALUES
('Connaught Place', 2, '110001', 28.6315, 77.2167),
('South Extension', 2, '110049', 28.5689, 77.2090),
('Greater Kailash', 2, '110048', 28.5478, 77.2456),
('Dwarka', 2, '110075', 28.5642, 77.0645),
('Rohini', 2, '110085', 28.7434, 77.0677),
('Pitampura', 2, '110034', 28.6980, 77.1215),
('Janakpuri', 2, '110058', 28.6295, 77.0811),
('Rajouri Garden', 2, '110027', 28.6478, 77.1215),
('Lajpat Nagar', 2, '110024', 28.5675, 77.2431),
('Hauz Khas', 2, '110016', 28.5478, 77.2066);

/* Insert Localities for Bangalore */
INSERT INTO localities (name, city_id, pincode, latitude, longitude) VALUES
('Koramangala', 3, '560034', 12.9352, 77.6245),
('Indiranagar', 3, '560038', 12.9789, 77.6408),
('Whitefield', 3, '560066', 12.9692, 77.7499),
('Electronic City', 3, '560100', 12.8458, 77.6658),
('Marathahalli', 3, '560037', 12.9587, 77.6995),
('HSR Layout', 3, '560102', 12.9141, 77.6386),
('JP Nagar', 3, '560078', 12.9067, 77.5858),
('Bannerghatta Road', 3, '560076', 12.8876, 77.5970),
('Sarjapur Road', 3, '560035', 12.9141, 77.6386),
('Bellandur', 3, '560103', 12.9352, 77.6745);

/* Insert Property Types */
INSERT INTO property_types (name, category, description) VALUES
/* Residential */
('Apartment', 'residential', 'Multi-story residential units in a building'),
('Villa', 'residential', 'Independent house with garden'),
('Independent House', 'residential', 'Standalone residential property'),
('Plot', 'residential', 'Empty land for residential construction'),
('Penthouse', 'residential', 'Luxury apartment on top floor'),
('Studio Apartment', 'residential', 'Single room apartment with kitchen'),
('Row House', 'residential', 'Attached houses in a row'),
('Farm House', 'residential', 'Rural residential property with land'),

/* Commercial */
('Office Space', 'commercial', 'Commercial office space'),
('Shop', 'commercial', 'Retail shop space'),
('Warehouse', 'commercial', 'Storage and logistics space'),
('Showroom', 'commercial', 'Display and sales space'),
('Restaurant', 'commercial', 'Food service establishment'),
('Hotel', 'commercial', 'Accommodation business'),
('Industrial Shed', 'industrial', 'Industrial workspace'),
('Agricultural Land', 'agricultural', 'Farming land');

/* Insert Amenities */
INSERT INTO amenities (name, category, icon) VALUES
/* Society Amenities */
('Gym', 'society', 'gym'),
('Swimming Pool', 'society', 'pool'),
('Club House', 'society', 'clubhouse'),
('24x7 Security', 'society', 'security'),
('Power Backup', 'society', 'power'),
('Parking', 'society', 'parking'),
('Garden', 'society', 'garden'),
('Children Play Area', 'society', 'playground'),
('Lift', 'society', 'lift'),
('Water Supply', 'society', 'water'),

/* Property Amenities */
('Modular Kitchen', 'property', 'kitchen'),
('Air Conditioner', 'property', 'ac'),
('Wardrobe', 'property', 'wardrobe'),
('Intercom', 'property', 'intercom'),
('Balcony', 'property', 'balcony'),
('Servant Quarter', 'property', 'servant'),
('Study Room', 'property', 'study'),
('Pooja Room', 'property', 'pooja'),
('Store Room', 'property', 'store'),
('Car Parking', 'property', 'car-parking'),

/* Nearby Facilities */
('School', 'nearby', 'school'),
('Hospital', 'nearby', 'hospital'),
('Market', 'nearby', 'market'),
('Metro Station', 'nearby', 'metro'),
('Bus Stop', 'nearby', 'bus'),
('Railway Station', 'nearby', 'train'),
('Airport', 'nearby', 'airport'),
('Mall', 'nearby', 'mall'),
('Park', 'nearby', 'park'),
('Bank', 'nearby', 'bank');

/* Insert Landmarks */
INSERT INTO landmarks (name, locality_id, type, distance_from_locality) VALUES
/* Mumbai Landmarks */
('Lokhandwala Complex', 1, 'market', 0.5),
('D-Mart Andheri', 1, 'market', 0.3),
('DPS International School', 1, 'school', 0.5),
('Kokilaben Hospital', 1, 'hospital', 1.0),
('Andheri Metro Station', 1, 'metro', 1.5),
('Fun Republic Mall', 2, 'mall', 0.8),
('Phoenix MarketCity', 2, 'mall', 1.2),
('Bandra Kurla Complex', 4, 'market', 2.0),
('Juhu Beach', 7, 'park', 0.2),
('Vashi Station', 8, 'railway', 0.5);

/* Delhi Landmarks */
('Connaught Place Market', 11, 'market', 0.1),
('Delhi Metro Station', 11, 'metro', 0.3),
('AIIMS Delhi', 12, 'hospital', 1.5),
('DPS RK Puram', 13, 'school', 0.8),
('Dwarka Sector 21 Metro', 14, 'metro', 0.5),
('Rohini Sector 3 Market', 15, 'market', 0.7),
('Janakpuri District Centre', 17, 'market', 0.4),
('Rajouri Garden Metro', 18, 'metro', 0.6),
('Lajpat Nagar Central Market', 19, 'market', 0.3),
('Hauz Khas Fort', 20, 'park', 0.2);

/* Bangalore Landmarks */
('Koramangala Forum Mall', 21, 'mall', 0.8),
('Indiranagar Metro Station', 22, 'metro', 0.5),
('Whitefield IT Park', 23, 'market', 1.0),
('Electronic City Metro', 24, 'metro', 0.7),
('Marathahalli Bridge', 25, 'market', 0.3),
('HSR Layout Market', 26, 'market', 0.4),
('JP Nagar Metro', 27, 'metro', 0.6),
('Bannerghatta Biological Park', 28, 'park', 2.0),
('Sarjapur Road Junction', 29, 'market', 0.2),
('Bellandur Lake', 30, 'park', 0.8);

/* Insert Sample Users */
INSERT INTO users (name, email, password_hash, mobile, user_type, city, state, is_verified) VALUES
/* Admin User */
('Admin User', 'admin@realestate.com', '$2b$10$rQZ8K9mN2pL5vX7wY3hJ6k', '+919876543210', 'admin', 'Mumbai', 'Maharashtra', TRUE),

/* Buyers */
('John Doe', 'john@example.com', '$2b$10$rQZ8K9mN2pL5vX7wY3hJ6k', '+919876543211', 'buyer', 'Mumbai', 'Maharashtra', TRUE),
('Jane Smith', 'jane@example.com', '$2b$10$rQZ8K9mN2pL5vX7wY3hJ6k', '+919876543212', 'buyer', 'Delhi', 'Delhi', TRUE),
('Mike Johnson', 'mike@example.com', '$2b$10$rQZ8K9mN2pL5vX7wY3hJ6k', '+919876543213', 'buyer', 'Bangalore', 'Karnataka', TRUE),

/* Sellers */
('Sarah Wilson', 'sarah@example.com', '$2b$10$rQZ8K9mN2pL5vX7wY3hJ6k', '+919876543214', 'seller', 'Mumbai', 'Maharashtra', TRUE),
('David Brown', 'david@example.com', '$2b$10$rQZ8K9mN2pL5vX7wY3hJ6k', '+919876543215', 'seller', 'Delhi', 'Delhi', TRUE),
('Lisa Davis', 'lisa@example.com', '$2b$10$rQZ8K9mN2pL5vX7wY3hJ6k', '+919876543216', 'seller', 'Bangalore', 'Karnataka', TRUE),

/* Brokers */
('Rajesh Kumar', 'rajesh@example.com', '$2b$10$rQZ8K9mN2pL5vX7wY3hJ6k', '+919876543217', 'broker', 'Mumbai', 'Maharashtra', TRUE),
('Priya Sharma', 'priya@example.com', '$2b$10$rQZ8K9mN2pL5vX7wY3hJ6k', '+919876543218', 'broker', 'Delhi', 'Delhi', TRUE),
('Amit Patel', 'amit@example.com', '$2b$10$rQZ8K9mN2pL5vX7wY3hJ6k', '+919876543219', 'broker', 'Bangalore', 'Karnataka', TRUE),

/* Builders */
('ABC Developers', 'abc@developers.com', '$2b$10$rQZ8K9mN2pL5vX7wY3hJ6k', '+919876543220', 'builder', 'Mumbai', 'Maharashtra', TRUE),
('XYZ Constructions', 'xyz@constructions.com', '$2b$10$rQZ8K9mN2pL5vX7wY3hJ6k', '+919876543221', 'builder', 'Delhi', 'Delhi', TRUE),
('PQR Builders', 'pqr@builders.com', '$2b$10$rQZ8K9mN2pL5vX7wY3hJ6k', '+919876543222', 'builder', 'Bangalore', 'Karnataka', TRUE);

/* Insert Sample Properties */
INSERT INTO properties (
    title, property_for, property_type_id, user_id, locality_id,
    bedrooms, bathrooms, balconies, floor_number, total_floors,
    property_age, facing, built_up_area, carpet_area, area_unit,
    possession_status, furnishing_status, address, landmark,
    latitude, longitude, expected_price, price_per_sqft, negotiable,
    maintenance_charge, booking_amount, description, highlights,
    status, is_verified, is_featured, availability
) VALUES
/* Mumbai Properties */
('3 BHK Apartment in Andheri West', 'sale', 1, 5, 1, 3, 2, 2, 5, 12, '5-10 years', 'East', 1500, 1200, 'sqft', 'ready_to_move', 'semi_furnished', 'Sunshine Heights, Andheri West', 'Near Lokhandwala Complex', 19.1352, 72.8294, 25000000, 16667, TRUE, 5000, 100000, 'Beautiful 3BHK apartment with modern amenities and great connectivity', 'Ready to move, Good location, All amenities', 'active', TRUE, TRUE, 'immediate'),

('2 BHK Apartment for Rent in Bandra West', 'rent', 1, 5, 3, 2, 2, 1, 8, 15, '2-5 years', 'North', 1200, 1000, 'sqft', 'ready_to_move', 'fully_furnished', 'Bandra Heights, Bandra West', 'Near Bandra Station', 19.0596, 72.8295, 45000, 37.5, TRUE, 3000, 50000, 'Fully furnished 2BHK with sea view', 'Sea view, Fully furnished, Prime location', 'active', TRUE, FALSE, 'immediate'),

('4 BHK Villa in Powai', 'sale', 2, 6, 6, 4, 3, 3, 1, 2, '1-2 years', 'South', 3500, 3000, 'sqft', 'ready_to_move', 'unfurnished', 'Powai Lake View, Powai', 'Near IIT Bombay', 19.1197, 72.9064, 85000000, 28333, TRUE, 8000, 200000, 'Luxury villa with lake view', 'Lake view, Private garden, Luxury amenities', 'active', TRUE, TRUE, 'immediate'),

/* Delhi Properties */
('3 BHK Apartment in South Extension', 'sale', 1, 6, 12, 3, 2, 2, 6, 12, '3-7 years', 'East', 1400, 1150, 'sqft', 'ready_to_move', 'semi_furnished', 'South Extension Heights, South Extension', 'Near South Extension Market', 28.5689, 77.2090, 18000000, 15652, TRUE, 4000, 80000, 'Well-maintained apartment in prime location', 'Prime location, Good connectivity, All amenities', 'active', TRUE, FALSE, 'immediate'),

('2 BHK Apartment for Rent in Greater Kailash', 'rent', 1, 7, 13, 2, 2, 1, 4, 10, '5-10 years', 'North', 1100, 900, 'sqft', 'ready_to_move', 'fully_furnished', 'GK Enclave, Greater Kailash', 'Near GK Market', 28.5478, 77.2456, 35000, 38.89, TRUE, 2500, 40000, 'Fully furnished apartment in GK', 'Fully furnished, Good location, All amenities', 'active', TRUE, FALSE, 'immediate'),

/* Bangalore Properties */
('3 BHK Apartment in Koramangala', 'sale', 1, 7, 21, 3, 2, 2, 7, 15, '2-5 years', 'East', 1600, 1300, 'sqft', 'ready_to_move', 'semi_furnished', 'Koramangala Heights, Koramangala', 'Near Forum Mall', 12.9352, 77.6245, 12000000, 9231, TRUE, 3500, 60000, 'Modern apartment in IT hub', 'IT hub location, Modern amenities, Good connectivity', 'active', TRUE, TRUE, 'immediate'),

('2 BHK Apartment for Rent in Indiranagar', 'rent', 1, 5, 22, 2, 2, 1, 5, 12, '3-7 years', 'North', 1200, 1000, 'sqft', 'ready_to_move', 'fully_furnished', 'Indiranagar Residency, Indiranagar', 'Near Metro Station', 12.9789, 77.6408, 40000, 40, TRUE, 3000, 50000, 'Fully furnished apartment near metro', 'Near metro, Fully furnished, Good location', 'active', TRUE, FALSE, 'immediate'),

('4 BHK Villa in Whitefield', 'sale', 2, 6, 23, 4, 3, 3, 1, 2, '1-2 years', 'South', 4000, 3500, 'sqft', 'ready_to_move', 'unfurnished', 'Whitefield Villa, Whitefield', 'Near IT Park', 12.9692, 77.7499, 45000000, 12857, TRUE, 6000, 150000, 'Luxury villa in IT corridor', 'IT corridor, Luxury amenities, Private garden', 'active', TRUE, TRUE, 'immediate');

/* Insert Property Amenities */
INSERT INTO property_amenities (property_id, amenity_id) VALUES
/* Property 1 amenities */
(1, 1), (1, 2), (1, 3), (1, 4), (1, 5), (1, 6), (1, 11), (1, 12), (1, 13), (1, 14),
/* Property 2 amenities */
(2, 1), (2, 2), (2, 4), (2, 6), (2, 11), (2, 12), (2, 13), (2, 14), (2, 15),
/* Property 3 amenities */
(3, 1), (3, 2), (3, 3), (3, 4), (3, 5), (3, 6), (3, 7), (3, 8), (3, 11), (3, 12), (3, 13), (3, 14), (3, 15), (3, 16),
/* Property 4 amenities */
(4, 1), (4, 2), (4, 4), (4, 6), (4, 11), (4, 12), (4, 13), (4, 14),
/* Property 5 amenities */
(5, 1), (5, 2), (5, 4), (5, 6), (5, 11), (5, 12), (5, 13), (5, 14), (5, 15),
/* Property 6 amenities */
(6, 1), (6, 2), (6, 3), (6, 4), (6, 5), (6, 6), (6, 11), (6, 12), (6, 13), (6, 14),
/* Property 7 amenities */
(7, 1), (7, 2), (7, 4), (7, 6), (7, 11), (7, 12), (7, 13), (7, 14), (7, 15),
/* Property 8 amenities */
(8, 1), (8, 2), (8, 3), (8, 4), (8, 5), (8, 6), (8, 7), (8, 8), (8, 11), (8, 12), (8, 13), (8, 14), (8, 15), (8, 16);

/* Insert Brokers */
INSERT INTO brokers (user_id, firm_name, rera_number, experience_years, specialization, operating_areas, description, bio, services, working_hours, languages, locality_id, profile_image, rating, total_reviews, properties_count, completed_deals, is_verified) VALUES
(8, 'Rajesh Realty', 'A51800012345', 8, '["residential", "commercial"]', '["Mumbai", "Thane"]', 'Leading real estate consultancy with 8 years of experience', 'Experienced real estate professional specializing in residential and commercial properties across Mumbai and Thane', '["Property buying", "Property selling", "Rental services", "Legal assistance"]', '9:00 AM - 7:00 PM', '["English", "Hindi", "Marathi"]', 1, 'rajesh-profile.jpg', 4.5, 25, 15, 45, TRUE),
(9, 'Priya Properties', 'A51800012346', 12, '["residential"]', '["Delhi", "Noida", "Gurgaon"]', 'Specialized in residential properties across NCR', 'Dedicated real estate consultant with 12 years of experience in residential properties across Delhi NCR', '["Property buying", "Property selling", "Rental services", "Home loans"]', '10:00 AM - 8:00 PM', '["English", "Hindi", "Punjabi"]', 12, 'priya-profile.jpg', 4.8, 35, 22, 78, TRUE),
(10, 'Amit Associates', 'A51800012347', 6, '["residential", "commercial", "industrial"]', '["Bangalore", "Mysore"]', 'Full-service real estate consultancy', 'Full-service real estate consultancy covering residential, commercial, and industrial properties', '["Property buying", "Property selling", "Rental services", "Commercial leasing", "Industrial properties"]', '9:30 AM - 6:30 PM', '["English", "Hindi", "Kannada"]', 21, 'amit-profile.jpg', 4.2, 18, 12, 32, TRUE),
(1, 'Admin Realty', 'A51800000001', 15, '["residential", "commercial"]', '["Mumbai"]', 'Admin as broker for test coverage', 'Admin broker bio', '["All services"]', '9:00 AM - 6:00 PM', '["English"]', 1, 'admin-profile.jpg', 5.0, 1, 1, 1, TRUE);

/* Insert Projects */
INSERT INTO projects (name, builder_id, property_type_id, locality_id, total_units, total_towers, total_area, area_unit, launch_date, possession_date, rera_number, address, latitude, longitude, description, highlights, status, is_verified, is_featured) VALUES
('Sunshine Heights Phase 2', 11, 1, 1, 500, 4, 10, 'acres', '2024-01-01', '2027-12-31', 'P51800028789', 'Off Western Express Highway, Andheri West', 19.1352, 72.8294, 'Premium residential project with world-class amenities', 'RERA Approved, Home Loan Approved, Premium amenities', 'under_construction', TRUE, TRUE),
('Delhi Greens', 12, 1, 12, 300, 3, 8, 'acres', '2024-03-01', '2026-12-31', 'P51800028790', 'South Extension, Delhi', 28.5689, 77.2090, 'Green residential project with sustainable features', 'Green Building, Sustainable features, Modern amenities', 'launched', TRUE, FALSE),
('Bangalore Tech Park', 13, 1, 23, 400, 5, 12, 'acres', '2024-02-01', '2027-06-30', 'P51800028791', 'Whitefield, Bangalore', 12.9692, 77.7499, 'Tech-focused residential project near IT corridor', 'Near IT Park, Tech amenities, Modern design', 'under_construction', TRUE, TRUE);

/* Insert Project Units */
INSERT INTO project_units (project_id, unit_type, size_range, price_range, total_units, available_units, base_price, price_per_sqft) VALUES
(1, '2 BHK', '850-950 sqft', '1.2-1.5 Cr', 200, 120, 12000000, 14118),
(1, '3 BHK', '1200-1500 sqft', '2-2.5 Cr', 200, 80, 20000000, 16667),
(1, '4 BHK', '1800-2200 sqft', '3-3.8 Cr', 100, 50, 30000000, 16667),
(2, '2 BHK', '900-1100 sqft', '1.5-1.8 Cr', 150, 90, 15000000, 15000),
(2, '3 BHK', '1300-1600 sqft', '2.2-2.8 Cr', 100, 60, 22000000, 16000),
(2, '4 BHK', '2000-2500 sqft', '3.5-4.2 Cr', 50, 30, 35000000, 17500),
(3, '2 BHK', '1000-1200 sqft', '1.8-2.2 Cr', 200, 120, 18000000, 16364),
(3, '3 BHK', '1400-1800 sqft', '2.5-3.2 Cr', 150, 90, 25000000, 15625),
(3, '4 BHK', '2200-2800 sqft', '4-5 Cr', 50, 25, 40000000, 18182);

/* Insert Price Trends */
INSERT INTO price_trends (locality_id, property_type_id, month_year, avg_price_per_sqft, min_price_per_sqft, max_price_per_sqft, total_transactions) VALUES
/* Mumbai Andheri West trends */
(1, 1, '2024-01-01', 16000, 15000, 18000, 45),
(1, 1, '2024-02-01', 16500, 15500, 18500, 52),
(1, 1, '2024-03-01', 17000, 16000, 19000, 48),
(1, 1, '2024-04-01', 17500, 16500, 19500, 55),
(1, 1, '2024-05-01', 18000, 17000, 20000, 62),
(1, 1, '2024-06-01', 18500, 17500, 20500, 58),

/* Delhi South Extension trends */
(12, 1, '2024-01-01', 15000, 14000, 17000, 38),
(12, 1, '2024-02-01', 15500, 14500, 17500, 42),
(12, 1, '2024-03-01', 16000, 15000, 18000, 45),
(12, 1, '2024-04-01', 16500, 15500, 18500, 48),
(12, 1, '2024-05-01', 17000, 16000, 19000, 52),
(12, 1, '2024-06-01', 17500, 16500, 19500, 55),

/* Bangalore Koramangala trends */
(21, 1, '2024-01-01', 9000, 8500, 10000, 65),
(21, 1, '2024-02-01', 9200, 8700, 10200, 68),
(21, 1, '2024-03-01', 9400, 8900, 10400, 72),
(21, 1, '2024-04-01', 9600, 9100, 10600, 75),
(21, 1, '2024-05-01', 9800, 9300, 10800, 78),
(21, 1, '2024-06-01', 10000, 9500, 11000, 82);

/* Insert Subscriptions */
INSERT INTO subscriptions (name, type, duration_days, price, features) VALUES
('Basic Listing', 'listing', 30, 999, '["Basic listing", "5 photos", "Standard support"]'),
('Premium Listing', 'listing', 30, 1999, '["Premium listing", "15 photos", "Priority support", "Featured placement"]'),
('Featured Listing', 'featured', 30, 2999, '["Featured listing", "Unlimited photos", "Priority support", "Top placement", "Analytics"]'),
('Premium Membership', 'premium', 365, 9999, '["All features", "Unlimited listings", "Priority support", "Advanced analytics", "Lead management"]');

/* Insert Sample Inquiries */
INSERT INTO inquiries (property_id, buyer_id, seller_id, message, contact_time, is_loan_required, status) VALUES
(1, 2, 5, 'Interested in this property. Please share more details about the maintenance charges and parking.', 'evening', TRUE, 'new'),
(1, 3, 5, 'Would like to schedule a site visit this weekend. Is the property still available?', 'morning', FALSE, 'new'),
(2, 2, 5, 'Interested in renting this property. What is the security deposit amount?', 'afternoon', FALSE, 'contacted'),
(3, 3, 6, 'Beautiful villa! Is the price negotiable? Also, what about the maintenance charges?', 'evening', TRUE, 'negotiating');

/* Insert Sample Favorites */
INSERT INTO favorites (user_id, property_id) VALUES
(2, 1), (2, 3), (2, 6),
(3, 2), (3, 4), (3, 7),
(4, 1), (4, 5), (4, 8);

/* Insert Sample Reviews */
INSERT INTO reviews (user_id, property_id, rating, review, living_status, aspects) VALUES
(2, 1, 4, 'Great property with all amenities. Good location and connectivity.', 'visited', '{"location": 5, "amenities": 4, "connectivity": 4, "maintenance": 3}'),
(3, 2, 5, 'Excellent apartment with sea view. Fully furnished and ready to move.', 'currently_living', '{"location": 5, "amenities": 5, "connectivity": 5, "maintenance": 4}'),
(4, 3, 4, 'Beautiful villa with lake view. Spacious and well-maintained.', 'visited', '{"location": 5, "amenities": 4, "connectivity": 3, "maintenance": 4}'),
(2, 4, 3, 'Good apartment but maintenance could be better.', 'previously_lived', '{"location": 4, "amenities": 3, "connectivity": 4, "maintenance": 2}');

/* Insert Sample Notifications */
INSERT INTO notifications (user_id, type, title, message, data) VALUES
(2, 'inquiry', 'New Property Inquiry', 'You have received a new inquiry for your property in Andheri West', '{"propertyId": 1, "inquiryId": 1}'),
(5, 'inquiry', 'Property Inquiry Received', 'Someone is interested in your property. Check the inquiry details.', '{"propertyId": 1, "inquiryId": 1}'),
(3, 'property_match', 'New Property Match', 'A new property matching your search criteria is available', '{"propertyId": 6, "searchId": 1}'),
(2, 'price_alert', 'Price Drop Alert', 'Property price has dropped in your saved search area', '{"propertyId": 1, "oldPrice": 26000000, "newPrice": 25000000}'),
(1, 'system', 'Welcome', 'Welcome to the platform, Admin!', '{"info": "test"}');

/* Insert Sample Property Alerts */
INSERT INTO property_alerts (user_id, name, filters, frequency) VALUES
(2, '3 BHK in Andheri', '{"propertyFor": "sale", "propertyType": "apartment", "city": "Mumbai", "localities": ["Andheri West", "Andheri East"], "bedrooms": ["3"], "budgetMax": 30000000}', 'daily'),
(3, '2 BHK for Rent in Delhi', '{"propertyFor": "rent", "propertyType": "apartment", "city": "Delhi", "localities": ["South Extension", "Greater Kailash"], "bedrooms": ["2"], "budgetMax": 50000}', 'weekly'),
(4, 'Villa in Bangalore', '{"propertyFor": "sale", "propertyType": "villa", "city": "Bangalore", "localities": ["Whitefield", "Sarjapur Road"], "bedrooms": ["4"], "budgetMax": 50000000}', 'daily');

/* Insert a property for project_id 1 and broker_id 1 */
INSERT INTO properties (
    title, property_for, property_type_id, user_id, locality_id, project_id,
    bedrooms, bathrooms, balconies, floor_number, total_floors,
    property_age, facing, built_up_area, carpet_area, area_unit,
    possession_status, furnishing_status, address, landmark,
    latitude, longitude, expected_price, price_per_sqft, negotiable,
    maintenance_charge, booking_amount, description, highlights,
    status, is_verified, is_featured, availability
) VALUES
('Test Property for Project 1', 'sale', 1, 1, 1, 1, 2, 2, 1, 1, 5, '1-3 years', 'East', 1000, 900, 'sqft', 'ready_to_move', 'semi_furnished', 'Test Address', 'Test Landmark', 19.1352, 72.8294, 10000000, 10000, TRUE, 1000, 50000, 'Test property for project 1 and broker 1', 'Test highlights', 'active', TRUE, TRUE, 'immediate'); 