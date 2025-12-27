import React, { useState } from 'react';
import './ExerciseRenderer.css';

const ExerciseRenderer = ({ exercise, onComplete, userAnswer }) => {
  const [selectedAnswer, setSelectedAnswer] = useState(userAnswer?.answer || '');
  const [showFeedback, setShowFeedback] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(!!userAnswer);

  const handleSubmit = () => {
    if (!selectedAnswer) return;

    const isCorrect = Array.isArray(exercise.correctAnswer)
      ? exercise.correctAnswer.includes(selectedAnswer)
      : selectedAnswer === exercise.correctAnswer;

    const score = isCorrect ? 100 : 0;
    
    const result = {
      answer: selectedAnswer,
      score,
      isCorrect,
      submittedAt: new Date().toISOString()
    };

    setIsSubmitted(true);
    setShowFeedback(true);
    
    if (onComplete) {
      onComplete(result);
    }
  };

  const renderExercise = () => {
    switch (exercise.type) {
      case 'multiple-choice':
        return (
          <div className="multiple-choice">
            <p className="question">{exercise.question}</p>
            <div className="options-grid">
              {exercise.options?.map((option, index) => (
                <button
                  key={index}
                  className={`option-button ${
                    selectedAnswer === option ? 'selected' : ''
                  }`}
                  onClick={() => setSelectedAnswer(option)}
                  disabled={isSubmitted}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        );

      case 'fill-blank':
        return (
          <div className="fill-blank">
            <p className="question">{exercise.question}</p>
            <input
              type="text"
              value={selectedAnswer}
              onChange={(e) => setSelectedAnswer(e.target.value)}
              placeholder="Votre réponse..."
              className="blank-input"
              disabled={isSubmitted}
            />
          </div>
        );

      case 'matching':
        return (
          <div className="matching-exercise">
            <p className="question">{exercise.question}</p>
            <div className="matching-grid">
              {/* Implémentation de l'exercice de correspondance */}
              <p>Exercice de correspondance à implémenter</p>
            </div>
          </div>
        );

      case 'translation':
        return (
          <div className="translation-exercise">
            <p className="source-text">{exercise.text}</p>
            <textarea
              value={selectedAnswer}
              onChange={(e) => setSelectedAnswer(e.target.value)}
              placeholder="Traduction..."
              className="translation-input"
              rows={4}
              disabled={isSubmitted}
            />
          </div>
        );

      case 'writing':
        return (
          <div className="writing-exercise">
            <p className="prompt">{exercise.prompt}</p>
            <textarea
              value={selectedAnswer}
              onChange={(e) => setSelectedAnswer(e.target.value)}
              placeholder="Votre réponse..."
              className="writing-input"
              rows={6}
              disabled={isSubmitted}
            />
          </div>
        );

      default:
        return (
          <div className="unknown-exercise">
            <p>Type d'exercice non supporté: {exercise.type}</p>
          </div>
        );
    }
  };

  const renderFeedback = () => {
    if (!showFeedback || !userAnswer) return null;

    const isCorrect = userAnswer.isCorrect;
    
    return (
      <div className={`feedback ${isCorrect ? 'correct' : 'incorrect'}`}>
        <div className="feedback-header">
          <span className="feedback-icon">
            {isCorrect ? '✅' : '❌'}
          </span>
          <h4>{isCorrect ? 'Correct !' : 'Incorrect'}</h4>
        </div>
        
        <div className="feedback-content">
          {!isCorrect && exercise.correctAnswer && (
            <p className="correct-answer">
              <strong>Réponse correcte :</strong> {Array.isArray(exercise.correctAnswer) 
                ? exercise.correctAnswer.join(', ')
                : exercise.correctAnswer}
            </p>
          )}
          
          {exercise.explanation && (
            <p className="explanation">
              <strong>Explication :</strong> {exercise.explanation}
            </p>
          )}
          
          <div className="score-display">
            Score : <span className="score-value">{userAnswer.score}/100</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="exercise-renderer">
      {renderExercise()}
      
      {!isSubmitted ? (
        <div className="exercise-actions">
          <button
            className="submit-button"
            onClick={handleSubmit}
            disabled={!selectedAnswer}
          >
            Soumettre la réponse
          </button>
        </div>
      ) : (
        renderFeedback()
      )}
    </div>
  );
};

export default ExerciseRenderer;