import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Mic, CheckCircle, Loader, XCircle, Zap } from 'lucide-react';
// Note: In a real project, you would have your apiService and Vapi hook/SDK
// import apiService from '../services/apiService'; 
// import { useVapi } from '../hooks/useVapi'; 

const VoiceAssistant = () => {
  const [error, setError] = useState('');
  const [statusLog, setStatusLog] = useState([]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isListening, setIsListening] = useState(false);

  // Helper function to add messages to our status log
  const addStatusLog = (message, type = 'info') => {
    setStatusLog(prev => [...prev, { message, type, time: new Date().toLocaleTimeString() }]);
  };

  // This would be replaced by your actual Vapi SDK initialization and event listeners
  const mockVapiSDK = {
    start: () => {
      // Simulate Vapi connection events
      setTimeout(() => {
        setIsConnecting(false);
        setIsListening(true);
        addStatusLog('Vapi call connected. Listening...', 'success');
      }, 1500);
      
      // Simulate the first message from the webhook
      setTimeout(() => {
        addStatusLog('Webhook is active. Full connection verified!', 'success');
      }, 3000);
    },
    stop: () => {
        setIsListening(false);
        setIsConnecting(false);
        addStatusLog('Call ended by user.', 'info');
    }
  };

  const handleStartCall = async () => {
    setError('');
    setIsConnecting(true);
    setStatusLog([]); // Clear previous logs
    addStatusLog('Initializing call...', 'info');

    try {
      // Step 1: Connect to your backend to get call details
      addStatusLog('Connecting to backend...', 'info');
      // const response = await apiService.post('/voice/start-web-call'); // Real API call
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call delay
      addStatusLog('Backend connected successfully.', 'success');

      // Step 2: Use the Vapi SDK to start the call
      addStatusLog('Connecting to Vapi service...', 'info');
      mockVapiSDK.start(); // This would be vapi.start(response.data) in a real app

    } catch (err) {
      const errorMessage = err.response?.data?.message || 'An unexpected error occurred.';
      setError(errorMessage);
      addStatusLog(`Error: ${errorMessage}`, 'error');
      setIsConnecting(false);
    }
  };

  const handleEndCall = () => {
    mockVapiSDK.stop();
  };

  const getIconForStatus = (type) => {
    switch (type) {
      case 'info':
        return <Loader className="w-5 h-5 animate-spin text-gray-500" />;
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Zap className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <div className="p-8 flex flex-col items-center w-full max-w-lg mx-auto">
      <h1 className="text-3xl font-bold mb-4">AI Voice Assistant</h1>
      <p className="text-gray-600 mb-8">Click the button to start your session.</p>

      {/* Error Display Area */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-6 p-4 w-full bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center space-x-3"
          >
            <AlertTriangle className="w-5 h-5" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Status Log */}
      {statusLog.length > 0 && (
        <div className="w-full bg-gray-50 rounded-lg p-4 mb-8 border border-gray-200">
          <h3 className="font-semibold text-lg mb-3">Connection Status</h3>
          <ul className="space-y-3">
            {statusLog.map((log, index) => (
              <motion.li
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center space-x-3 text-sm"
              >
                {getIconForStatus(log.type)}
                <span className="flex-grow">{log.message}</span>
                <span className="text-xs text-gray-400">{log.time}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      )}

      {/* Call Control Buttons */}
      {!isListening ? (
        <button
          onClick={handleStartCall}
          disabled={isConnecting}
          className="px-8 py-4 bg-primary-600 text-white rounded-full font-semibold shadow-lg hover:bg-primary-700 disabled:bg-gray-400 transition-all flex items-center space-x-2"
        >
          <Mic className="w-6 h-6" />
          <span>{isConnecting ? 'Connecting...' : 'Start Voice Session'}</span>
        </button>
      ) : (
        <button
          onClick={handleEndCall}
          className="px-8 py-4 bg-red-600 text-white rounded-full font-semibold shadow-lg hover:bg-red-700 transition-all flex items-center space-x-2"
        >
          <XCircle className="w-6 h-6" />
          <span>End Call</span>
        </button>
      )}
    </div>
  );
};

export default VoiceAssistant;
