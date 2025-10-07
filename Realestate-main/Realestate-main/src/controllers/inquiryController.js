const database = require('../config/database');
const { maskPhone, formatDate, formatRelativeTime } = require('../utils/helpers');
const { ValidationError, NotFoundError, AuthorizationError } = require('../middleware/errorHandler');
const { ERROR_MESSAGES, SUCCESS_MESSAGES } = require('../utils/constants');

// Send inquiry
const sendInquiry = async (req, res, next) => {
    try {
        const buyerId = req.user.id;
        const { propertyId, message, contactTime, isLoanRequired } = req.body;

        // Check if property exists and is active
        const property = await database.get(
            'SELECT id, user_id, title FROM properties WHERE id = ? AND status = "active"',
            [propertyId]
        );

        if (!property) {
            throw new NotFoundError(ERROR_MESSAGES.PROPERTY_NOT_FOUND);
        }

        // Check if buyer is not the seller
        if (property.user_id === buyerId) {
            throw new ValidationError('You cannot send inquiry for your own property');
        }

        // Check if inquiry already exists
        const existingInquiry = await database.get(
            'SELECT id FROM inquiries WHERE property_id = ? AND buyer_id = ?',
            [propertyId, buyerId]
        );

        if (existingInquiry) {
            throw new ValidationError('You have already sent an inquiry for this property');
        }

        // Create inquiry
        const inquiryResult = await database.run(
            `INSERT INTO inquiries (
                property_id, buyer_id, seller_id, message, contact_time, is_loan_required
            ) VALUES (?, ?, ?, ?, ?, ?)`,
            [propertyId, buyerId, property.user_id, message, contactTime, isLoanRequired]
        );

        // Update property inquiry count
        await database.run(
            'UPDATE properties SET inquiries_count = inquiries_count + 1 WHERE id = ?',
            [propertyId]
        );

        // Get seller contact info (masked)
        const seller = await database.get(
            'SELECT name, mobile FROM users WHERE id = ?',
            [property.user_id]
        );

        res.status(201).json({
            success: true,
            message: SUCCESS_MESSAGES.INQUIRY_SENT,
            data: {
                inquiryId: inquiryResult.id,
                sellerContact: {
                    name: seller.name,
                    phone: maskPhone(seller.mobile),
                    showFullContact: false
                }
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get my inquiries (buyer)
const getMyInquiries = async (req, res, next) => {
    try {
        const buyerId = req.user.id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;

        // Get inquiries
        const inquiries = await database.all(
            `SELECT 
                i.id, i.message, i.contact_time, i.is_loan_required, i.status,
                i.created_at, i.updated_at,
                p.id as property_id, p.title, p.property_for, p.bedrooms, p.bathrooms,
                p.expected_price, p.built_up_area, p.is_verified,
                pt.name as property_type,
                l.name as locality, c.name as city,
                pm.file_path as primary_image,
                u.name as seller_name, u.user_type as seller_type
             FROM inquiries i
             JOIN properties p ON i.property_id = p.id
             LEFT JOIN property_types pt ON p.property_type_id = pt.id
             LEFT JOIN localities l ON p.locality_id = l.id
             LEFT JOIN cities c ON l.city_id = c.id
             LEFT JOIN property_media pm ON p.id = pm.property_id AND pm.is_primary = TRUE
             LEFT JOIN users u ON p.user_id = u.id
             WHERE i.buyer_id = ?
             ORDER BY i.created_at DESC
             LIMIT ? OFFSET ?`,
            [buyerId, limit, offset]
        );

        // Get total count
        const countResult = await database.get(
            'SELECT COUNT(*) as total FROM inquiries WHERE buyer_id = ?',
            [buyerId]
        );

        const total = countResult.total;

        // Format inquiries
        const formattedInquiries = inquiries.map(inquiry => ({
            id: inquiry.id,
            message: inquiry.message,
            contactTime: inquiry.contact_time,
            isLoanRequired: inquiry.is_loan_required,
            status: inquiry.status,
            createdAt: formatDate(inquiry.created_at),
            updatedAt: formatDate(inquiry.updated_at),
            property: {
                id: inquiry.property_id,
                title: inquiry.title,
                propertyFor: inquiry.property_for,
                bedrooms: inquiry.bedrooms,
                bathrooms: inquiry.bathrooms,
                price: inquiry.expected_price,
                area: inquiry.built_up_area,
                propertyType: inquiry.property_type,
                locality: inquiry.locality,
                city: inquiry.city,
                image: inquiry.primary_image ? `/uploads/${inquiry.primary_image}` : null,
                isVerified: inquiry.is_verified
            },
            seller: {
                name: inquiry.seller_name,
                userType: inquiry.seller_type === 'seller' ? 'Owner' : inquiry.seller_type
            }
        }));

        res.status(200).json({
            success: true,
            data: {
                inquiries: formattedInquiries,
                total,
                page,
                limit
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get leads for my properties (seller/broker)
const getMyLeads = async (req, res, next) => {
    try {
        const sellerId = req.user.id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;

        // Get leads
        const leads = await database.all(
            `SELECT 
                i.id, i.message, i.contact_time, i.is_loan_required, i.status,
                i.seller_notes, i.created_at, i.updated_at,
                p.id as property_id, p.title, p.property_for, p.bedrooms, p.bathrooms,
                p.expected_price, p.built_up_area,
                pt.name as property_type,
                l.name as locality, c.name as city,
                pm.file_path as primary_image,
                u.name as buyer_name, u.mobile as buyer_mobile, u.email as buyer_email
             FROM inquiries i
             JOIN properties p ON i.property_id = p.id
             LEFT JOIN property_types pt ON p.property_type_id = pt.id
             LEFT JOIN localities l ON p.locality_id = l.id
             LEFT JOIN cities c ON l.city_id = c.id
             LEFT JOIN property_media pm ON p.id = pm.property_id AND pm.is_primary = TRUE
             LEFT JOIN users u ON i.buyer_id = u.id
             WHERE i.seller_id = ?
             ORDER BY i.created_at DESC
             LIMIT ? OFFSET ?`,
            [sellerId, limit, offset]
        );

        // Get total count
        const countResult = await database.get(
            'SELECT COUNT(*) as total FROM inquiries WHERE seller_id = ?',
            [sellerId]
        );

        const total = countResult.total;

        // Format leads
        const formattedLeads = leads.map(lead => ({
            id: lead.id,
            message: lead.message,
            contactTime: lead.contact_time,
            isLoanRequired: lead.is_loan_required,
            status: lead.status,
            sellerNotes: lead.seller_notes,
            createdAt: formatDate(lead.created_at),
            updatedAt: formatDate(lead.updated_at),
            property: {
                id: lead.property_id,
                title: lead.title,
                propertyFor: lead.property_for,
                bedrooms: lead.bedrooms,
                bathrooms: lead.bathrooms,
                price: lead.expected_price,
                area: lead.built_up_area,
                propertyType: lead.property_type,
                locality: lead.locality,
                city: lead.city,
                image: lead.primary_image ? `/uploads/${lead.primary_image}` : null
            },
            buyer: {
                name: lead.buyer_name,
                phone: maskPhone(lead.buyer_mobile),
                email: lead.buyer_email
            }
        }));

        res.status(200).json({
            success: true,
            data: {
                leads: formattedLeads,
                total,
                page,
                limit
            }
        });

    } catch (error) {
        next(error);
    }
};

// Update lead status
const updateLeadStatus = async (req, res, next) => {
    try {
        const inquiryId = req.params.id;
        const sellerId = req.user.id;
        const { status, notes } = req.body;

        // Check if inquiry exists and belongs to seller
        const inquiry = await database.get(
            'SELECT id, seller_id FROM inquiries WHERE id = ?',
            [inquiryId]
        );

        if (!inquiry) {
            throw new NotFoundError('Inquiry not found');
        }

        if (inquiry.seller_id !== sellerId) {
            throw new AuthorizationError('You can only update leads for your own properties');
        }

        // Update status
        await database.run(
            'UPDATE inquiries SET status = ?, seller_notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [status, notes, inquiryId]
        );

        res.status(200).json({
            success: true,
            message: SUCCESS_MESSAGES.INQUIRY_UPDATED
        });

    } catch (error) {
        next(error);
    }
};

// Get inquiry details
const getInquiryDetails = async (req, res, next) => {
    try {
        const inquiryId = req.params.id;
        const userId = req.user.id;

        // Get inquiry details
        const inquiry = await database.get(
            `SELECT 
                i.*, p.title, p.property_for, p.bedrooms, p.bathrooms, p.expected_price,
                pt.name as property_type, l.name as locality, c.name as city,
                buyer.name as buyer_name, buyer.mobile as buyer_mobile, buyer.email as buyer_email,
                seller.name as seller_name, seller.mobile as seller_mobile, seller.email as seller_email
             FROM inquiries i
             JOIN properties p ON i.property_id = p.id
             LEFT JOIN property_types pt ON p.property_type_id = pt.id
             LEFT JOIN localities l ON p.locality_id = l.id
             LEFT JOIN cities c ON l.city_id = c.id
             LEFT JOIN users buyer ON i.buyer_id = buyer.id
             LEFT JOIN users seller ON i.seller_id = seller.id
             WHERE i.id = ?`,
            [inquiryId]
        );

        if (!inquiry) {
            throw new NotFoundError('Inquiry not found');
        }

        // Check if user is authorized to view this inquiry
        if (inquiry.buyer_id !== userId && inquiry.seller_id !== userId) {
            throw new AuthorizationError('Access denied');
        }

        const isBuyer = inquiry.buyer_id === userId;

        res.status(200).json({
            success: true,
            data: {
                inquiry: {
                    id: inquiry.id,
                    message: inquiry.message,
                    contactTime: inquiry.contact_time,
                    isLoanRequired: inquiry.is_loan_required,
                    status: inquiry.status,
                    sellerNotes: inquiry.seller_notes,
                    buyerNotes: inquiry.buyer_notes,
                    createdAt: formatDate(inquiry.created_at),
                    updatedAt: formatDate(inquiry.updated_at),
                    property: {
                        title: inquiry.title,
                        propertyFor: inquiry.property_for,
                        bedrooms: inquiry.bedrooms,
                        bathrooms: inquiry.bathrooms,
                        price: inquiry.expected_price,
                        propertyType: inquiry.property_type,
                        locality: inquiry.locality,
                        city: inquiry.city
                    },
                    buyer: isBuyer ? {
                        name: inquiry.buyer_name,
                        phone: inquiry.buyer_mobile,
                        email: inquiry.buyer_email
                    } : {
                        name: inquiry.buyer_name,
                        phone: maskPhone(inquiry.buyer_mobile),
                        email: inquiry.buyer_email
                    },
                    seller: !isBuyer ? {
                        name: inquiry.seller_name,
                        phone: inquiry.seller_mobile,
                        email: inquiry.seller_email
                    } : {
                        name: inquiry.seller_name,
                        phone: maskPhone(inquiry.seller_mobile),
                        email: inquiry.seller_email
                    }
                }
            }
        });

    } catch (error) {
        next(error);
    }
};

// Schedule site visit
const scheduleVisit = async (req, res, next) => {
    try {
        const inquiryId = req.params.id;
        const buyerId = req.user.id;
        const { preferredDate, preferredTime, message } = req.body;

        // Check if inquiry exists and belongs to buyer
        const inquiry = await database.get(
            'SELECT id, buyer_id, property_id, seller_id FROM inquiries WHERE id = ?',
            [inquiryId]
        );

        if (!inquiry) {
            throw new NotFoundError('Inquiry not found');
        }

        if (inquiry.buyer_id !== buyerId) {
            throw new AuthorizationError('You can only schedule visits for your own inquiries');
        }

        // Create site visit
        await database.run(
            `INSERT INTO site_visits (
                property_id, buyer_id, seller_id, preferred_date, preferred_time, message
            ) VALUES (?, ?, ?, ?, ?, ?)`,
            [inquiry.property_id, buyerId, inquiry.seller_id, preferredDate, preferredTime, message]
        );

        // Update inquiry status
        await database.run(
            'UPDATE inquiries SET status = "site_visit_scheduled", updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [inquiryId]
        );

        res.status(200).json({
            success: true,
            message: SUCCESS_MESSAGES.SITE_VISIT_SCHEDULED
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    sendInquiry,
    getMyInquiries,
    getMyLeads,
    updateLeadStatus,
    getInquiryDetails,
    scheduleVisit
}; 