import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLesson } from '../../contexts/LessonContext';
import SpeechExercise from '../SpeechRecognition/SpeechExercise';
import ExerciseRenderer from './ExerciseRenderer';
import ProgressTracker from './ProgressTracker';
import LessonResults from './LessonResults';
import './InteractiveLesson.css';

const InteractiveLesson = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { 
    getLesson, 
    completeExercise, 
    saveProgress,
    loadSavedProgress,
    isLoading 
  } = useLesson();
  
  const [lesson, setLesson] = useState(null);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [timeSpent, setTimeSpent] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [autoSaveInterval, setAutoSaveInterval] = useState(null);

  // Fonction pour charger la leçon
  const loadLesson = useCallback(async () => {
    try {
      const loadedLesson = await getLesson(id);
      if (!loadedLesson) {
        throw new Error('Leçon non trouvée');
      }
      
      setLesson(loadedLesson);
      
      // Charger la progression sauvegardée
      if (loadSavedProgress) {
        const savedProgress = await loadSavedProgress(loadedLesson.id);
        if (savedProgress) {
          setCurrentExerciseIndex(savedProgress.currentExercise || 0);
          setUserAnswers(savedProgress.answers || {});
          setTimeSpent(savedProgress.timeSpent || 0);
          
          if (savedProgress.completed) {
            setIsCompleted(true);
            setShowResults(true);
          }
        }
      }
    } catch (error) {
      console.error('Error loading lesson:', error);
      navigate('/lessons', { 
        state: { error: 'Impossible de charger cette leçon' } 
      });
    }
  }, [id, getLesson, loadSavedProgress, navigate]);

  // Charger la leçon au montage
  useEffect(() => {
    loadLesson();
    
    // Timer pour suivre le temps passé
    const timer = setInterval(() => {
      setTimeSpent(prev => prev + 1);
    }, 1000);
    
    return () => clearInterval(timer);
  }, [loadLesson]);

  // Auto-save de la progression
  useEffect(() => {
    if (lesson && currentExerciseIndex > 0) {
      const interval = setInterval(async () => {
        try {
          if (saveProgress) {
            await saveProgress({
              lessonId: lesson.id,
              currentExercise: currentExerciseIndex,
              answers: userAnswers,
              timeSpent,
              lastSaved: new Date().toISOString()
            });
          }
        } catch (error) {
          console.error('Auto-save error:', error);
        }
      }, 30000); // Toutes les 30 secondes
      
      setAutoSaveInterval(interval);
      
      return () => {
        if (interval) {
          clearInterval(interval);
        }
      };
    }
  }, [lesson, currentExerciseIndex, userAnswers, timeSpent, saveProgress]);

  // Gestionnaire de complétion d'exercice
  const handleExerciseComplete = async (exerciseId, result) => {
    if (!lesson || !lesson.exercises) return;
    
    try {
      const updatedAnswers = {
        ...userAnswers,
        [exerciseId]: {
          ...result,
          completedAt: new Date().toISOString(),
          exerciseIndex: currentExerciseIndex
        }
      };
      
      setUserAnswers(updatedAnswers);
      
      // Enregistrer la complétion
      if (completeExercise) {
        await completeExercise(lesson.id, exerciseId, result);
      }
      
      // Passer au prochain exercice ou terminer
      const nextIndex = currentExerciseIndex + 1;
      if (nextIndex < lesson.exercises.length) {
        setCurrentExerciseIndex(nextIndex);
      } else {
        await finishLesson();
      }
    } catch (error) {
      console.error('Error completing exercise:', error);
    }
  };

  // Terminer la leçon
  const finishLesson = async () => {
    if (!lesson) return;
    
    try {
      const score = calculateScore();
      
      // Sauvegarder la complétion
      if (saveProgress) {
        await saveProgress({
          lessonId: lesson.id,
          completed: true,
          score,
          timeSpent,
          answers: userAnswers,
          completedAt: new Date().toISOString()
        });
      }
      
      setIsCompleted(true);
      setShowResults(true);
      
      // Arrêter l'auto-save
      if (autoSaveInterval) {
        clearInterval(autoSaveInterval);
        setAutoSaveInterval(null);
      }
    } catch (error) {
      console.error('Error finishing lesson:', error);
    }
  };

  // Calculer le score
  const calculateScore = () => {
    if (!lesson || !lesson.exercises) return 0;
    
    let totalScore = 0;
    let completedExercises = 0;
    
    lesson.exercises.forEach(exercise => {
      const userAnswer = userAnswers[exercise.id];
      if (userAnswer && typeof userAnswer.score === 'number') {
        totalScore += userAnswer.score;
        completedExercises++;
      }
    });
    
    if (completedExercises === 0) return 0;
    
    return Math.round(totalScore / completedExercises);
  };

  // Rendu de l'exercice courant
  const renderCurrentExercise = () => {
    if (!lesson || !lesson.exercises || lesson.exercises.length === 0) {
      return (
        <div className="no-exercises">
          <p>Aucun exercice disponible pour cette leçon.</p>
        </div>
      );
    }
    
    const exercise = lesson.exercises[currentExerciseIndex];
    
    if (!exercise) {
      return (
        <div className="exercise-error">
          <p>Exercice non trouvé.</p>
        </div>
      );
    }
    
    switch (exercise.type) {
      case 'pronunciation':
        return (
          <div className="pronunciation-exercise">
            <SpeechExercise
              exercise={exercise}
              onComplete={(result) => handleExerciseComplete(exercise.id, result)}
              accent={lesson.accent || 'en-US'}
            />
          </div>
        );
        
      default:
        return (
          <div className="standard-exercise">
            <ExerciseRenderer
              exercise={exercise}
              onComplete={(result) => handleExerciseComplete(exercise.id, result)}
              userAnswer={userAnswers[exercise.id]}
            />
          </div>
        );
    }
  };

  // Formatage du temps
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Navigation entre exercices
  const goToExercise = (index) => {
    if (index >= 0 && index < lesson.exercises.length) {
      setCurrentExerciseIndex(index);
    }
  };

  // Sauvegarder et quitter
  const handleBack = async () => {
    if (saveProgress && lesson) {
      await saveProgress({
        lessonId: lesson.id,
        currentExercise: currentExerciseIndex,
        answers: userAnswers,
        timeSpent
      });
    }
    navigate('/lessons');
  };

  // États de chargement et erreurs
  if (isLoading && !lesson) {
    return (
      <div className="lesson-loading">
        <div className="spinner"></div>
        <p>Chargement de la leçon...</p>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="lesson-error">
        <p>Impossible de charger la leçon.</p>
        <button 
          className="back-button" 
          onClick={() => navigate('/lessons')}
        >
          ← Retour aux leçons
        </button>
      </div>
    );
  }

  if (isCompleted && showResults) {
    return (
      <LessonResults
        lesson={lesson}
        score={calculateScore()}
        timeSpent={timeSpent}
        userAnswers={userAnswers}
        onReview={() => setShowResults(false)}
        onContinue={() => navigate('/lessons')}
      />
    );
  }

  const currentExercise = lesson.exercises?.[currentExerciseIndex];

  return (
    <div className="interactive-lesson">
      {/* En-tête de la leçon */}
      <header className="lesson-header">
        <div className="header-left">
          <button 
            className="back-button" 
            onClick={handleBack}
            title="Retour aux leçons"
          >
            ← Retour
          </button>
          
          <div className="lesson-info">
            <h1 className="lesson-title">{lesson.title}</h1>
            <div className="lesson-meta">
              {lesson.level && (
                <span className={`level-badge level-${lesson.level.toLowerCase()}`}>
                  {lesson.level}
                </span>
              )}
              <span className="duration">
                ⏱️ {formatTime(timeSpent)}
              </span>
              {lesson.points && (
                <span className="points">
                  ✨ {lesson.points} points
                </span>
              )}
              {lesson.category && (
                <span className="category">
                  📁 {lesson.category}
                </span>
              )}
            </div>
          </div>
        </div>
        
        <div className="header-right">
          {lesson.exercises && lesson.exercises.length > 0 && (
            <ProgressTracker
              current={currentExerciseIndex + 1}
              total={lesson.exercises.length}
              onDotClick={goToExercise}
              completedExercises={Object.keys(userAnswers).length}
            />
          )}
          
          <div className="auto-save-indicator">
            <span className="save-icon">💾</span>
            <span className="save-text">Sauvegarde automatique activée</span>
          </div>
        </div>
      </header>

      {/* Contenu principal */}
      <main className="lesson-content">
        {/* Vidéo de la leçon (si disponible) */}
        {lesson.videoUrl && (
          <section className="video-section">
            <div className="video-container">
              <video
                src={lesson.videoUrl}
                controls
                className="lesson-video"
                poster={lesson.thumbnailUrl}
              />
              <div className="video-controls">
                <button className="video-control" onClick={() => {
                  const video = document.querySelector('.lesson-video');
                  video.play();
                }}>
                  ▶️ Lecture
                </button>
                <button className="video-control" onClick={() => {
                  const video = document.querySelector('.lesson-video');
                  video.pause();
                }}>
                  ⏸️ Pause
                </button>
                <button className="video-control" onClick={() => {
                  const video = document.querySelector('.lesson-video');
                  video.currentTime = 0;
                }}>
                  🔄 Rejouer
                </button>
              </div>
            </div>
            
            {/* Transcription (si disponible) */}
            {lesson.transcript && lesson.transcript.length > 0 && (
              <div className="video-transcript">
                <h3>📝 Transcription</h3>
                <div className="transcript-content">
                  {lesson.transcript.map((line, index) => (
                    <div key={index} className="transcript-line">
                      <span className="line-text">{line.text}</span>
                      {line.translation && (
                        <span className="line-translation">
                          {line.translation}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Exercice courant */}
        <section className="current-exercise-section">
          <div className="exercise-header">
            <div className="exercise-counter">
              Exercice {currentExerciseIndex + 1} sur {lesson.exercises.length}
              {currentExercise?.type && (
                <span className="exercise-type">
                  ({currentExercise.type})
                </span>
              )}
            </div>
            
            <div className="exercise-instructions">
              <h3>{currentExercise?.instructions || 'Complétez l\'exercice'}</h3>
              {currentExercise?.hint && (
                <div className="exercise-hint">
                  <span className="hint-icon">💡</span>
                  <span className="hint-text">{currentExercise.hint}</span>
                </div>
              )}
            </div>
          </div>
          
          <div className="exercise-content">
            {renderCurrentExercise()}
          </div>
        </section>

        {/* Notes et points clés */}
        {lesson.keyPoints && lesson.keyPoints.length > 0 && (
          <aside className="key-points">
            <h3>🎯 Points clés</h3>
            <ul>
              {lesson.keyPoints.map((point, index) => (
                <li key={index}>{point}</li>
              ))}
            </ul>
          </aside>
        )}
      </main>

      {/* Navigation */}
      {lesson.exercises && lesson.exercises.length > 0 && (
        <footer className="lesson-navigation">
          <div className="nav-left">
            {currentExerciseIndex > 0 && (
              <button
                className="nav-button prev"
                onClick={() => goToExercise(currentExerciseIndex - 1)}
              >
                ← Exercice précédent
              </button>
            )}
          </div>
          
          <div className="nav-center">
            <div className="progress-info">
              <span className="time-spent">
                ⏱️ {formatTime(timeSpent)}
              </span>
              <span className="completed-count">
                ✅ {Object.keys(userAnswers).length}/{lesson.exercises.length} exercices
              </span>
              <span className="current-score">
                📊 Score actuel: {calculateScore()}%
              </span>
            </div>
          </div>
          
          <div className="nav-right">
            {currentExerciseIndex < lesson.exercises.length - 1 ? (
              <button
                className="nav-button next"
                onClick={() => goToExercise(currentExerciseIndex + 1)}
                disabled={!userAnswers[lesson.exercises[currentExerciseIndex]?.id]}
              >
                Exercice suivant →
              </button>
            ) : (
              <button
                className="nav-button finish"
                onClick={finishLesson}
                disabled={!userAnswers[lesson.exercises[currentExerciseIndex]?.id]}
              >
                🏁 Terminer la leçon
              </button>
            )}
          </div>
        </footer>
      )}

      {/* Menu latéral des exercices (pour mobile) */}
      {lesson.exercises && lesson.exercises.length > 0 && (
        <div className="exercises-sidebar">
          <h4>Exercices</h4>
          <div className="exercises-list">
            {lesson.exercises.map((exercise, index) => (
              <button
                key={exercise.id}
                className={`exercise-item ${
                  index === currentExerciseIndex ? 'active' : ''
                } ${userAnswers[exercise.id] ? 'completed' : ''}`}
                onClick={() => goToExercise(index)}
              >
                <span className="exercise-number">{index + 1}</span>
                <span className="exercise-type-icon">
                  {exercise.type === 'pronunciation' ? '🎤' : '📝'}
                </span>
                <span className="exercise-status">
                  {userAnswers[exercise.id] ? '✅' : '◯'}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default InteractiveLesson;