/* Essential seed data for testing */

/* Insert Cities */
INSERT INTO cities (name, state, country) VALUES
('Mumbai', 'Maharashtra', 'India'),
('Delhi', 'Delhi', 'India'),
('Bangalore', 'Karnataka', 'India');

/* Insert Localities */
INSERT INTO localities (name, city_id, pincode, latitude, longitude) VALUES
('Andheri West', 1, '400058', 19.1352, 72.8294),
('Bandra West', 1, '400050', 19.0596, 72.8295),
('South Extension', 2, '110049', 28.5689, 77.2090),
('Koramangala', 3, '560034', 12.9352, 77.6245);

/* Insert Property Types */
INSERT INTO property_types (name, category, description) VALUES
('Apartment', 'residential', 'Multi-story residential units in a building'),
('Villa', 'residential', 'Independent house with garden');

/* Insert Users */
INSERT INTO users (name, email, password_hash, mobile, user_type, city, state, is_verified) VALUES
('Admin User', 'admin@realestate.com', '$2b$10$rQZ8K9mN2pL5vX7wY3hJ6k', '+919876543210', 'admin', 'Mumbai', 'Maharashtra', TRUE),
('John Doe', 'john@example.com', '$2b$10$rQZ8K9mN2pL5vX7wY3hJ6k', '+919876543211', 'buyer', 'Mumbai', 'Maharashtra', TRUE),
('Sarah Wilson', 'sarah@example.com', '$2b$10$rQZ8K9mN2pL5vX7wY3hJ6k', '+919876543214', 'seller', 'Mumbai', 'Maharashtra', TRUE),
('Rajesh Kumar', 'rajesh@example.com', '$2b$10$rQZ8K9mN2pL5vX7wY3hJ6k', '+919876543217', 'broker', 'Mumbai', 'Maharashtra', TRUE),
('ABC Developers', 'abc@developers.com', '$2b$10$rQZ8K9mN2pL5vX7wY3hJ6k', '+919876543220', 'builder', 'Mumbai', 'Maharashtra', TRUE);

/* Insert Properties */
INSERT INTO properties (
    title, property_for, property_type_id, user_id, locality_id,
    bedrooms, bathrooms, balconies, floor_number, total_floors,
    property_age, facing, built_up_area, carpet_area, area_unit,
    possession_status, furnishing_status, address, landmark,
    latitude, longitude, expected_price, price_per_sqft, negotiable,
    maintenance_charge, booking_amount, description, highlights,
    status, is_verified, is_featured, availability
) VALUES
('3 BHK Apartment in Andheri West', 'sale', 1, 3, 1, 3, 2, 2, 5, 12, '5-10 years', 'East', 1500, 1200, 'sqft', 'ready_to_move', 'semi_furnished', 'Sunshine Heights, Andheri West', 'Near Lokhandwala Complex', 19.1352, 72.8294, 25000000, 16667, TRUE, 5000, 100000, 'Beautiful 3BHK apartment with modern amenities and great connectivity', 'Ready to move, Good location, All amenities', 'active', TRUE, TRUE, 'immediate');

/* Insert Brokers */
INSERT INTO brokers (user_id, firm_name, rera_number, experience_years, specialization, operating_areas, description, bio, services, working_hours, languages, locality_id, profile_image, rating, total_reviews, properties_count, completed_deals, is_verified) VALUES
(4, 'Rajesh Realty', 'A51800012345', 8, '["residential", "commercial"]', '["Mumbai", "Thane"]', 'Leading real estate consultancy with 8 years of experience', 'Experienced real estate professional specializing in residential and commercial properties across Mumbai and Thane', '["Property buying", "Property selling", "Rental services", "Legal assistance"]', '9:00 AM - 7:00 PM', '["English", "Hindi", "Marathi"]', 1, 'rajesh-profile.jpg', 4.5, 25, 15, 45, TRUE);

/* Insert Projects */
INSERT INTO projects (name, builder_id, property_type_id, locality_id, total_units, total_towers, total_area, area_unit, launch_date, possession_date, rera_number, address, latitude, longitude, description, highlights, status, is_verified, is_featured) VALUES
('Sunshine Heights Phase 2', 5, 1, 1, 500, 4, 10, 'acres', '2024-01-01', '2027-12-31', 'P51800028789', 'Off Western Express Highway, Andheri West', 19.1352, 72.8294, 'Premium residential project with world-class amenities', 'RERA Approved, Home Loan Approved, Premium amenities', 'under_construction', TRUE, TRUE);

/* Insert Price Trends */
INSERT INTO price_trends (locality_id, property_type_id, date, avg_price_per_sqft, min_price_per_sqft, max_price_per_sqft, total_transactions) VALUES
(1, 1, '2024-01-01', 16000, 15000, 18000, 45),
(1, 1, '2024-02-01', 16500, 15500, 18500, 52),
(1, 1, '2024-03-01', 17000, 16000, 19000, 48);

/* Insert Notifications */
INSERT INTO notifications (user_id, type, title, message, data) VALUES
(2, 'inquiry', 'New Property Inquiry', 'You have received a new inquiry for your property in Andheri West', '{"propertyId": 1, "inquiryId": 1}'),
(1, 'system', 'Welcome', 'Welcome to the platform, Admin!', '{"info": "test"}');

/* Insert Reviews */
INSERT INTO reviews (user_id, property_id, rating, review, living_status, aspects) VALUES
(2, 1, 4, 'Great property with all amenities. Good location and connectivity.', 'visited', '{"location": 5, "amenities": 4, "connectivity": 4, "maintenance": 3}');

/* Insert Inquiries */
INSERT INTO inquiries (property_id, buyer_id, seller_id, message, contact_time, is_loan_required, status) VALUES
(1, 2, 3, 'Interested in this property. Please share more details about the maintenance charges and parking.', 'evening', TRUE, 'new');

/* Insert Favorites */
INSERT INTO favorites (user_id, property_id) VALUES
(2, 1); 