const express = require('express');
const Appointment = require('../models/Appointment');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Create new appointment
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { 
      conversation_data, 
      appointment_date, 
      doctor_name, 
      department, 
      notes 
    } = req.body;

    // Validate input data
    const appointmentData = {
      user_id: req.user.id,
      appointment_date,
      doctor_name,
      department
    };

    const validationErrors = Appointment.validateAppointmentData(appointmentData);
    
    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    // Create appointment
    const appointment = await Appointment.create({
      user_id: req.user.id,
      conversation_data,
      appointment_date,
      doctor_name,
      department,
      status: 'pending',
      notes
    });

    res.status(201).json({
      success: true,
      message: 'Appointment created successfully',
      data: appointment
    });

  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create appointment'
    });
  }
});

// Get user's appointments
router.get('/user/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    // Check if user can access these appointments
    if (parseInt(userId) !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const appointments = await Appointment.findByUserId(userId);

    res.status(200).json({
      success: true,
      data: appointments
    });

  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get appointments'
    });
  }
});

// Get current user's appointments
router.get('/my-appointments', authenticateToken, async (req, res) => {
  try {
    const appointments = await Appointment.findByUserId(req.user.id);

    res.status(200).json({
      success: true,
      data: appointments
    });

  } catch (error) {
    console.error('Get my appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get appointments'
    });
  }
});

// Get appointment by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const appointment = await Appointment.findById(id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check if user can access this appointment
    if (appointment.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.status(200).json({
      success: true,
      data: appointment
    });

  } catch (error) {
    console.error('Get appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get appointment'
    });
  }
});

// Update appointment
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      appointment_date, 
      doctor_name, 
      department, 
      status, 
      notes,
      conversation_data 
    } = req.body;

    // Check if appointment exists and user has access
    const existingAppointment = await Appointment.findById(id);
    
    if (!existingAppointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    if (existingAppointment.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Update appointment
    const updatedAppointment = await Appointment.update(id, {
      appointment_date,
      doctor_name,
      department,
      status,
      notes,
      conversation_data
    });

    res.status(200).json({
      success: true,
      message: 'Appointment updated successfully',
      data: updatedAppointment
    });

  } catch (error) {
    console.error('Update appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update appointment'
    });
  }
});

// Cancel appointment
router.patch('/:id/cancel', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if appointment exists and user has access
    const existingAppointment = await Appointment.findById(id);
    
    if (!existingAppointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    if (existingAppointment.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Update status to cancelled
    const updatedAppointment = await Appointment.update(id, {
      status: 'cancelled'
    });

    res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully',
      data: updatedAppointment
    });

  } catch (error) {
    console.error('Cancel appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel appointment'
    });
  }
});

// Delete appointment
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if appointment exists and user has access
    const existingAppointment = await Appointment.findById(id);
    
    if (!existingAppointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    if (existingAppointment.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Delete appointment
    const deleted = await Appointment.delete(id);

    if (deleted) {
      res.status(200).json({
        success: true,
        message: 'Appointment deleted successfully'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to delete appointment'
      });
    }

  } catch (error) {
    console.error('Delete appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete appointment'
    });
  }
});

// Get upcoming appointments
router.get('/upcoming/list', authenticateToken, async (req, res) => {
  try {
    const { days = 7 } = req.query;
    const appointments = await Appointment.findUpcoming(parseInt(days));

    // Filter to only show current user's appointments
    const userAppointments = appointments.filter(appointment => 
      appointment.user_id === req.user.id
    );

    res.status(200).json({
      success: true,
      data: userAppointments
    });

  } catch (error) {
    console.error('Get upcoming appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get upcoming appointments'
    });
  }
});

module.exports = router;