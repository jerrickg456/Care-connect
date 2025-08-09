const express = require('express');
const axios = require('axios');
const { query } = require('../config/database'); // Use your database helper
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Vapi webhook endpoint for receiving conversation data
router.post('/webhook', async (req, res) => {
  try {
    const { 
      type, 
      call,
      message,
      transcript,
      user_id,
      conversation_data 
    } = req.body;

    console.log('Vapi webhook received:', { type, callId: call?.id, user_id});

    // Handle different webhook types
    switch (type) {
      case 'call-start':
        console.log('Call started:', call?.id);
        break;

      case 'call-end':
        console.log('Call ended:', call?.id);
        
        // Process conversation data and create appointment
        if (conversation_data && user_id) {
          await processConversationData(conversation_data, user_id);
        }
        break;

      case 'transcript':
        console.log('Transcript received:', transcript);
        break;

      case 'message':
        console.log('Message received:', message);
        break;

      default:
        console.log('Unknown webhook type:', type);
    }

    // Send data to n8n webhook (using your specific URL)
    if (process.env.N8N_WEBHOOK_URL) {
      await sendToN8N({
        type,
        call,
        message,
        transcript,
        user_id,
        conversation_data,
        timestamp: new Date().toISOString()
      });
    }

    res.status(200).json({
      success: true,
      message: 'Webhook processed successfully'
    });

  } catch (error) {
    console.error('Vapi webhook error:', error);
    res.status(500).json({
      success: false,
      message: 'Webhook processing failed'
    });
  }
});

// Start Vapi call
router.post('/start-call', authenticateToken, async (req, res) => {
  try {
    const { phoneNumber } = req.body;

    if (!process.env.VAPI_API_KEY || !process.env.VAPI_ASSISTANT_ID) {
      return res.status(500).json({
        success: false,
        message: 'Vapi configuration missing'
      });
    }

    // Create Vapi call
    const vapiResponse = await axios.post('https://api.vapi.ai/call', {
      assistantId: process.env.VAPI_ASSISTANT_ID, // Corrected from previous error
      phoneNumber,
      metadata: {
        user_id: req.user.id,
        user_name: req.user.name,
        user_email: req.user.email
      }
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.VAPI_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    res.status(200).json({
      success: true,
      message: 'Call started successfully',
      data: vapiResponse.data
    });

  } catch (error) {
    console.error('Start call error:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to start call'
    });
  }
});

// Start web call (browser-based)
router.post('/start-web-call', authenticateToken, async (req, res) => {
  try {
    if (!process.env.VAPI_API_KEY || !process.env.VAPI_ASSISTANT_ID) {
      return res.status(500).json({
        success: false,
        message: 'Vapi configuration missing'
      });
    }

    // Create Vapi web call
    const vapiResponse = await axios.post('https://api.vapi.ai/call/web', {
      assistantId: process.env.VAPI_ASSISTANT_ID, // Corrected from previous error
      metadata: {
        user_id: req.user.id,
        user_name: req.user.name,
        user_email: req.user.email
      }
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.VAPI_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    res.status(200).json({
      success: true,
      message: 'Web call started successfully',
      data: vapiResponse.data
    });

  } catch (error) {
    console.error('Start web call error:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to start web call'
    });
  }
});

// Get call status
router.get('/call/:callId', authenticateToken, async (req, res) => {
  try {
    const { callId } = req.params;

    if (!process.env.VAPI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: 'Vapi API key missing'
      });
    }

    const vapiResponse = await axios.get(`https://api.vapi.ai/call/${callId}`, {
      headers: {
        'Authorization': `Bearer ${process.env.VAPI_API_KEY}`
      }
    });

    res.status(200).json({
      success: true,
      data: vapiResponse.data
    });

  } catch (error) {
    console.error('Get call status error:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to get call status'
    });
  }
});

// Process conversation data and create appointment (FIXED - using raw SQL)
async function processConversationData(conversationData, userId) {
  try {
    // Extract appointment details from conversation data
    const {
      appointment_date,
      doctor_name,
      department,
      notes,
      transcript
    } = conversationData;

    // Create appointment if we have the required data
    if (appointment_date && doctor_name && department) {
      const result = await query(
        `INSERT INTO appointments (user_id, conversation_data, appointment_date, doctor_name, department, status, notes) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          JSON.stringify({ transcript, ...conversationData }),
          new Date(appointment_date),
          doctor_name,
          department,
          'pending',
          notes || transcript
        ]
      );

      console.log('Appointment created from conversation:', result.insertId);
      return { id: result.insertId, ...conversationData };
    } else {
      console.log('Insufficient data to create appointment:', conversationData);
    }
  } catch (error) {
    console.error('Error processing conversation data:', error);
    throw error;
  }
}

// Send data to n8n webhook (UPDATED with your specific URL)
async function sendToN8N(data) {
  try {
    const webhookUrl = 'https://jerrick456.app.n8n.cloud/webhook/d343037f-da8f-4c7a-9733-903cf904bd04';
    
    const response = await axios.post(webhookUrl, data, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000 // 10 second timeout
    });

    console.log('Data sent to n8n successfully:', response.status);
    return response.data;
  } catch (error) {
    console.error('Error sending data to n8n:', error.message);
    throw error;
  }
}

// Test n8n webhook connection
router.post('/test-n8n', authenticateToken, async (req, res) => {
  try {
    const testData = {
      type: 'test',
      user_id: req.user.id,
      message: 'Test message from Hospital AI Voice Agent',
      timestamp: new Date().toISOString()
    };

    await sendToN8N(testData);

    res.status(200).json({
      success: true,
      message: 'Test data sent to n8n successfully'
    });

  } catch (error) {
    console.error('n8n test error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send test data to n8n'
    });
  }
});

module.exports = router;
