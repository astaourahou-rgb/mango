import React from 'react';
import { useNavigate } from 'react-router-dom';
import './LessonResults.css';

const LessonResults = ({ lesson, score, timeSpent, userAnswers, onReview, onContinue }) => {
  const navigate = useNavigate();
  
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getScoreColor = (score) => {
    if (score >= 90) return '#4CAF50';
    if (score >= 70) return '#FFC107';
    return '#F44336';
  };

  const getScoreMessage = (score) => {
    if (score >= 90) return 'Excellent ! Vous maîtrisez ce sujet.';
    if (score >= 70) return 'Bon travail ! Vous avez bien compris.';
    if (score >= 50) return 'Pas mal ! Continuez à pratiquer.';
    return 'À revoir. Essayez à nouveau cette leçon.';
  };

  const calculateStats = () => {
    if (!lesson?.exercises || !userAnswers) {
      return { completed: 0, averageTime: 0, strengths: [], weaknesses: [] };
    }

    const completedExercises = Object.keys(userAnswers).length;
    const totalExercises = lesson.exercises.length;
    
    const exerciseTypes = {};
    const typeScores = {};
    
    lesson.exercises.forEach(exercise => {
      const answer = userAnswers[exercise.id];
      if (answer) {
        exerciseTypes[exercise.type] = (exerciseTypes[exercise.type] || 0) + 1;
        typeScores[exercise.type] = (typeScores[exercise.type] || 0) + answer.score;
      }
    });
    
    const strengths = [];
    const weaknesses = [];
    
    Object.keys(typeScores).forEach(type => {
      const avgScore = typeScores[type] / exerciseTypes[type];
      if (avgScore >= 80) strengths.push(type);
      else if (avgScore < 60) weaknesses.push(type);
    });

    return {
      completed: completedExercises,
      total: totalExercises,
      completionRate: Math.round((completedExercises / totalExercises) * 100),
      strengths,
      weaknesses
    };
  };

  const stats = calculateStats();

  return (
    <div className="lesson-results">
      <div className="results-header">
        <h1>🎉 Leçon Terminée !</h1>
        <h2>{lesson?.title || 'Leçon sans titre'}</h2>
        <p className="congratulations">{getScoreMessage(score)}</p>
      </div>
      
      <div className="results-summary">
        <div className="main-score">
          <div 
            className="score-circle"
            style={{ 
              background: `conic-gradient(${getScoreColor(score)} ${score * 3.6}deg, #e0e0e0 0deg)` 
            }}
          >
            <span className="score-value">{score}%</span>
          </div>
          <div className="score-label">Score Final</div>
          <div className="score-message">{getScoreMessage(score)}</div>
        </div>
        
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">⏱️</div>
            <div className="stat-value">{formatTime(timeSpent)}</div>
            <div className="stat-label">Temps passé</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-value">{stats.completed}/{stats.total}</div>
            <div className="stat-label">Exercices complétés</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-value">{stats.completionRate}%</div>
            <div className="stat-label">Taux de complétion</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">🎯</div>
            <div className="stat-value">{lesson?.level || 'N/A'}</div>
            <div className="stat-label">Niveau</div>
          </div>
        </div>
      </div>
      
      <div className="detailed-analysis">
        <div className="analysis-section">
          <h3>📈 Points forts</h3>
          {stats.strengths.length > 0 ? (
            <ul className="strengths-list">
              {stats.strengths.map((strength, index) => (
                <li key={index} className="strength-item">
                  ✅ {strength.charAt(0).toUpperCase() + strength.slice(1)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="no-data">Aucun point fort identifié</p>
          )}
        </div>
        
        <div className="analysis-section">
          <h3>📉 Points à améliorer</h3>
          {stats.weaknesses.length > 0 ? (
            <ul className="weaknesses-list">
              {stats.weaknesses.map((weakness, index) => (
                <li key={index} className="weakness-item">
                  ⚠️ {weakness.charAt(0).toUpperCase() + weakness.slice(1)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="no-data">Excellent ! Aucun point faible</p>
          )}
        </div>
      </div>
      
      {lesson?.exercises && (
        <div className="exercises-breakdown">
          <h3>📝 Détail des exercices</h3>
          <div className="exercises-grid">
            {lesson.exercises.map((exercise, index) => {
              const answer = userAnswers?.[exercise.id];
              const score = answer?.score || 0;
              
              return (
                <div key={exercise.id} className="exercise-result-card">
                  <div className="exercise-header">
                    <span className="exercise-number">#{index + 1}</span>
                    <span className="exercise-type">{exercise.type}</span>
                    <span className="exercise-score" style={{ color: getScoreColor(score) }}>
                      {score}%
                    </span>
                  </div>
                  <div className="exercise-question">
                    {exercise.question || exercise.text?.substring(0, 50) + '...'}
                  </div>
                  {answer && (
                    <div className="exercise-feedback">
                      <span className="feedback-status">
                        {answer.isCorrect ? '✅ Correct' : '❌ Incorrect'}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
      
      <div className="results-actions">
        <button 
          className="action-button review-button"
          onClick={onReview}
        >
          🔍 Revoir les exercices
        </button>
        
        <button 
          className="action-button retry-button"
          onClick={() => {
            navigate(`/lessons/${lesson?.id}`, { state: { retry: true } });
          }}
        >
          🔄 Recommencer la leçon
        </button>
        
        <button 
          className="action-button continue-button"
          onClick={() => navigate('/lessons')}
        >
          📚 Continuer vers d'autres leçons
        </button>
        
        <button 
          className="action-button share-button"
          onClick={() => {
            const shareText = `J'ai terminé la leçon "${lesson?.title}" avec un score de ${score}% sur LinguaLearn !`;
            if (navigator.share) {
              navigator.share({
                title: 'Mes résultats LinguaLearn',
                text: shareText,
                url: window.location.href
              });
            } else {
              navigator.clipboard.writeText(shareText);
              alert('Résultats copiés dans le presse-papier !');
            }
          }}
        >
          📤 Partager les résultats
        </button>
      </div>
      
      <div className="recommendations">
        <h3>🎯 Recommandations</h3>
        {score < 70 ? (
          <div className="recommendation-card warning">
            <h4>📚 Révision recommandée</h4>
            <p>Nous vous recommandons de revoir cette leçon ou de pratiquer des exercices similaires avant de passer au niveau suivant.</p>
          </div>
        ) : (
          <div className="recommendation-card success">
            <h4>🚀 Prêt pour la suite !</h4>
            <p>Excellent travail ! Vous êtes prêt à passer à la leçon suivante ou à explorer des sujets plus avancés.</p>
          </div>
        )}
        
        <div className="next-steps">
          <h4>Prochaines étapes suggérées :</h4>
          <ul>
            <li>📖 Pratiquer la prononciation avec des exercices similaires</li>
            <li>🎮 Essayer les jeux éducatifs liés à ce sujet</li>
            <li>👥 Discuter avec la communauté pour plus de pratique</li>
            <li>📊 Consulter votre tableau de progression général</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default LessonResults;