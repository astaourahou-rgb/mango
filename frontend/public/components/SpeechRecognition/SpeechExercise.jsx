import React, { useState, useRef, useEffect } from 'react';
import { useSpeech } from '../../contexts/SpeechContext';
import './SpeechExercise.css';

const SpeechExercise = ({ exercise, onComplete, accent = 'en-US' }) => {
  const {
    isRecording,
    recordingTime,
    recordingError,
    startRecording,
    stopRecording,
    analyzePronunciation,
    maxRecordingTime
  } = useSpeech();

  const [audioBlob, setAudioBlob] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState(null);
  const [waveform, setWaveform] = useState([]);
  
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const mediaStreamRef = useRef(null);

  useEffect(() => {
    // Nettoyage
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startRecordingWithVisualization = async () => {
    try {
      setLocalError(null);
      const stream = await startRecording();
      mediaStreamRef.current = stream;
      startWaveformVisualization(stream);
    } catch (error) {
      setLocalError(error.message);
    }
  };

  const startWaveformVisualization = (stream) => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioContextRef.current = new AudioContext();
      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      
      source.connect(analyserRef.current);
      analyserRef.current.fftSize = 256;
      
      const bufferLength = analyserRef.current.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      const draw = () => {
        if (!analyserRef.current) return;
        
        animationRef.current = requestAnimationFrame(draw);
        analyserRef.current.getByteTimeDomainData(dataArray);
        
        const normalizedData = Array.from(dataArray)
          .slice(0, 50)
          .map(value => (value - 128) / 128);
        
        setWaveform(normalizedData);
      };
      
      draw();
    } catch (error) {
      console.error('Waveform error:', error);
    }
  };

  const handleStopRecording = async () => {
    const blob = stopRecording();
    setAudioBlob(blob);
    
    if (blob && exercise?.text) {
      setLoading(true);
      try {
        const analysis = await analyzePronunciation(blob, exercise.text, accent);
        setFeedback(analysis);
        
        if (onComplete) {
          onComplete({
            ...analysis,
            audioBlob: blob
          });
        }
      } catch (error) {
        setLocalError('Erreur lors de l\'analyse de la prononciation');
        console.error('Analysis error:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  const renderWaveform = () => {
    if (!canvasRef.current || waveform.length === 0) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    ctx.clearRect(0, 0, width, height);
    
    // Ligne de base
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // Onde sonore
    ctx.beginPath();
    ctx.strokeStyle = isRecording ? '#4CAF50' : '#2196F3';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    const sliceWidth = width / waveform.length;
    let x = 0;
    
    for (let i = 0; i < waveform.length; i++) {
      const y = height / 2 + waveform[i] * (height / 2) * 0.8;
      
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
      
      x += sliceWidth;
    }
    
    ctx.stroke();
  };

  useEffect(() => {
    renderWaveform();
  }, [waveform, isRecording]);

  const handlePlayNativeAudio = () => {
    if (exercise?.audioUrl) {
      const audio = new Audio(exercise.audioUrl);
      audio.play().catch(err => {
        console.error('Play error:', err);
        setLocalError('Erreur de lecture audio');
      });
    }
  };

  const handlePlayback = () => {
    if (audioBlob) {
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      audio.play().catch(err => {
        console.error('Playback error:', err);
        setLocalError('Erreur de lecture');
      });
      
      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
      };
    }
  };

  const getScoreColor = (score) => {
    if (score >= 90) return '#4CAF50';
    if (score >= 70) return '#FFC107';
    return '#F44336';
  };

  return (
    <div className="speech-exercise">
      <div className="exercise-header">
        <h3>🎤 Exercice de prononciation</h3>
        <div className="reference-text">
          <p className="text-to-pronounce">{exercise?.text}</p>
          {exercise?.translation && (
            <p className="translation">
              <small>Traduction : {exercise.translation}</small>
            </p>
          )}
          {exercise?.phonetic && (
            <p className="phonetic">
              <small>Phonétique : /{exercise.phonetic}/</small>
            </p>
          )}
        </div>
        
        {exercise?.audioUrl && (
          <button 
            className="play-native-button"
            onClick={handlePlayNativeAudio}
            disabled={isRecording}
          >
            🔊 Écouter la prononciation native
          </button>
        )}
      </div>

      <div className="recording-section">
        <div className="waveform-container">
          <canvas 
            ref={canvasRef}
            width={400}
            height={100}
            className="waveform-canvas"
          />
          
          {isRecording && (
            <div className="recording-info">
              <div className="recording-indicator">
                <span className="recording-dot"></span>
                Enregistrement...
              </div>
              <div className="recording-timer">
                {recordingTime}s / {maxRecordingTime}s
              </div>
            </div>
          )}
        </div>
        
        <div className="controls">
          {!isRecording ? (
            <button
              className="record-button start"
              onClick={startRecordingWithVisualization}
              disabled={loading || !exercise?.text}
            >
              🎤 Commencer l'enregistrement
            </button>
          ) : (
            <button
              className="record-button stop"
              onClick={handleStopRecording}
            >
              ⏹️ Arrêter l'enregistrement
            </button>
          )}
          
          {audioBlob && !isRecording && (
            <button
              className="playback-button"
              onClick={handlePlayback}
              disabled={loading}
            >
              🔊 Réécouter
            </button>
          )}
        </div>
        
        {recordingError && (
          <div className="error-message">
            ⚠️ {recordingError}
          </div>
        )}
        
        {localError && (
          <div className="error-message">
            ⚠️ {localError}
          </div>
        )}
      </div>

      {loading && (
        <div className="loading-analysis">
          <div className="spinner"></div>
          <p>Analyse de votre prononciation...</p>
        </div>
      )}

      {feedback && !loading && (
        <div className="feedback-section">
          <div className="score-display">
            <div 
              className="score-circle"
              style={{ 
                background: `conic-gradient(${getScoreColor(feedback.pronunciationScore)} ${feedback.pronunciationScore * 3.6}deg, #e0e0e0 0deg)` 
              }}
            >
              <span className="score-value">{feedback.pronunciationScore}%</span>
            </div>
            <div className="score-label">Précision</div>
            <div className="score-comment">
              {feedback.pronunciationScore >= 90 && 'Excellent ! 🎉'}
              {feedback.pronunciationScore >= 70 && feedback.pronunciationScore < 90 && 'Bon travail ! 👍'}
              {feedback.pronunciationScore < 70 && 'Continuez à pratiquer ! 💪'}
            </div>
          </div>
          
          <div className="detailed-feedback">
            <h4>📊 Analyse détaillée</h4>
            
            {feedback.wordAnalysis?.length > 0 ? (
              <div className="word-analysis">
                <h5>Mots analysés :</h5>
                <div className="words-grid">
                  {feedback.wordAnalysis.map((word, index) => (
                    <div 
                      key={index}
                      className={`word-item ${word.needsImprovement ? 'needs-work' : 'good'}`}
                    >
                      <div className="word-header">
                        <span className="word-target">{word.word}</span>
                        <span className="word-score">
                          {Math.round((word.similarity || 0) * 100)}%
                        </span>
                      </div>
                      {word.recognized && word.recognized !== word.word && (
                        <div className="word-recognized">
                          Vous avez dit : <strong>{word.recognized}</strong>
                        </div>
                      )}
                      {word.needsImprovement && (
                        <div className="word-suggestion">
                          💡 Pratiquez ce mot
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="no-analysis">Aucune analyse de mots disponible</p>
            )}
            
            {feedback.suggestions?.length > 0 && (
              <div className="suggestions">
                <h5>💡 Suggestions d'amélioration :</h5>
                <ul>
                  {feedback.suggestions.map((suggestion, index) => (
                    <li key={index}>{suggestion}</li>
                  ))}
                </ul>
              </div>
            )}
            
            <div className="confidence-level">
              <h5>Niveau de confiance :</h5>
              <div className="confidence-bar">
                <div 
                  className="confidence-fill"
                  style={{ width: `${(feedback.confidence || 0) * 100}%` }}
                />
                <span className="confidence-value">
                  {Math.round((feedback.confidence || 0) * 100)}%
                </span>
              </div>
            </div>
          </div>
          
          <div className="action-buttons">
            <button
              className="retry-button"
              onClick={() => {
                setFeedback(null);
                setAudioBlob(null);
                setLocalError(null);
              }}
            >
              🔄 Réessayer
            </button>
            
            <button
              className="continue-button"
              onClick={() => {
                if (onComplete) {
                  onComplete(feedback);
                }
              }}
            >
              ✅ Continuer
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SpeechExercise;