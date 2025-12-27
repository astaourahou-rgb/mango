import React, { createContext, useContext, useState, useRef, useCallback } from 'react';
import { speechService } from '../services/speechService';

const SpeechContext = createContext();

export const useSpeech = () => {
  const context = useContext(SpeechContext);
  if (!context) {
    throw new Error('useSpeech doit être utilisé dans SpeechProvider');
  }
  return context;
};

export const SpeechProvider = ({ children }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordingError, setRecordingError] = useState(null);
  const [lastAnalysis, setLastAnalysis] = useState(null);
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);

  const startRecording = useCallback(async () => {
    try {
      setRecordingError(null);
      
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 48000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      const options = { mimeType: 'audio/webm;codecs=opus' };
      mediaRecorderRef.current = new MediaRecorder(stream, options);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        stream.getTracks().forEach(track => track.stop());
      };

      // Démarrer le timer
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => {
          if (prev >= 30) { // Limite de 30 secondes
            stopRecording();
            return 30;
          }
          return prev + 1;
        });
      }, 1000);

      mediaRecorderRef.current.start(100);
      setIsRecording(true);
      
      return stream;
    } catch (error) {
      setRecordingError('Impossible d\'accéder au microphone. Veuillez vérifier les permissions.');
      console.error('Recording error:', error);
      throw error;
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      
      return new Blob(audioChunksRef.current, { type: 'audio/webm' });
    }
    return null;
  }, [isRecording]);

  const analyzePronunciation = useCallback(async (audioBlob, referenceText, accent = 'en-US') => {
    try {
      const analysis = await speechService.analyzePronunciation(audioBlob, referenceText, accent);
      setLastAnalysis(analysis);
      return analysis;
    } catch (error) {
      console.error('Analysis error:', error);
      throw error;
    }
  }, []);

  const getSpeechRecognitionSupport = useCallback(() => {
    return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
  }, []);

  const startSpeechRecognition = useCallback((lang = 'fr-FR') => {
    return new Promise((resolve, reject) => {
      if (!getSpeechRecognitionSupport()) {
        reject(new Error('Reconnaissance vocale non supportée'));
        return;
      }

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.lang = lang;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      let finalTranscript = '';

      recognition.onresult = (event) => {
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        
        resolve({
          final: finalTranscript,
          interim: interimTranscript,
          isFinal: event.results[event.results.length - 1].isFinal
        });
      };

      recognition.onerror = (event) => {
        reject(new Error(`Erreur de reconnaissance: ${event.error}`));
      };

      recognition.onend = () => {
        // Auto-restart si toujours en écoute
      };

      recognition.start();
    });
  }, [getSpeechRecognitionSupport]);

  const value = {
    isRecording,
    recordingTime,
    recordingError,
    lastAnalysis,
    startRecording,
    stopRecording,
    analyzePronunciation,
    getSpeechRecognitionSupport,
    startSpeechRecognition,
    maxRecordingTime: 30
  };

  return (
    <SpeechContext.Provider value={value}>
      {children}
    </SpeechContext.Provider>
  );
};