import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mic, 
  MicOff, 
  Phone, 
  ArrowLeft, 
  Heart, 
  Waves,
  Activity,
  Calendar,
  User,
  Clock,
  PhoneCall
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import voiceService from '../services/voiceService';
import Button from '../components/Button';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const VoiceAgent = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isRecording, setIsRecording] = useState(false);
  const [callStatus, setCallStatus] = useState(null);
  const [callId, setCallId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [audioLevel, setAudioLevel] = useState(0);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    checkMicrophonePermission();
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const checkMicrophonePermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setVoiceEnabled(true);
      setupAudioAnalyser(stream);
      stream.getTracks().forEach(track => track.stop());
    } catch (error) {
      console.error('Microphone permission denied:', error);
      setVoiceEnabled(false);
      toast.error('Microphone access is required for voice chat');
    }
  };

  const setupAudioAnalyser = (stream) => {
    audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    analyserRef.current = audioContextRef.current.createAnalyser();
    const source = audioContextRef.current.createMediaStreamSource(stream);
    source.connect(analyserRef.current);
    analyserRef.current.fftSize = 256;
  };

  const updateAudioLevel = () => {
    if (!analyserRef.current) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyserRef.current.getByteFrequencyData(dataArray);

    const average = dataArray.reduce((a, b) => a + b) / bufferLength;
    setAudioLevel(average / 255);

    if (isRecording) {
      animationRef.current = requestAnimationFrame(updateAudioLevel);
    }
  };

  const startVoiceChat = async () => {
    if (!voiceEnabled) {
      toast.error('Please enable microphone access');
      return;
    }

    try {
      setLoading(true);
      
      // Start web call with Vapi
      const callData = await voiceService.startWebCall();
      
      setCallId(callData.call_id);
      setCallStatus('connecting');
      setIsRecording(true);
      
      toast.success('Connecting to AI voice assistant...');
      
      // Start recording
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      setMediaRecorder(recorder);
      
      recorder.start();
      updateAudioLevel();
      
      // Simulate call progression
      setTimeout(() => {
        setCallStatus('connected');
        toast.success('Connected! You can now speak with our AI assistant.');
      }, 2000);
      
    } catch (error) {
      console.error('Failed to start voice chat:', error);
      toast.error('Failed to start voice chat. Please try again.');
      setCallStatus(null);
      setIsRecording(false);
    } finally {
      setLoading(false);
    }
  };

  const stopVoiceChat = () => {
    setIsRecording(false);
    setCallStatus(null);
    setCallId(null);
    setAudioLevel(0);
    
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      mediaRecorder.stream.getTracks().forEach(track => track.stop());
    }
    
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    
    toast.success('Voice chat ended. Check your dashboard for appointment updates.');
  };

  const testN8NConnection = async () => {
    try {
      setLoading(true);
      await voiceService.testN8NConnection();
      toast.success('n8n webhook connection test successful!');
    } catch (error) {
      console.error('n8n test failed:', error);
      toast.error('n8n webhook test failed. Please check configuration.');
    } finally {
      setLoading(false);
    }
  };

  const getCallStatusColor = () => {
    switch (callStatus) {
      case 'connecting':
        return 'bg-yellow-100 text-yellow-800';
      case 'connected':
        return 'bg-green-100 text-green-800';
      case 'ended':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  const getCallStatusText = () => {
    switch (callStatus) {
      case 'connecting':
        return 'Connecting...';
      case 'connected':
        return 'Connected - Listening';
      case 'ended':
        return 'Call Ended';
      default:
        return 'Ready to Connect';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-medical">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Link 
                to="/dashboard" 
                className="text-gray-600 hover:text-gray-900 transition-colors"
                data-testid="link-back"
              >
                <ArrowLeft className="w-6 h-6" />
              </Link>
              <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">AI Voice Assistant</h1>
            </div>
            
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <User className="w-4 h-4" />
              <span>{user?.name}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Voice Assistant</h2>
          <p className="text-gray-600">Book appointments naturally using voice commands</p>
        </div>

        {/* Voice Interface */}
        <div className="max-w-2xl mx-auto">
          <Card className="text-center p-8 mb-6">
            
            {/* Voice Status */}
            <div className="mb-8">
              <div className="flex items-center justify-center space-x-3 mb-4">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getCallStatusColor()}`}>
                  {getCallStatusText()}
                </span>
                {callId && (
                  <span className="text-xs text-gray-500">
                    Call ID: {callId.slice(0, 8)}...
                  </span>
                )}
              </div>
            </div>

            {/* Voice Visualizer */}
            <div className="mb-8">
              <motion.div
                className="relative w-32 h-32 mx-auto mb-6"
                animate={isRecording ? { scale: [1, 1.1, 1] } : { scale: 1 }}
                transition={{ duration: 1, repeat: isRecording ? Infinity : 0 }}
              >
                {/* Outer rings */}
                <AnimatePresence>
                  {isRecording && (
                    <>
                      <motion.div
                        className="absolute inset-0 border-2 border-primary-300 rounded-full"
                        initial={{ scale: 1, opacity: 0.7 }}
                        animate={{ scale: 1.5, opacity: 0 }}
                        transition={{ duration: 2, repeat: Infinity }}
                      />
                      <motion.div
                        className="absolute inset-0 border-2 border-secondary-300 rounded-full"
                        initial={{ scale: 1, opacity: 0.7 }}
                        animate={{ scale: 1.8, opacity: 0 }}
                        transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                      />
                    </>
                  )}
                </AnimatePresence>

                {/* Main button */}
                <motion.button
                  className={`
                    w-full h-full rounded-full flex items-center justify-center text-white text-3xl transition-all duration-300
                    ${isRecording 
                      ? 'bg-gradient-to-r from-red-500 to-red-600 shadow-lg' 
                      : 'bg-gradient-to-r from-primary-500 to-secondary-500 hover:shadow-xl'
                    }
                  `}
                  onClick={isRecording ? stopVoiceChat : startVoiceChat}
                  disabled={loading}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  style={{
                    boxShadow: isRecording 
                      ? `0 0 ${20 + audioLevel * 30}px rgba(239, 68, 68, 0.6)`
                      : '0 10px 25px rgba(14, 165, 233, 0.3)'
                  }}
                  data-testid="voice-button"
                >
                  {loading ? (
                    <LoadingSpinner size="large" color="white" />
                  ) : isRecording ? (
                    <MicOff />
                  ) : (
                    <Mic />
                  )}
                </motion.button>
              </motion.div>

              {/* Audio level indicator */}
              {isRecording && (
                <div className="flex justify-center space-x-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="w-1 bg-primary-500 rounded-full"
                      animate={{
                        height: audioLevel > i * 0.2 ? 20 + (audioLevel * 20) : 4
                      }}
                      transition={{ duration: 0.1 }}
                    />
                  ))}
                </div>
              )}

              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {isRecording ? 'Listening...' : 'Ready to Help'}
              </h3>
              <p className="text-gray-600">
                {isRecording 
                  ? 'Speak naturally about your appointment needs'
                  : 'Click the microphone to start your voice consultation'
                }
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {!isRecording && (
                <>
                  <Button
                    variant="primary"
                    onClick={startVoiceChat}
                    disabled={loading || !voiceEnabled}
                    className="flex items-center space-x-2"
                    data-testid="button-start-voice"
                  >
                    <Mic className="w-4 h-4" />
                    <span>Start Voice Chat</span>
                  </Button>

                  <Button
                    variant="outline"
                    onClick={testN8NConnection}
                    disabled={loading}
                    className="flex items-center space-x-2"
                    data-testid="button-test-n8n"
                  >
                    <Activity className="w-4 h-4" />
                    <span>Test Connection</span>
                  </Button>
                </>
              )}

              {isRecording && (
                <Button
                  variant="danger"
                  onClick={stopVoiceChat}
                  className="flex items-center space-x-2"
                  data-testid="button-stop-voice"
                >
                  <MicOff className="w-4 h-4" />
                  <span>End Call</span>
                </Button>
              )}
            </div>
          </Card>

          {/* Instructions */}
          <Card className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">How to Use Voice Assistant</h3>
            <div className="space-y-3 text-sm text-gray-600">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-primary-600 text-xs font-bold">1</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Click Start Voice Chat</p>
                  <p>Allow microphone access when prompted</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-primary-600 text-xs font-bold">2</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Speak Naturally</p>
                  <p>Tell our AI about your appointment needs, preferred doctor, department, or date</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-primary-600 text-xs font-bold">3</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Get Confirmation</p>
                  <p>Your appointment will be processed and you'll receive an email confirmation</p>
                </div>
              </div>
            </div>
          </Card>

          {/* Sample Phrases */}
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Example Phrases</h3>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <p className="font-medium text-gray-900">Booking Appointments:</p>
                <ul className="space-y-1 text-gray-600">
                  <li>"I need to see a cardiologist next week"</li>
                  <li>"Book me with Dr. Smith on Friday"</li>
                  <li>"I need an appointment in the morning"</li>
                </ul>
              </div>
              
              <div className="space-y-2">
                <p className="font-medium text-gray-900">Specific Requests:</p>
                <ul className="space-y-1 text-gray-600">
                  <li>"I have chest pain and need urgent care"</li>
                  <li>"Schedule a routine checkup for next month"</li>
                  <li>"I need to reschedule my appointment"</li>
                </ul>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default VoiceAgent;