import apiClient from './apiClient';

const voiceService = {
  // Start web-based voice call
  startWebCall: async () => {
    try {
      const response = await apiClient.post('/voice/start-web-call');
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },

  // Start phone call
  startPhoneCall: async (phoneNumber) => {
    try {
      const response = await apiClient.post('/voice/start-call', { phoneNumber });
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },

  // Get call status
  getCallStatus: async (callId) => {
    try {
      const response = await apiClient.get(`/voice/call/${callId}`);
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },

  // Test n8n webhook connection
  testN8NConnection: async () => {
    try {
      const response = await apiClient.post('/voice/test-n8n');
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

export default voiceService;