import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { createServer } from 'http';
import { Server } from 'socket.io';
import Razorpay from 'razorpay';
import { v4 as uuidv4 } from 'uuid';
import rateLimit from 'express-rate-limit';
import db from './database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 8080;
const JWT_SECRET = process.env.JWT_SECRET;
const ADMIN_SECRET_KEY = process.env.ADMIN_SECRET_KEY;

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_dummy_key',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'dummy_secret'
});

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(limiter);

// Helper function to generate JWT
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Socket.io connection handling
const connectedUsers = new Map();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // User joins their room for notifications
  socket.on('join', (userId) => {
    socket.join(`user_${userId}`);
    connectedUsers.set(userId, socket.id);
    console.log(`User ${userId} joined room user_${userId}`);
  });

  // Handle real-time chat messages
  socket.on('send_message', (data) => {
    const { bookingId, senderId, receiverId, message } = data;
    
    // Broadcast to receiver
    io.to(`user_${receiverId}`).emit('new_message', {
      bookingId,
      senderId,
      message,
      timestamp: new Date().toISOString()
    });
  });

  socket.on('disconnect', () => {
    // Remove user from connected users
    for (const [userId, socketId] of connectedUsers.entries()) {
      if (socketId === socket.id) {
        connectedUsers.delete(userId);
        break;
      }
    }
    console.log('User disconnected:', socket.id);
  });
});

// Notification helper function
const sendNotification = (userId, title, message, type = 'info', relatedId = null) => {
  // Save to database
  db.prepare('INSERT INTO notifications (user_id, title, message, type, related_id) VALUES (?, ?, ?, ?, ?)')
    .run(userId, title, message, type, relatedId);
  
  // Send real-time notification
  io.to(`user_${userId}`).emit('notification', {
    title,
    message,
    type,
    timestamp: new Date().toISOString()
  });
};

// ============================================
// AUTH ROUTES
// ============================================

// Register Customer
app.post('/api/auth/register/customer', async (req, res) => {
  try {
    const { name, email, phone, password, location } = req.body;

    // Validation
    if (!name || !email || !phone || !password || !location) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Check if email exists
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user - FIXED: role is 4th parameter, phone is 5th
    const result = db.prepare(`
      INSERT INTO users (name, email, password, role, phone, location)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(name, email, hashedPassword, 'customer', phone, location);

    const user = { id: result.lastInsertRowid, name, email, role: 'customer' };
    const token = generateToken(user);

    res.status(201).json({ token, ...user });
  } catch (error) {
    console.error('Customer registration error:', error);
    res.status(500).json({ message: 'Registration failed' });
  }
});

// Register Provider
app.post('/api/auth/register/provider', async (req, res) => {
  try {
    const { name, email, businessName, serviceCategory, location, phone, password, experience, serviceCharge, certifications, portfolioImages } = req.body;

    // Validation
    if (!name || !email || !businessName || !serviceCategory || !location || !phone || !password) {
      return res.status(400).json({ message: 'All required fields must be provided' });
    }

    // Check if email exists
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user with all fields including certifications and portfolio_images
    const result = db.prepare(`
      INSERT INTO users (name, email, password, role, phone, location, business_name, service_category, experience, service_charge, certifications, portfolio_images)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(name, email, hashedPassword, 'provider', phone, location, businessName, serviceCategory, experience || null, serviceCharge || null, certifications || null, portfolioImages || null);

    const user = { id: result.lastInsertRowid, name, email, role: 'provider' };
    const token = generateToken(user);

    res.status(201).json({ token, ...user });
  } catch (error) {
    console.error('Provider registration error:', error);
    res.status(500).json({ message: 'Registration failed' });
  }
});

// Register Admin
app.post('/api/auth/register/admin', async (req, res) => {
  try {
    const { name, email, password, adminKey } = req.body;

    // Validation
    if (!name || !email || !password || !adminKey) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Verify admin key
    if (adminKey !== ADMIN_SECRET_KEY) {
      return res.status(403).json({ message: 'Invalid admin key' });
    }

    // Check if email exists
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user - FIXED: correct parameter order
    const result = db.prepare(`
      INSERT INTO users (name, email, password, role)
      VALUES (?, ?, ?, ?)
    `).run(name, email, hashedPassword, 'admin');

    const user = { id: result.lastInsertRowid, name, email, role: 'admin' };
    const token = generateToken(user);

    res.status(201).json({ token, ...user });
  } catch (error) {
    console.error('Admin registration error:', error);
    res.status(500).json({ message: 'Registration failed' });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    // Find user
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Verify password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user);
    res.json({
      token,
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed' });
  }
});

// ============================================
// USER ROUTES
// ============================================

// Get current user
app.get('/api/users/me', authenticateToken, (req, res) => {
  const user = db.prepare('SELECT id, name, email, role, phone, location, business_name, service_category FROM users WHERE id = ?')
    .get(req.user.id);
  
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.json(user);
});

// Get all users (admin only)
app.get('/api/users', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  const users = db.prepare('SELECT id, name, email, role, phone, location, business_name, service_category, created_at FROM users')
    .all();
  
  res.json(users);
});

// Get users by role (admin only)
app.get('/api/users/role/:role', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  const { role } = req.params;
  const users = db.prepare('SELECT id, name, email, role, phone, location, business_name, service_category, created_at FROM users WHERE role = ?')
    .all(role);
  
  res.json(users);
});

// ============================================
// PROFILE ROUTES
// ============================================

// Update user profile (general)
app.put('/api/profile/update', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const user = db.data.users.find(u => u.id === userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { name, phone, location } = req.body;

    // Update common fields
    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (location !== undefined) user.location = location;

    // Role-specific updates
    if (user.role === 'provider') {
      const { businessName, serviceCategory, experience, serviceCharge, certifications, portfolioImages, isAvailable } = req.body;
      
      if (businessName !== undefined) user.business_name = businessName;
      if (serviceCategory !== undefined) user.service_category = serviceCategory;
      if (experience !== undefined) user.experience = experience;
      if (serviceCharge !== undefined) user.service_charge = serviceCharge;
      if (certifications !== undefined) user.certifications = certifications;
      if (portfolioImages !== undefined) user.portfolio_images = portfolioImages;
      if (isAvailable !== undefined) user.is_available = isAvailable;
    }

    db.save();

    // Return updated user data (without password)
    const { password, ...userWithoutPassword } = user;
    
    res.json({
      message: 'Profile updated successfully',
      user: userWithoutPassword
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ message: 'Failed to update profile' });
  }
});

// Get user profile
app.get('/api/profile', authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    const user = db.data.users.find(u => u.id === userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Return user data without password
    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ message: 'Failed to fetch profile' });
  }
});

// ============================================
// CATEGORY ROUTES
// ============================================

// Get all categories (public)
app.get('/api/categories', (req, res) => {
  try {
    const { active } = req.query;
    let categories;
    
    if (active === 'true') {
      categories = db.prepare('SELECT * FROM categories WHERE is_active = ?').all(true);
    } else {
      categories = db.prepare('SELECT * FROM categories').all();
    }

    res.json({
      count: categories.length,
      categories: categories
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ message: 'Failed to fetch categories' });
  }
});

// Get single category
app.get('/api/categories/:id', (req, res) => {
  try {
    const categoryId = parseInt(req.params.id);
    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(categoryId);
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json(category);
  } catch (error) {
    console.error('Error fetching category:', error);
    res.status(500).json({ message: 'Failed to fetch category' });
  }
});

// Create category (admin only)
app.post('/api/categories', authenticateToken, (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { name, description, icon, color } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Category name is required' });
    }

    // Check if category already exists
    const existingCategory = db.data.categories.find(c => 
      c.name.toLowerCase() === name.toLowerCase()
    );
    
    if (existingCategory) {
      return res.status(400).json({ message: 'Category already exists' });
    }

    const result = db.prepare(`
      INSERT INTO categories (name, description, icon, color)
      VALUES (?, ?, ?, ?)
    `).run(name, description, icon, color);

    res.status(201).json({
      id: result.lastInsertRowid,
      message: 'Category created successfully'
    });
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({ message: 'Failed to create category' });
  }
});

// Update category (admin only)
app.put('/api/categories/:id', authenticateToken, (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const categoryId = parseInt(req.params.id);
    const { name, description, icon, color, isActive } = req.body;

    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(categoryId);
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    if (isActive !== undefined) {
      // Update active status
      db.prepare('UPDATE categories SET is_active = ? WHERE id = ?').run(isActive, categoryId);
    } else {
      // Update category details
      if (!name) {
        return res.status(400).json({ message: 'Category name is required' });
      }

      db.prepare('UPDATE categories SET name = ?, description = ?, icon = ?, color = ? WHERE id = ?')
        .run(name, description, icon, color, categoryId);
    }

    res.json({
      message: 'Category updated successfully',
      category_id: categoryId
    });
  } catch (error) {
    console.error('Error updating category:', error);
    res.status(500).json({ message: 'Failed to update category' });
  }
});

// Delete category (admin only)
app.delete('/api/categories/:id', authenticateToken, (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const categoryId = parseInt(req.params.id);
    
    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(categoryId);
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Check if any providers are using this category
    const providersUsingCategory = db.data.users.filter(u => 
      u.role === 'provider' && 
      u.service_category && 
      u.service_category.toLowerCase().includes(category.name.toLowerCase())
    );

    if (providersUsingCategory.length > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete category. It is being used by providers.',
        providers_count: providersUsingCategory.length
      });
    }

    db.prepare('DELETE FROM categories WHERE id = ?').run(categoryId);

    res.json({
      message: 'Category deleted successfully',
      category_id: categoryId
    });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({ message: 'Failed to delete category' });
  }
});

// ============================================
// BOOKING ROUTES
// ============================================

// Create booking (POST /api/booking/create)
app.post('/api/booking/create', authenticateToken, (req, res) => {
  try {
    const { providerId, serviceType, location, bookingDate, serviceDate, time, description } = req.body;

    // Validation
    if (!serviceType || !location || !bookingDate || !serviceDate || !time) {
      return res.status(400).json({ message: 'Required fields: serviceType, location, bookingDate, serviceDate, time' });
    }

    // Only customers can create bookings
    if (req.user.role !== 'customer') {
      return res.status(403).json({ message: 'Only customers can create bookings' });
    }

    const result = db.prepare(`
      INSERT INTO bookings (customer_id, provider_id, service_type, location, booking_date, service_date, time, description, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      req.user.id, 
      providerId || null, 
      serviceType, 
      location, 
      bookingDate,
      serviceDate,
      time, 
      description || '', 
      'PENDING'
    );

    res.status(201).json({
      booking_id: result.lastInsertRowid,
      message: 'Booking created successfully',
      status: 'PENDING'
    });

    // Send notification to customer
    sendNotification(
      req.user.id,
      'Booking Created',
      `Your booking for ${serviceType} has been created successfully.`,
      'success',
      result.lastInsertRowid
    );

    // If provider is assigned, send notification
    if (providerId) {
      sendNotification(
        providerId,
        'New Booking Request',
        `You have a new booking request for ${serviceType}`,
        'info',
        result.lastInsertRowid
      );
    }
  } catch (error) {
    console.error('Booking creation error:', error);
    res.status(500).json({ message: 'Failed to create booking' });
  }
});

// Get bookings by customer ID (GET /api/booking/customer/:id)
app.get('/api/booking/customer/:id', authenticateToken, (req, res) => {
  try {
    const customerId = parseInt(req.params.id);

    // Customers can only view their own bookings, admins can view any
    if (req.user.role === 'customer' && req.user.id !== customerId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const bookings = db.prepare(`
      SELECT 
        b.*,
        c.name as customer_name,
        c.email as customer_email,
        c.phone as customer_phone,
        p.name as provider_name,
        p.business_name as provider_business_name,
        p.phone as provider_phone
      FROM bookings b
      JOIN users c ON b.customer_id = c.id
      LEFT JOIN users p ON b.provider_id = p.id
      WHERE b.customer_id = ?
      ORDER BY b.created_at DESC
    `).all(customerId);

    res.json({
      count: bookings.length,
      bookings: bookings
    });
  } catch (error) {
    console.error('Error fetching customer bookings:', error);
    res.status(500).json({ message: 'Failed to fetch bookings' });
  }
});

// Get bookings by provider ID (GET /api/booking/provider/:id)
app.get('/api/booking/provider/:id', authenticateToken, (req, res) => {
  try {
    const providerId = parseInt(req.params.id);

    // Providers can only view their own bookings, admins can view any
    if (req.user.role === 'provider' && req.user.id !== providerId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const bookings = db.prepare(`
      SELECT 
        b.*,
        c.name as customer_name,
        c.email as customer_email,
        c.phone as customer_phone,
        c.location as customer_location,
        p.name as provider_name,
        p.business_name as provider_business_name
      FROM bookings b
      JOIN users c ON b.customer_id = c.id
      LEFT JOIN users p ON b.provider_id = p.id
      WHERE b.provider_id = ?
      ORDER BY b.created_at DESC
    `).all(providerId);

    res.json({
      count: bookings.length,
      bookings: bookings
    });
  } catch (error) {
    console.error('Error fetching provider bookings:', error);
    res.status(500).json({ message: 'Failed to fetch bookings' });
  }
});

// Update booking status (PUT /api/booking/status/:bookingId)
app.put('/api/booking/status/:bookingId', authenticateToken, (req, res) => {
  try {
    const bookingId = parseInt(req.params.bookingId);
    const { status } = req.body;

    // Validate status
    const validStatuses = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ 
        message: 'Invalid status. Must be one of: PENDING, CONFIRMED, COMPLETED, CANCELLED' 
      });
    }

    // Get booking to check permissions
    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Permission check
    // - Customers can cancel their own bookings
    // - Providers can confirm/complete bookings assigned to them
    // - Admins can update any booking
    if (req.user.role === 'customer') {
      if (booking.customer_id !== req.user.id) {
        return res.status(403).json({ message: 'Access denied' });
      }
      if (status !== 'CANCELLED') {
        return res.status(403).json({ message: 'Customers can only cancel bookings' });
      }
    } else if (req.user.role === 'provider') {
      if (booking.provider_id !== req.user.id) {
        return res.status(403).json({ message: 'Access denied' });
      }
      if (!['CONFIRMED', 'COMPLETED'].includes(status)) {
        return res.status(403).json({ message: 'Providers can only confirm or complete bookings' });
      }
    }

    // Update status
    db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, bookingId);

    res.json({
      message: 'Booking status updated successfully',
      booking_id: bookingId,
      new_status: status
    });

    // Send notifications based on status change
    const customer = db.prepare('SELECT * FROM users WHERE id = ?').get(booking.customer_id);
    const provider = booking.provider_id ? db.prepare('SELECT * FROM users WHERE id = ?').get(booking.provider_id) : null;

    if (status === 'CONFIRMED') {
      sendNotification(
        booking.customer_id,
        'Booking Confirmed',
        `Your booking for ${booking.service_type} has been confirmed by the provider.`,
        'success',
        bookingId
      );
    } else if (status === 'COMPLETED') {
      sendNotification(
        booking.customer_id,
        'Service Completed',
        `Your ${booking.service_type} service has been completed. Please rate your experience.`,
        'success',
        bookingId
      );
    } else if (status === 'CANCELLED') {
      const recipientId = req.user.role === 'customer' ? booking.provider_id : booking.customer_id;
      if (recipientId) {
        sendNotification(
          recipientId,
          'Booking Cancelled',
          `The booking for ${booking.service_type} has been cancelled.`,
          'warning',
          bookingId
        );
      }
    }
  } catch (error) {
    console.error('Error updating booking status:', error);
    res.status(500).json({ message: 'Failed to update booking status' });
  }
});

// Get all bookings (for backward compatibility)
app.get('/api/bookings', authenticateToken, (req, res) => {
  try {
    console.log('📥 GET /api/bookings called by user:', req.user);
    let bookings = [];

    if (req.user.role === 'customer') {
      // Customers see their own bookings
      bookings = db.data.bookings.filter(booking => booking.customer_id === req.user.id);
    } else if (req.user.role === 'provider') {
      // Providers see bookings assigned to them
      bookings = db.data.bookings.filter(booking => booking.provider_id === req.user.id);
    } else {
      // Admins see all bookings
      bookings = db.data.bookings;
    }

    // Add customer name to bookings
    const bookingsWithCustomer = bookings.map(booking => {
      const customer = db.data.users.find(user => user.id === booking.customer_id);
      return {
        ...booking,
        customer_name: customer?.name || 'Unknown',
        customer_email: customer?.email || 'Unknown'
      };
    });

    // Sort by created_at descending
    bookingsWithCustomer.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    console.log('✅ Returning bookings:', bookingsWithCustomer);
    res.json(bookingsWithCustomer);
  } catch (error) {
    console.error('❌ Error fetching bookings:', error);
    res.status(500).json({ message: 'Failed to fetch bookings' });
  }
});

// Test endpoint to create a sample booking
app.post('/api/test-booking', authenticateToken, (req, res) => {
  try {
    console.log('🧪 Creating test booking for user:', req.user);
    
    const testBooking = {
      id: db.data.nextBookingId++,
      customer_id: req.user.id,
      provider_id: null,
      service_type: 'Test Service - Haircut & Beard Trim',
      location: 'Test Location - 123 Main St',
      booking_date: new Date().toISOString().split('T')[0],
      service_date: new Date().toISOString().split('T')[0],
      time: 'Morning (9 AM - 12 PM)',
      description: 'Test booking created via API',
      price: 299,
      status: 'PENDING',
      created_at: new Date().toISOString()
    };

    db.data.bookings.push(testBooking);
    db.save();

    console.log('✅ Test booking created:', testBooking);
    console.log('📊 Total bookings in database:', db.data.bookings.length);
    
    res.json({ success: true, booking: testBooking, totalBookings: db.data.bookings.length });
  } catch (error) {
    console.error('❌ Test booking error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Debug endpoint to check database state
app.get('/api/debug/bookings', authenticateToken, (req, res) => {
  try {
    console.log('🔍 Debug: Checking bookings in database');
    console.log('📊 Total bookings:', db.data.bookings.length);
    console.log('📋 All bookings:', db.data.bookings);
    
    res.json({
      totalBookings: db.data.bookings.length,
      bookings: db.data.bookings,
      nextBookingId: db.data.nextBookingId
    });
  } catch (error) {
    console.error('❌ Debug error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create booking (legacy endpoint for backward compatibility)
app.post('/api/bookings', authenticateToken, (req, res) => {
  try {
    const { serviceType, location, date, time, description, providerId, price } = req.body;

    if (!serviceType || !location || !date || !time) {
      return res.status(400).json({ message: 'Required fields missing' });
    }

    console.log('📥 Creating booking with data:', { serviceType, location, date, time, description, providerId, price });
    console.log('👤 User:', req.user);

    const bookingDate = new Date().toISOString().split('T')[0];
    const serviceDate = date;

    // Create booking object for JSON database
    const newBooking = {
      id: db.data.nextBookingId++,
      customer_id: req.user.id,
      provider_id: providerId || null,
      service_type: serviceType,
      location: location,
      booking_date: bookingDate,
      service_date: serviceDate,
      time: time,
      description: description || '',
      price: price || 0,
      status: 'PENDING',
      created_at: new Date().toISOString()
    };

    // Add to bookings array
    db.data.bookings.push(newBooking);
    
    // Save to file
    db.save();

    console.log('✅ Booking created successfully:', newBooking);
    console.log('📊 Total bookings in database:', db.data.bookings.length);
    console.log('📋 All bookings:', db.data.bookings);

    res.status(201).json({
      id: newBooking.id,
      message: 'Booking created successfully',
      booking: newBooking
    });
  } catch (error) {
    console.error('❌ Booking creation error:', error);
    res.status(500).json({ message: 'Failed to create booking' });
  }
});

// Get all bookings (admin only)
app.get('/api/bookings/all', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  const bookings = db.prepare(`
    SELECT b.*, u.name as customer_name, u.email as customer_email
    FROM bookings b
    JOIN users u ON b.customer_id = u.id
    ORDER BY b.created_at DESC
  `).all();

  res.json(bookings);
});

// ============================================
// STATISTICS ROUTES
// ============================================

// Get statistics (admin only)
app.get('/api/stats', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  const stats = {
    totalUsers: db.prepare('SELECT COUNT(*) as count FROM users').get().count,
    customers: db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'customer'").get().count,
    providers: db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'provider'").get().count,
    admins: db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'").get().count,
    totalBookings: db.prepare('SELECT COUNT(*) as count FROM bookings').get().count,
    pendingBookings: db.prepare("SELECT COUNT(*) as count FROM bookings WHERE status = 'pending'").get().count
  };

  res.json(stats);
});

// ============================================
// PAYMENT ROUTES
// ============================================

// Create Razorpay order
app.post('/api/payments/create-order', authenticateToken, async (req, res) => {
  try {
    const { bookingId, amount } = req.body;

    if (!bookingId || !amount) {
      return res.status(400).json({ message: 'Booking ID and amount are required' });
    }

    // Verify booking exists and belongs to user
    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.customer_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if payment already exists
    const existingPayment = db.prepare('SELECT * FROM payments WHERE booking_id = ?').get(bookingId);
    if (existingPayment && existingPayment.status === 'SUCCESS') {
      return res.status(400).json({ message: 'Payment already completed for this booking' });
    }

    // Create Razorpay order
    const options = {
      amount: Math.round(amount * 100), // Convert to paise
      currency: 'INR',
      receipt: `booking_${bookingId}_${Date.now()}`,
      notes: {
        booking_id: bookingId,
        customer_id: req.user.id
      }
    };

    const order = await razorpay.orders.create(options);

    // Save payment record
    const paymentResult = db.prepare(`
      INSERT INTO payments (booking_id, user_id, amount, payment_method, razorpay_order_id, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(bookingId, req.user.id, amount, 'razorpay', order.id, 'PENDING');

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      paymentId: paymentResult.lastInsertRowid
    });
  } catch (error) {
    console.error('Payment order creation error:', error);
    res.status(500).json({ message: 'Failed to create payment order' });
  }
});

// Verify payment
app.post('/api/payments/verify', authenticateToken, async (req, res) => {
  try {
    const { paymentId, razorpayPaymentId, razorpayOrderId, razorpaySignature } = req.body;

    if (!paymentId || !razorpayPaymentId || !razorpayOrderId) {
      return res.status(400).json({ message: 'Payment details are required' });
    }

    // Get payment record
    const payment = db.prepare('SELECT * FROM payments WHERE id = ?').get(paymentId);
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    if (payment.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Verify signature (simplified - in production, use crypto to verify)
    const isValidSignature = true; // In real implementation, verify using Razorpay signature

    if (isValidSignature) {
      // Update payment status
      db.prepare('UPDATE payments SET status = ?, razorpay_payment_id = ? WHERE id = ?')
        .run('SUCCESS', razorpayPaymentId, paymentId);

      // Update booking status to confirmed
      db.prepare('UPDATE bookings SET status = ? WHERE id = ?')
        .run('CONFIRMED', payment.booking_id);

      // Get booking details for notification
      const booking = db.prepare(`
        SELECT b.*, u.name as provider_name 
        FROM bookings b 
        LEFT JOIN users u ON b.provider_id = u.id 
        WHERE b.id = ?
      `).get(payment.booking_id);

      // Send notifications
      sendNotification(
        req.user.id,
        'Payment Successful',
        `Payment of ₹${payment.amount} completed successfully. Your booking is confirmed.`,
        'success',
        payment.booking_id
      );

      if (booking.provider_id) {
        sendNotification(
          booking.provider_id,
          'New Confirmed Booking',
          `You have a new confirmed booking for ${booking.service_type}`,
          'info',
          payment.booking_id
        );
      }

      res.json({
        success: true,
        message: 'Payment verified successfully',
        booking: booking
      });
    } else {
      // Update payment status to failed
      db.prepare('UPDATE payments SET status = ? WHERE id = ?')
        .run('FAILED', paymentId);

      res.status(400).json({ message: 'Payment verification failed' });
    }
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({ message: 'Payment verification failed' });
  }
});

// Get user payments
app.get('/api/payments/user', authenticateToken, (req, res) => {
  try {
    const payments = db.prepare('SELECT * FROM payments WHERE user_id = ?').all(req.user.id);
    
    // Add booking details
    const paymentsWithBookings = payments.map(p => {
      const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(p.booking_id);
      return { ...p, booking };
    });

    res.json({
      count: paymentsWithBookings.length,
      payments: paymentsWithBookings
    });
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ message: 'Failed to fetch payments' });
  }
});

// ============================================
// WALLET ROUTES
// ============================================

// Get user wallet
app.get('/api/wallet', authenticateToken, (req, res) => {
  try {
    let wallet = db.prepare('SELECT * FROM wallets WHERE user_id = ?').get(req.user.id);
    
    if (!wallet) {
      // Create wallet if doesn't exist
      const result = db.prepare('INSERT INTO wallets (user_id, balance) VALUES (?, ?)').run(req.user.id, 0);
      wallet = { id: result.lastInsertRowid, user_id: req.user.id, balance: 0 };
    }

    res.json(wallet);
  } catch (error) {
    console.error('Error fetching wallet:', error);
    res.status(500).json({ message: 'Failed to fetch wallet' });
  }
});

// Add money to wallet
app.post('/api/wallet/add', authenticateToken, async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Valid amount is required' });
    }

    // Create Razorpay order for wallet top-up
    const options = {
      amount: Math.round(amount * 100),
      currency: 'INR',
      receipt: `wallet_${req.user.id}_${Date.now()}`,
      notes: {
        type: 'wallet_topup',
        user_id: req.user.id
      }
    };

    const order = await razorpay.orders.create(options);

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency
    });
  } catch (error) {
    console.error('Wallet add money error:', error);
    res.status(500).json({ message: 'Failed to create wallet top-up order' });
  }
});

// ============================================
// NOTIFICATION ROUTES
// ============================================

// Get user notifications
app.get('/api/notifications', authenticateToken, (req, res) => {
  try {
    const notifications = db.prepare('SELECT * FROM notifications WHERE user_id = ?').all(req.user.id);
    res.json({
      count: notifications.length,
      unread: notifications.filter(n => !n.is_read).length,
      notifications
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: 'Failed to fetch notifications' });
  }
});

// Mark notification as read
app.put('/api/notifications/:id/read', authenticateToken, (req, res) => {
  try {
    const notificationId = parseInt(req.params.id);
    
    db.prepare('UPDATE notifications SET is_read = ? WHERE id = ? AND user_id = ?')
      .run(true, notificationId, req.user.id);

    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('Error updating notification:', error);
    res.status(500).json({ message: 'Failed to update notification' });
  }
});

// Mark all notifications as read
app.put('/api/notifications/read-all', authenticateToken, (req, res) => {
  try {
    const notifications = db.prepare('SELECT * FROM notifications WHERE user_id = ? AND is_read = ?').all(req.user.id, false);
    
    notifications.forEach(n => {
      db.prepare('UPDATE notifications SET is_read = ? WHERE id = ?').run(true, n.id);
    });

    res.json({ message: 'All notifications marked as read', count: notifications.length });
  } catch (error) {
    console.error('Error updating notifications:', error);
    res.status(500).json({ message: 'Failed to update notifications' });
  }
});

// ============================================
// REVIEW ROUTES
// ============================================

// Create a review (customer only, after completed booking)
app.post('/api/reviews', authenticateToken, (req, res) => {
  try {
    const { bookingId, providerId, rating, comment, photos } = req.body;

    // Validation
    if (!bookingId || !providerId || !rating) {
      return res.status(400).json({ message: 'Booking ID, Provider ID, and rating are required' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    // Only customers can create reviews
    if (req.user.role !== 'customer') {
      return res.status(403).json({ message: 'Only customers can create reviews' });
    }

    // Check if booking exists and belongs to customer
    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.customer_id !== req.user.id) {
      return res.status(403).json({ message: 'You can only review your own bookings' });
    }

    if (booking.status !== 'COMPLETED') {
      return res.status(400).json({ message: 'You can only review completed bookings' });
    }

    // Check if review already exists for this booking
    const existingReview = db.data.reviews.find(r => r.booking_id === bookingId);
    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this booking' });
    }

    // Create review
    const result = db.prepare(`
      INSERT INTO reviews (booking_id, customer_id, provider_id, rating, comment, photos)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(bookingId, req.user.id, providerId, rating, comment || '', photos || null);

    res.status(201).json({
      id: result.lastInsertRowid,
      message: 'Review created successfully'
    });
  } catch (error) {
    console.error('Review creation error:', error);
    res.status(500).json({ message: 'Failed to create review' });
  }
});

// Get reviews for a provider
app.get('/api/reviews/provider/:providerId', (req, res) => {
  try {
    const providerId = parseInt(req.params.providerId);
    const reviews = db.prepare('SELECT * FROM reviews WHERE provider_id = ?').all(providerId);

    res.json({
      count: reviews.length,
      reviews: reviews
    });
  } catch (error) {
    console.error('Error fetching provider reviews:', error);
    res.status(500).json({ message: 'Failed to fetch reviews' });
  }
});

// Get reviews by customer
app.get('/api/reviews/customer/:customerId', authenticateToken, (req, res) => {
  try {
    const customerId = parseInt(req.params.customerId);

    // Customers can only view their own reviews, admins can view any
    if (req.user.role === 'customer' && req.user.id !== customerId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const reviews = db.prepare('SELECT * FROM reviews WHERE customer_id = ?').all(customerId);

    res.json({
      count: reviews.length,
      reviews: reviews
    });
  } catch (error) {
    console.error('Error fetching customer reviews:', error);
    res.status(500).json({ message: 'Failed to fetch reviews' });
  }
});

// Get all reviews (admin only)
app.get('/api/reviews', authenticateToken, (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const reviews = db.prepare('SELECT * FROM reviews').all();

    res.json({
      count: reviews.length,
      reviews: reviews
    });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({ message: 'Failed to fetch reviews' });
  }
});

// Update a review (customer can edit their own review)
app.put('/api/reviews/:reviewId', authenticateToken, (req, res) => {
  try {
    const reviewId = parseInt(req.params.reviewId);
    const { rating, comment } = req.body;

    // Validation
    if (!rating) {
      return res.status(400).json({ message: 'Rating is required' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    // Get review
    const review = db.prepare('SELECT * FROM reviews WHERE id = ?').get(reviewId);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Only the customer who created the review can edit it
    if (review.customer_id !== req.user.id) {
      return res.status(403).json({ message: 'You can only edit your own reviews' });
    }

    // Update review
    db.prepare('UPDATE reviews SET rating = ?, comment = ? WHERE id = ?')
      .run(rating, comment || '', reviewId);

    res.json({
      message: 'Review updated successfully',
      review_id: reviewId
    });
  } catch (error) {
    console.error('Error updating review:', error);
    res.status(500).json({ message: 'Failed to update review' });
  }
});

// Delete a review (customer can delete their own, admin can delete any)
app.delete('/api/reviews/:reviewId', authenticateToken, (req, res) => {
  try {
    const reviewId = parseInt(req.params.reviewId);

    // Get review
    const review = db.prepare('SELECT * FROM reviews WHERE id = ?').get(reviewId);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check permissions
    if (req.user.role !== 'admin' && review.customer_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Delete review
    db.prepare('DELETE FROM reviews WHERE id = ?').run(reviewId);

    res.json({
      message: 'Review deleted successfully',
      review_id: reviewId
    });
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({ message: 'Failed to delete review' });
  }
});

// Flag a review (admin only)
app.put('/api/reviews/:reviewId/flag', authenticateToken, (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const reviewId = parseInt(req.params.reviewId);
    const { isFlagged } = req.body;

    const review = db.prepare('SELECT * FROM reviews WHERE id = ?').get(reviewId);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    db.prepare('UPDATE reviews SET is_flagged = ? WHERE id = ?').run(isFlagged, reviewId);

    res.json({
      message: `Review ${isFlagged ? 'flagged' : 'unflagged'} successfully`,
      review_id: reviewId
    });
  } catch (error) {
    console.error('Error flagging review:', error);
    res.status(500).json({ message: 'Failed to flag review' });
  }
});

// Get provider rating summary
app.get('/api/providers/:providerId/rating', (req, res) => {
  try {
    const providerId = parseInt(req.params.providerId);
    
    const provider = db.data.users.find(u => u.id === providerId && u.role === 'provider');
    if (!provider) {
      return res.status(404).json({ message: 'Provider not found' });
    }

    const reviews = db.data.reviews.filter(r => r.provider_id === providerId);
    
    // Calculate rating distribution
    const distribution = {
      5: reviews.filter(r => r.rating === 5).length,
      4: reviews.filter(r => r.rating === 4).length,
      3: reviews.filter(r => r.rating === 3).length,
      2: reviews.filter(r => r.rating === 2).length,
      1: reviews.filter(r => r.rating === 1).length
    };

    res.json({
      provider_id: providerId,
      provider_name: provider.name,
      business_name: provider.business_name,
      average_rating: provider.average_rating || 0,
      total_reviews: provider.total_reviews || 0,
      rating_distribution: distribution
    });
  } catch (error) {
    console.error('Error fetching provider rating:', error);
    res.status(500).json({ message: 'Failed to fetch provider rating' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'QuickServ API is running' });
});

// Database Console
app.get('/db-console', (req, res) => {
  res.sendFile(join(__dirname, 'db-console.html'));
});

// Execute SQL-like query (for console)
app.post('/api/database/query', (req, res) => {
  try {
    const { query } = req.body;
    
    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    const trimmedQuery = query.trim().toLowerCase();
    
    // Parse and execute query
    if (trimmedQuery.startsWith('select')) {
      let results = [];
      
      if (trimmedQuery.includes('from users')) {
        results = db.data.users;
        
        // Apply WHERE filters
        if (trimmedQuery.includes("where role = 'customer'") || trimmedQuery.includes('where role = "customer"')) {
          results = results.filter(u => u.role === 'customer');
        } else if (trimmedQuery.includes("where role = 'provider'") || trimmedQuery.includes('where role = "provider"')) {
          results = results.filter(u => u.role === 'provider');
        } else if (trimmedQuery.includes("where role = 'admin'") || trimmedQuery.includes('where role = "admin"')) {
          results = results.filter(u => u.role === 'admin');
        }
        
        // Handle COUNT
        if (trimmedQuery.includes('count(*)')) {
          results = [{ total: results.length }];
        }
      } else if (trimmedQuery.includes('from bookings')) {
        results = db.data.bookings;
        
        // Apply WHERE filters
        if (trimmedQuery.includes("where status = 'pending'") || trimmedQuery.includes('where status = "pending"')) {
          results = results.filter(b => b.status === 'PENDING' || b.status === 'pending');
        } else if (trimmedQuery.includes("where status = 'confirmed'") || trimmedQuery.includes('where status = "confirmed"')) {
          results = results.filter(b => b.status === 'CONFIRMED' || b.status === 'confirmed');
        }
        
        // Handle JOIN with users
        if (trimmedQuery.includes('join users')) {
          results = results.map(b => {
            const customer = db.data.users.find(u => u.id === b.customer_id);
            const provider = b.provider_id ? db.data.users.find(u => u.id === b.provider_id) : null;
            return {
              ...b,
              customer_name: customer?.name,
              customer_email: customer?.email,
              provider_name: provider?.name
            };
          });
        }
        
        // Handle COUNT
        if (trimmedQuery.includes('count(*)')) {
          results = [{ total: results.length }];
        }
      }
      
      res.json({ success: true, results, rowCount: results.length });
    } else if (trimmedQuery.startsWith('insert')) {
      res.json({ success: false, error: 'INSERT queries are not supported in console. Use the API endpoints instead.' });
    } else if (trimmedQuery.startsWith('update')) {
      res.json({ success: false, error: 'UPDATE queries are not supported in console. Use the API endpoints instead.' });
    } else if (trimmedQuery.startsWith('delete')) {
      res.json({ success: false, error: 'DELETE queries are not supported in console. Use the API endpoints instead.' });
    } else {
      res.json({ success: false, error: 'Unsupported query type. Only SELECT queries are supported.' });
    }
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Get database schema
app.get('/api/database/schema', (req, res) => {
  try {
    const schema = {
      users: [
        { name: 'id', type: 'INTEGER', pk: true, notnull: true },
        { name: 'name', type: 'TEXT', pk: false, notnull: true },
        { name: 'email', type: 'TEXT', pk: false, notnull: true },
        { name: 'password', type: 'TEXT', pk: false, notnull: true },
        { name: 'role', type: 'TEXT', pk: false, notnull: true },
        { name: 'phone', type: 'TEXT', pk: false, notnull: false },
        { name: 'location', type: 'TEXT', pk: false, notnull: false },
        { name: 'business_name', type: 'TEXT', pk: false, notnull: false },
        { name: 'service_category', type: 'TEXT', pk: false, notnull: false },
        { name: 'created_at', type: 'DATETIME', pk: false, notnull: false }
      ],
      bookings: [
        { name: 'id', type: 'INTEGER', pk: true, notnull: true },
        { name: 'customer_id', type: 'INTEGER', pk: false, notnull: true },
        { name: 'provider_id', type: 'INTEGER', pk: false, notnull: false },
        { name: 'service_type', type: 'TEXT', pk: false, notnull: true },
        { name: 'location', type: 'TEXT', pk: false, notnull: true },
        { name: 'booking_date', type: 'TEXT', pk: false, notnull: true },
        { name: 'service_date', type: 'TEXT', pk: false, notnull: true },
        { name: 'time', type: 'TEXT', pk: false, notnull: true },
        { name: 'description', type: 'TEXT', pk: false, notnull: false },
        { name: 'status', type: 'TEXT', pk: false, notnull: false },
        { name: 'created_at', type: 'DATETIME', pk: false, notnull: false }
      ]
    };
    
    res.json(schema);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get table data
app.get('/api/database/table/:tableName', (req, res) => {
  try {
    const { tableName } = req.params;
    if (tableName === 'users') {
      res.json(db.data.users);
    } else if (tableName === 'bookings') {
      res.json(db.data.bookings);
    } else {
      res.status(404).json({ error: 'Table not found' });
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Toggle provider availability
app.put('/api/provider/availability', authenticateToken, (req, res) => {
  try {
    if (req.user.role !== 'provider') {
      return res.status(403).json({ message: 'Only providers can update availability' });
    }

    const { isAvailable } = req.body;
    const user = db.data.users.find(u => u.id === req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.is_available = isAvailable;
    db.save();

    res.json({
      message: 'Availability updated successfully',
      is_available: user.is_available
    });
  } catch (error) {
    console.error('Error updating availability:', error);
    res.status(500).json({ message: 'Failed to update availability' });
  }
});

// Get available providers by service category
app.get('/api/providers/available/:category', (req, res) => {
  try {
    const { category } = req.params;
    const providers = db.data.users.filter(
      u => u.role === 'provider' && 
      u.service_category === category &&
      u.is_available === true
    );
    res.json(providers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// MODULE 3: SERVICE PROVIDER ROUTES
// ============================================

// Get providers by category
app.get('/api/provider/byCategory/:categoryId', (req, res) => {
  try {
    const { categoryId } = req.params;
    
    // Find all providers with matching service category
    const providers = db.data.users.filter(u => 
      u.role === 'provider' && 
      u.service_category && 
      u.service_category.toLowerCase().includes(categoryId.toLowerCase())
    );

    // Format response with all provider details
    const formattedProviders = providers.map(p => ({
      id: p.id,
      name: p.name,
      email: p.email,
      phone: p.phone,
      business_name: p.business_name,
      service_category: p.service_category,
      location: p.location,
      experience: p.experience,
      service_charge: p.service_charge,
      certifications: p.certifications,
      portfolio_images: p.portfolio_images,
      is_available: p.is_available,
      average_rating: p.average_rating || 0,
      total_reviews: p.total_reviews || 0,
      created_at: p.created_at
    }));

    res.json({
      category: categoryId,
      count: formattedProviders.length,
      providers: formattedProviders
    });
  } catch (error) {
    console.error('Error fetching providers by category:', error);
    res.status(500).json({ message: 'Failed to fetch providers' });
  }
});

// Get providers by location
app.get('/api/provider/byLocation/:location', (req, res) => {
  try {
    const { location } = req.params;
    
    // Find all providers in the specified location
    const providers = db.data.users.filter(u => 
      u.role === 'provider' && 
      u.location && 
      u.location.toLowerCase().includes(location.toLowerCase())
    );

    // Format response with all provider details
    const formattedProviders = providers.map(p => ({
      id: p.id,
      name: p.name,
      email: p.email,
      phone: p.phone,
      business_name: p.business_name,
      service_category: p.service_category,
      location: p.location,
      experience: p.experience,
      service_charge: p.service_charge,
      certifications: p.certifications,
      portfolio_images: p.portfolio_images,
      is_available: p.is_available,
      average_rating: p.average_rating || 0,
      total_reviews: p.total_reviews || 0,
      created_at: p.created_at
    }));

    res.json({
      location: location,
      count: formattedProviders.length,
      providers: formattedProviders
    });
  } catch (error) {
    console.error('Error fetching providers by location:', error);
    res.status(500).json({ message: 'Failed to fetch providers' });
  }
});

// Get all providers (with optional filters)
app.get('/api/providers', (req, res) => {
  try {
    const { category, location, available } = req.query;
    
    let providers = db.data.users.filter(u => u.role === 'provider');

    // Apply filters
    if (category) {
      providers = providers.filter(p => 
        p.service_category && 
        p.service_category.toLowerCase().includes(category.toLowerCase())
      );
    }

    if (location) {
      providers = providers.filter(p => 
        p.location && 
        p.location.toLowerCase().includes(location.toLowerCase())
      );
    }

    if (available === 'true') {
      providers = providers.filter(p => p.is_available === true);
    }

    // Format response
    const formattedProviders = providers.map(p => ({
      id: p.id,
      name: p.name,
      email: p.email,
      phone: p.phone,
      business_name: p.business_name,
      service_category: p.service_category,
      location: p.location,
      experience: p.experience,
      service_charge: p.service_charge,
      certifications: p.certifications,
      portfolio_images: p.portfolio_images,
      is_available: p.is_available,
      average_rating: p.average_rating || 0,
      total_reviews: p.total_reviews || 0,
      created_at: p.created_at
    }));

    res.json({
      count: formattedProviders.length,
      providers: formattedProviders
    });
  } catch (error) {
    console.error('Error fetching providers:', error);
    res.status(500).json({ message: 'Failed to fetch providers' });
  }
});

// Get single provider details
app.get('/api/provider/:id', (req, res) => {
  try {
    const providerId = parseInt(req.params.id);
    
    const provider = db.data.users.find(u => 
      u.id === providerId && u.role === 'provider'
    );

    if (!provider) {
      return res.status(404).json({ message: 'Provider not found' });
    }

    // Get provider's reviews
    const reviews = db.data.reviews.filter(r => r.provider_id === providerId);

    res.json({
      id: provider.id,
      name: provider.name,
      email: provider.email,
      phone: provider.phone,
      business_name: provider.business_name,
      service_category: provider.service_category,
      location: provider.location,
      experience: provider.experience,
      service_charge: provider.service_charge,
      certifications: provider.certifications,
      portfolio_images: provider.portfolio_images,
      is_available: provider.is_available,
      is_blocked: provider.is_blocked,
      average_rating: provider.average_rating || 0,
      total_reviews: provider.total_reviews || 0,
      created_at: provider.created_at,
      reviews: reviews.length
    });
  } catch (error) {
    console.error('Error fetching provider:', error);
    res.status(500).json({ message: 'Failed to fetch provider' });
  }
});

// Update provider profile
app.put('/api/provider/:id', authenticateToken, async (req, res) => {
  try {
    const providerId = parseInt(req.params.id);
    
    // Check if user is the provider or admin
    if (req.user.role !== 'admin' && req.user.id !== providerId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const provider = db.data.users.find(u => u.id === providerId && u.role === 'provider');
    
    if (!provider) {
      return res.status(404).json({ message: 'Provider not found' });
    }

    const { businessName, serviceCategory, location, phone, experience, serviceCharge, certifications, portfolioImages, isAvailable } = req.body;

    // Update fields
    if (businessName !== undefined) provider.business_name = businessName;
    if (serviceCategory !== undefined) provider.service_category = serviceCategory;
    if (location !== undefined) provider.location = location;
    if (phone !== undefined) provider.phone = phone;
    if (experience !== undefined) provider.experience = experience;
    if (serviceCharge !== undefined) provider.service_charge = serviceCharge;
    if (certifications !== undefined) provider.certifications = certifications;
    if (portfolioImages !== undefined) provider.portfolio_images = portfolioImages;
    if (isAvailable !== undefined) provider.is_available = isAvailable;

    db.save();

    res.json({
      message: 'Provider profile updated successfully',
      provider: {
        id: provider.id,
        name: provider.name,
        business_name: provider.business_name,
        service_category: provider.service_category,
        location: provider.location,
        experience: provider.experience,
        service_charge: provider.service_charge,
        certifications: provider.certifications,
        portfolio_images: provider.portfolio_images,
        is_available: provider.is_available
      }
    });
  } catch (error) {
    console.error('Error updating provider:', error);
    res.status(500).json({ message: 'Failed to update provider' });
  }
});

// Admin: Delete user
app.delete('/api/admin/users/:userId', authenticateToken, (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const userId = parseInt(req.params.userId);
    const userIndex = db.data.users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      return res.status(404).json({ message: 'User not found' });
    }

    const deletedUser = db.data.users[userIndex];
    db.data.users.splice(userIndex, 1);
    
    // Also delete related bookings
    db.data.bookings = db.data.bookings.filter(
      b => b.customer_id !== userId && b.provider_id !== userId
    );
    
    db.save();

    res.json({
      message: 'User deleted successfully',
      deletedUser: { id: deletedUser.id, name: deletedUser.name, email: deletedUser.email }
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ message: 'Failed to delete user' });
  }
});

// Admin: Block/Unblock provider
app.put('/api/admin/providers/:providerId/block', authenticateToken, (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const providerId = parseInt(req.params.providerId);
    const { isBlocked } = req.body;
    
    const provider = db.data.users.find(u => u.id === providerId && u.role === 'provider');
    
    if (!provider) {
      return res.status(404).json({ message: 'Provider not found' });
    }

    provider.is_blocked = isBlocked;
    if (isBlocked) {
      provider.is_available = false; // Block also makes unavailable
    }
    
    db.save();

    res.json({
      message: `Provider ${isBlocked ? 'blocked' : 'unblocked'} successfully`,
      provider: { id: provider.id, name: provider.name, is_blocked: provider.is_blocked }
    });
  } catch (error) {
    console.error('Error blocking provider:', error);
    res.status(500).json({ message: 'Failed to update provider status' });
  }
});

// Admin: Get system statistics
app.get('/api/admin/statistics', authenticateToken, (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const users = db.data.users;
    const bookings = db.data.bookings;

    const stats = {
      users: {
        total: users.length,
        customers: users.filter(u => u.role === 'customer').length,
        providers: users.filter(u => u.role === 'provider').length,
        admins: users.filter(u => u.role === 'admin').length,
        blockedProviders: users.filter(u => u.role === 'provider' && u.is_blocked).length
      },
      bookings: {
        total: bookings.length,
        pending: bookings.filter(b => b.status === 'PENDING').length,
        confirmed: bookings.filter(b => b.status === 'CONFIRMED').length,
        completed: bookings.filter(b => b.status === 'COMPLETED').length,
        cancelled: bookings.filter(b => b.status === 'CANCELLED').length
      },
      activity: {
        newUsersToday: users.filter(u => {
          const today = new Date().toISOString().split('T')[0];
          return u.created_at && u.created_at.startsWith(today);
        }).length,
        newBookingsToday: bookings.filter(b => {
          const today = new Date().toISOString().split('T')[0];
          return b.created_at && b.created_at.startsWith(today);
        }).length
      }
    };

    res.json(stats);
  } catch (error) {
    console.error('Error getting statistics:', error);
    res.status(500).json({ message: 'Failed to get statistics' });
  }
});

// ============================================
// COUPON ENDPOINTS
// ============================================

// Validate coupon code
app.post('/api/coupons/validate', (req, res) => {
  try {
    const { code, orderAmount, userId } = req.body;

    if (!code || !orderAmount) {
      return res.status(400).json({ message: 'Coupon code and order amount are required' });
    }

    const coupon = db.data.coupons.find(c => 
      c.code.toUpperCase() === code.toUpperCase() && c.is_active
    );

    if (!coupon) {
      return res.status(404).json({ message: 'Invalid coupon code' });
    }

    // Check validity dates
    const now = new Date();
    const validFrom = new Date(coupon.valid_from);
    const validUntil = new Date(coupon.valid_until);

    if (now < validFrom || now > validUntil) {
      return res.status(400).json({ message: 'Coupon has expired or not yet valid' });
    }

    // Check minimum order amount
    if (orderAmount < coupon.min_order) {
      return res.status(400).json({ 
        message: `Minimum order amount of ₹${coupon.min_order} required` 
      });
    }

    // Check usage limit
    if (coupon.used_count >= coupon.usage_limit) {
      return res.status(400).json({ message: 'Coupon usage limit reached' });
    }

    // Check if user has already used this coupon
    if (userId) {
      const userUsage = db.data.coupon_usage.find(u => 
        u.user_id === userId && u.coupon_id === coupon.id
      );
      if (userUsage) {
        return res.status(400).json({ message: 'You have already used this coupon' });
      }
    }

    // Calculate discount
    let discountAmount = 0;
    if (coupon.discount_type === 'percentage') {
      discountAmount = (orderAmount * coupon.discount_value) / 100;
      if (discountAmount > coupon.max_discount) {
        discountAmount = coupon.max_discount;
      }
    } else {
      discountAmount = coupon.discount_value;
    }

    res.json({
      valid: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        discount_type: coupon.discount_type,
        discount_value: coupon.discount_value,
        discount_amount: discountAmount,
        final_amount: orderAmount - discountAmount
      }
    });
  } catch (error) {
    console.error('Validate coupon error:', error);
    res.status(500).json({ message: 'Failed to validate coupon' });
  }
});

// Apply coupon (record usage)
app.post('/api/coupons/apply', (req, res) => {
  try {
    const { couponId, userId, bookingId, discountAmount } = req.body;

    if (!couponId || !userId || !bookingId) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const coupon = db.data.coupons.find(c => c.id === couponId);
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    // Record usage
    const usage = {
      id: db.data.nextCouponUsageId++,
      coupon_id: couponId,
      user_id: userId,
      booking_id: bookingId,
      discount_amount: discountAmount,
      used_at: new Date().toISOString()
    };

    db.data.coupon_usage.push(usage);
    coupon.used_count++;
    db.save();

    res.json({ message: 'Coupon applied successfully', usage });
  } catch (error) {
    console.error('Apply coupon error:', error);
    res.status(500).json({ message: 'Failed to apply coupon' });
  }
});

// Get available coupons
app.get('/api/coupons/available', (req, res) => {
  try {
    const now = new Date();
    const availableCoupons = db.data.coupons.filter(c => {
      const validFrom = new Date(c.valid_from);
      const validUntil = new Date(c.valid_until);
      return c.is_active && 
             now >= validFrom && 
             now <= validUntil && 
             c.used_count < c.usage_limit;
    });

    res.json({ coupons: availableCoupons });
  } catch (error) {
    console.error('Get coupons error:', error);
    res.status(500).json({ message: 'Failed to fetch coupons' });
  }
});

// ============================================
// PROVIDER AVAILABILITY ENDPOINTS
// ============================================

// Get provider availability
app.get('/api/provider/:providerId/availability', (req, res) => {
  try {
    const { providerId } = req.params;
    const { date } = req.query;

    let availability = db.data.provider_availability.filter(a => 
      a.provider_id === parseInt(providerId)
    );

    if (date) {
      availability = availability.filter(a => a.date === date);
    }

    // Get bookings for this provider to mark slots as booked
    const bookings = db.data.bookings.filter(b => 
      b.provider_id === parseInt(providerId) && 
      (b.status === 'pending' || b.status === 'confirmed')
    );

    res.json({ availability, bookings });
  } catch (error) {
    console.error('Get availability error:', error);
    res.status(500).json({ message: 'Failed to fetch availability' });
  }
});

// Set provider availability
app.post('/api/provider/:providerId/availability', (req, res) => {
  try {
    const { providerId } = req.params;
    const { date, timeSlots, isAvailable } = req.body;

    if (!date) {
      return res.status(400).json({ message: 'Date is required' });
    }

    // Check if availability already exists for this date
    const existingIndex = db.data.provider_availability.findIndex(a => 
      a.provider_id === parseInt(providerId) && a.date === date
    );

    if (existingIndex >= 0) {
      // Update existing
      db.data.provider_availability[existingIndex] = {
        ...db.data.provider_availability[existingIndex],
        time_slots: timeSlots || db.data.provider_availability[existingIndex].time_slots,
        is_available: isAvailable !== undefined ? isAvailable : db.data.provider_availability[existingIndex].is_available,
        updated_at: new Date().toISOString()
      };
    } else {
      // Create new
      const availability = {
        id: db.data.nextAvailabilityId++,
        provider_id: parseInt(providerId),
        date,
        time_slots: timeSlots || ['09:00-12:00', '12:00-15:00', '15:00-18:00', '18:00-21:00'],
        is_available: isAvailable !== undefined ? isAvailable : true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      db.data.provider_availability.push(availability);
    }

    db.save();
    res.json({ message: 'Availability updated successfully' });
  } catch (error) {
    console.error('Set availability error:', error);
    res.status(500).json({ message: 'Failed to update availability' });
  }
});

// Get available time slots for a specific date
app.get('/api/provider/:providerId/slots/:date', (req, res) => {
  try {
    const { providerId, date } = req.params;

    // Get provider availability
    const availability = db.data.provider_availability.find(a => 
      a.provider_id === parseInt(providerId) && a.date === date
    );

    // Default time slots if not set
    const defaultSlots = [
      { time: '09:00-12:00', label: 'Morning (9 AM - 12 PM)', available: true },
      { time: '12:00-15:00', label: 'Afternoon (12 PM - 3 PM)', available: true },
      { time: '15:00-18:00', label: 'Evening (3 PM - 6 PM)', available: true },
      { time: '18:00-21:00', label: 'Night (6 PM - 9 PM)', available: true }
    ];

    let slots = defaultSlots;

    if (availability && !availability.is_available) {
      // Provider not available on this date
      slots = slots.map(s => ({ ...s, available: false }));
    } else {
      // Check bookings for this date
      const bookings = db.data.bookings.filter(b => 
        b.provider_id === parseInt(providerId) && 
        b.service_date === date &&
        (b.status === 'pending' || b.status === 'confirmed')
      );

      // Mark booked slots as unavailable
      slots = slots.map(slot => {
        const isBooked = bookings.some(b => b.time_slot === slot.time);
        return { ...slot, available: !isBooked };
      });
    }

    res.json({ date, slots });
  } catch (error) {
    console.error('Get slots error:', error);
    res.status(500).json({ message: 'Failed to fetch time slots' });
  }
});

// ============================================
// BOOKING ENDPOINTS (Enhanced)
// ============================================

// Calculate booking price
app.post('/api/bookings/calculate-price', (req, res) => {
  try {
    const { serviceType, treatmentType, basePrice, couponCode, userId } = req.body;

    if (!basePrice) {
      return res.status(400).json({ message: 'Base price is required' });
    }

    let subtotal = parseFloat(basePrice);
    
    // Treatment type pricing (example multipliers)
    const treatmentPricing = {
      'Regular Cut': 1.0,
      'Fade Cut': 1.2,
      'Undercut': 1.3,
      'Crew Cut': 1.1,
      'Buzz Cut': 0.9,
      'French Beard': 1.2,
      'Full Beard Trim': 1.3,
      'Goatee': 1.1
    };

    if (treatmentType && treatmentPricing[treatmentType]) {
      subtotal = subtotal * treatmentPricing[treatmentType];
    }

    // Service charges (5%)
    const serviceCharge = subtotal * 0.05;
    
    // GST (18%)
    const gst = subtotal * 0.18;
    
    let total = subtotal + serviceCharge + gst;
    let discount = 0;
    let couponDetails = null;

    // Apply coupon if provided
    if (couponCode) {
      const coupon = db.data.coupons.find(c => 
        c.code.toUpperCase() === couponCode.toUpperCase() && c.is_active
      );

      if (coupon) {
        const now = new Date();
        const validFrom = new Date(coupon.valid_from);
        const validUntil = new Date(coupon.valid_until);

        if (now >= validFrom && now <= validUntil && total >= coupon.min_order) {
          if (coupon.discount_type === 'percentage') {
            discount = (total * coupon.discount_value) / 100;
            if (discount > coupon.max_discount) {
              discount = coupon.max_discount;
            }
          } else {
            discount = coupon.discount_value;
          }

          couponDetails = {
            id: coupon.id,
            code: coupon.code,
            discount_type: coupon.discount_type,
            discount_value: coupon.discount_value
          };
        }
      }
    }

    const finalTotal = total - discount;

    res.json({
      breakdown: {
        subtotal: subtotal.toFixed(2),
        service_charge: serviceCharge.toFixed(2),
        gst: gst.toFixed(2),
        discount: discount.toFixed(2),
        total: finalTotal.toFixed(2)
      },
      coupon: couponDetails
    });
  } catch (error) {
    console.error('Calculate price error:', error);
    res.status(500).json({ message: 'Failed to calculate price' });
  }
});

// Start server
server.listen(PORT, () => {
  console.log(`\n🚀 QuickServ Backend Server Running`);
  console.log(`📍 URL: http://localhost:${PORT}`);
  console.log(`💾 Database: JSON File (database.json)`);
  console.log(`🗄️  Database Console: http://localhost:${PORT}/db-console`);
  console.log(`🔌 Socket.io: Real-time features enabled`);
  console.log(`💳 Razorpay: Payment integration enabled`);
  console.log(`\n✅ Available endpoints:`);
  console.log(`   POST /api/auth/register/customer`);
  console.log(`   POST /api/auth/register/provider`);
  console.log(`   POST /api/auth/register/admin`);
  console.log(`   POST /api/auth/login`);
  console.log(`   GET  /api/users/me`);
  console.log(`   GET  /api/bookings`);
  console.log(`   POST /api/bookings`);
  console.log(`\n👤 Profile Endpoints:`);
  console.log(`   GET  /api/profile`);
  console.log(`   PUT  /api/profile/update`);
  console.log(`\n📂 Category Endpoints:`);
  console.log(`   GET  /api/categories`);
  console.log(`   GET  /api/categories/:id`);
  console.log(`   POST /api/categories (admin only)`);
  console.log(`   PUT  /api/categories/:id (admin only)`);
  console.log(`   DELETE /api/categories/:id (admin only)`);
  console.log(`\n📅 Booking Module Endpoints:`);
  console.log(`   POST /api/booking/create`);
  console.log(`   GET  /api/booking/customer/:id`);
  console.log(`   GET  /api/booking/provider/:id`);
  console.log(`   PUT  /api/booking/status/:bookingId`);
  console.log(`\n👔 Provider Module Endpoints:`);
  console.log(`   GET  /api/provider/byCategory/:categoryId`);
  console.log(`   GET  /api/provider/byLocation/:location`);
  console.log(`   GET  /api/providers (with optional filters)`);
  console.log(`   GET  /api/provider/:id`);
  console.log(`   PUT  /api/provider/:id`);
  console.log(`   PUT  /api/provider/availability`);
  console.log(`\n💳 Payment Endpoints:`);
  console.log(`   POST /api/payments/create-order`);
  console.log(`   POST /api/payments/verify`);
  console.log(`   GET  /api/payments/user`);
  console.log(`   GET  /api/wallet`);
  console.log(`   POST /api/wallet/add`);
  console.log(`\n🔔 Notification Endpoints:`);
  console.log(`   GET  /api/notifications`);
  console.log(`   PUT  /api/notifications/:id/read`);
  console.log(`   PUT  /api/notifications/read-all`);
  console.log(`\n⭐ Review Endpoints:`);
  console.log(`   POST /api/reviews`);
  console.log(`   GET  /api/reviews/provider/:providerId`);
  console.log(`   GET  /api/reviews/customer/:customerId`);
  console.log(`   GET  /api/reviews (admin only)`);
  console.log(`   PUT  /api/reviews/:reviewId`);
  console.log(`   DELETE /api/reviews/:reviewId`);
  console.log(`   PUT  /api/reviews/:reviewId/flag (admin only)`);
  console.log(`   GET  /api/providers/:providerId/rating`);
  console.log(`\n🔧 Other Endpoints:`);
  console.log(`   GET  /api/health`);
  console.log(`   GET  /db-console (Database Console)\n`);
});
