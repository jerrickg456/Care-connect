const { query } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  constructor(userData) {
    this.id = userData.id;
    this.name = userData.name;
    this.email = userData.email;
    this.password = userData.password;
    this.age = userData.age;
    this.phone = userData.phone;
    this.created_at = userData.created_at;
    this.updated_at = userData.updated_at;
  }

  // Create a new user
  static async create(userData) {
    const { name, email, password, age, phone } = userData;
    
    try {
      // Hash password
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(password, saltRounds);
      
      // Insert user into database
      const result = await query(
        'INSERT INTO users (name, email, password, age, phone) VALUES (?, ?, ?, ?, ?)',
        [name, email, hashedPassword, age, phone]
      );
      
      // Return user without password
      const newUser = await User.findById(result.insertId);
      return newUser;
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new Error('Email already exists');
      }
      throw error;
    }
  }

  // Find user by ID
  static async findById(id) {
    try {
      const results = await query('SELECT * FROM users WHERE id = ?', [id]);
      
      if (results.length === 0) {
        return null;
      }
      
      const user = new User(results[0]);
      delete user.password; // Remove password from returned object
      return user;
    } catch (error) {
      throw error;
    }
  }

  // Find user by email
  static async findByEmail(email) {
    try {
      const results = await query('SELECT * FROM users WHERE email = ?', [email]);
      
      if (results.length === 0) {
        return null;
      }
      
      return new User(results[0]);
    } catch (error) {
      throw error;
    }
  }

  // Verify password
  static async verifyPassword(plainPassword, hashedPassword) {
    try {
      return await bcrypt.compare(plainPassword, hashedPassword);
    } catch (error) {
      throw error;
    }
  }

  // Update user information
  static async update(id, updateData) {
    try {
      const { name, age, phone } = updateData;
      
      await query(
        'UPDATE users SET name = ?, age = ?, phone = ? WHERE id = ?',
        [name, age, phone, id]
      );
      
      return await User.findById(id);
    } catch (error) {
      throw error;
    }
  }

  // Delete user
  static async delete(id) {
    try {
      const result = await query('DELETE FROM users WHERE id = ?', [id]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  // Get all users (admin function)
  static async findAll() {
    try {
      const results = await query('SELECT id, name, email, age, phone, created_at FROM users ORDER BY created_at DESC');
      return results.map(userData => new User(userData));
    } catch (error) {
      throw error;
    }
  }

  // Validate user data
  static validateUserData(userData) {
    const { name, email, password, age, phone } = userData;
    const errors = [];

    // Name validation
    if (!name || name.trim().length < 2) {
      errors.push('Name must be at least 2 characters long');
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      errors.push('Valid email is required');
    }

    // Password validation
    if (!password || password.length < 6) {
      errors.push('Password must be at least 6 characters long');
    }

    // Age validation
    if (!age || age < 1 || age > 150) {
      errors.push('Age must be between 1 and 150');
    }

    // Phone validation
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    if (!phone || !phoneRegex.test(phone.replace(/\s/g, ''))) {
      errors.push('Valid phone number is required');
    }

    return errors;
  }

  // Remove password from user object
  toJSON() {
    const user = { ...this };
    delete user.password;
    return user;
  }
}

module.exports = User;