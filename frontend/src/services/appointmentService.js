import apiClient from './apiClient';

const appointmentService = {
  // Create new appointment
  createAppointment: async (appointmentData) => {
    try {
      const response = await apiClient.post('/appointments', appointmentData);
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },

  // Get user's appointments
  getMyAppointments: async () => {
    try {
      const response = await apiClient.get('/appointments/my-appointments');
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },

  // Get appointment by ID
  getAppointment: async (appointmentId) => {
    try {
      const response = await apiClient.get(`/appointments/${appointmentId}`);
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },

  // Update appointment
  updateAppointment: async (appointmentId, updateData) => {
    try {
      const response = await apiClient.put(`/appointments/${appointmentId}`, updateData);
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },

  // Cancel appointment
  cancelAppointment: async (appointmentId) => {
    try {
      const response = await apiClient.patch(`/appointments/${appointmentId}/cancel`);
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete appointment
  deleteAppointment: async (appointmentId) => {
    try {
      const response = await apiClient.delete(`/appointments/${appointmentId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get upcoming appointments
  getUpcomingAppointments: async (days = 7) => {
    try {
      const response = await apiClient.get(`/appointments/upcoming/list?days=${days}`);
      return response.data.data;
    } catch (error) {
      throw error;
    }
  }
};

export default appointmentService;