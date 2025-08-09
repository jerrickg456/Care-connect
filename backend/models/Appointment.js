const { query } = require('../config/database');

class Appointment {
  constructor(appointmentData) {
    this.id = appointmentData.id;
    this.user_id = appointmentData.user_id;
    this.conversation_data = appointmentData.conversation_data;
    this.appointment_date = appointmentData.appointment_date;
    this.doctor_name = appointmentData.doctor_name;
    this.department = appointmentData.department;
    this.status = appointmentData.status;
    this.notes = appointmentData.notes;
    this.created_at = appointmentData.created_at;
    this.updated_at = appointmentData.updated_at;
  }

  // Create a new appointment
  static async create(appointmentData) {
    const { 
      user_id, 
      conversation_data, 
      appointment_date, 
      doctor_name, 
      department, 
      status = 'pending',
      notes 
    } = appointmentData;
    
    try {
      const result = await query(
        `INSERT INTO appointments 
         (user_id, conversation_data, appointment_date, doctor_name, department, status, notes) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          user_id, 
          JSON.stringify(conversation_data), 
          appointment_date, 
          doctor_name, 
          department, 
          status, 
          notes
        ]
      );
      
      return await Appointment.findById(result.insertId);
    } catch (error) {
      throw error;
    }
  }

  // Find appointment by ID
  static async findById(id) {
    try {
      const results = await query(`
        SELECT a.*, u.name as user_name, u.email as user_email, u.phone as user_phone
        FROM appointments a
        JOIN users u ON a.user_id = u.id
        WHERE a.id = ?
      `, [id]);
      
      if (results.length === 0) {
        return null;
      }
      
      const appointment = new Appointment(results[0]);
      appointment.user_name = results[0].user_name;
      appointment.user_email = results[0].user_email;
      appointment.user_phone = results[0].user_phone;
      
      // Parse conversation_data if it's a string
      if (typeof appointment.conversation_data === 'string') {
        try {
          appointment.conversation_data = JSON.parse(appointment.conversation_data);
        } catch (e) {
          appointment.conversation_data = {};
        }
      }
      
      return appointment;
    } catch (error) {
      throw error;
    }
  }

  // Find appointments by user ID
  static async findByUserId(userId) {
    try {
      const results = await query(`
        SELECT a.*, u.name as user_name, u.email as user_email
        FROM appointments a
        JOIN users u ON a.user_id = u.id
        WHERE a.user_id = ?
        ORDER BY a.created_at DESC
      `, [userId]);
      
      return results.map(row => {
        const appointment = new Appointment(row);
        appointment.user_name = row.user_name;
        appointment.user_email = row.user_email;
        
        // Parse conversation_data if it's a string
        if (typeof appointment.conversation_data === 'string') {
          try {
            appointment.conversation_data = JSON.parse(appointment.conversation_data);
          } catch (e) {
            appointment.conversation_data = {};
          }
        }
        
        return appointment;
      });
    } catch (error) {
      throw error;
    }
  }

  // Update appointment
  static async update(id, updateData) {
    try {
      const { 
        appointment_date, 
        doctor_name, 
        department, 
        status, 
        notes,
        conversation_data 
      } = updateData;
      
      const setClause = [];
      const values = [];
      
      if (appointment_date !== undefined) {
        setClause.push('appointment_date = ?');
        values.push(appointment_date);
      }
      
      if (doctor_name !== undefined) {
        setClause.push('doctor_name = ?');
        values.push(doctor_name);
      }
      
      if (department !== undefined) {
        setClause.push('department = ?');
        values.push(department);
      }
      
      if (status !== undefined) {
        setClause.push('status = ?');
        values.push(status);
      }
      
      if (notes !== undefined) {
        setClause.push('notes = ?');
        values.push(notes);
      }
      
      if (conversation_data !== undefined) {
        setClause.push('conversation_data = ?');
        values.push(JSON.stringify(conversation_data));
      }
      
      if (setClause.length === 0) {
        throw new Error('No fields to update');
      }
      
      values.push(id);
      
      await query(
        `UPDATE appointments SET ${setClause.join(', ')} WHERE id = ?`,
        values
      );
      
      return await Appointment.findById(id);
    } catch (error) {
      throw error;
    }
  }

  // Delete appointment
  static async delete(id) {
    try {
      const result = await query('DELETE FROM appointments WHERE id = ?', [id]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  // Get all appointments (admin function)
  static async findAll(limit = 50, offset = 0) {
    try {
      const results = await query(`
        SELECT a.*, u.name as user_name, u.email as user_email, u.phone as user_phone
        FROM appointments a
        JOIN users u ON a.user_id = u.id
        ORDER BY a.created_at DESC
        LIMIT ? OFFSET ?
      `, [limit, offset]);
      
      return results.map(row => {
        const appointment = new Appointment(row);
        appointment.user_name = row.user_name;
        appointment.user_email = row.user_email;
        appointment.user_phone = row.user_phone;
        
        // Parse conversation_data if it's a string
        if (typeof appointment.conversation_data === 'string') {
          try {
            appointment.conversation_data = JSON.parse(appointment.conversation_data);
          } catch (e) {
            appointment.conversation_data = {};
          }
        }
        
        return appointment;
      });
    } catch (error) {
      throw error;
    }
  }

  // Get appointments by status
  static async findByStatus(status) {
    try {
      const results = await query(`
        SELECT a.*, u.name as user_name, u.email as user_email, u.phone as user_phone
        FROM appointments a
        JOIN users u ON a.user_id = u.id
        WHERE a.status = ?
        ORDER BY a.appointment_date ASC
      `, [status]);
      
      return results.map(row => {
        const appointment = new Appointment(row);
        appointment.user_name = row.user_name;
        appointment.user_email = row.user_email;
        appointment.user_phone = row.user_phone;
        
        // Parse conversation_data if it's a string
        if (typeof appointment.conversation_data === 'string') {
          try {
            appointment.conversation_data = JSON.parse(appointment.conversation_data);
          } catch (e) {
            appointment.conversation_data = {};
          }
        }
        
        return appointment;
      });
    } catch (error) {
      throw error;
    }
  }

  // Get upcoming appointments
  static async findUpcoming(days = 7) {
    try {
      const results = await query(`
        SELECT a.*, u.name as user_name, u.email as user_email, u.phone as user_phone
        FROM appointments a
        JOIN users u ON a.user_id = u.id
        WHERE a.appointment_date >= NOW() 
        AND a.appointment_date <= DATE_ADD(NOW(), INTERVAL ? DAY)
        AND a.status IN ('pending', 'confirmed')
        ORDER BY a.appointment_date ASC
      `, [days]);
      
      return results.map(row => {
        const appointment = new Appointment(row);
        appointment.user_name = row.user_name;
        appointment.user_email = row.user_email;
        appointment.user_phone = row.user_phone;
        
        // Parse conversation_data if it's a string
        if (typeof appointment.conversation_data === 'string') {
          try {
            appointment.conversation_data = JSON.parse(appointment.conversation_data);
          } catch (e) {
            appointment.conversation_data = {};
          }
        }
        
        return appointment;
      });
    } catch (error) {
      throw error;
    }
  }

  // Validate appointment data
  static validateAppointmentData(appointmentData) {
    const { user_id, appointment_date, doctor_name, department } = appointmentData;
    const errors = [];

    // User ID validation
    if (!user_id || isNaN(parseInt(user_id))) {
      errors.push('Valid user ID is required');
    }

    // Appointment date validation
    if (!appointment_date) {
      errors.push('Appointment date is required');
    } else {
      const appointmentTime = new Date(appointment_date);
      const now = new Date();
      
      if (appointmentTime <= now) {
        errors.push('Appointment date must be in the future');
      }
    }

    // Doctor name validation
    if (!doctor_name || doctor_name.trim().length < 2) {
      errors.push('Doctor name must be at least 2 characters long');
    }

    // Department validation
    if (!department || department.trim().length < 2) {
      errors.push('Department must be at least 2 characters long');
    }

    return errors;
  }
}

module.exports = Appointment;