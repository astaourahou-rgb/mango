import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLesson } from '../contexts/LessonContext';
import { gamificationService } from '../services/gamificationService';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const { lessons, loadLessons } = useLesson();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalLessons: 0,
    completedLessons: 0,
    streak: 0,
    totalXP: 0,
    dailyGoal: 0
  });
  const [recommendedLessons, setRecommendedLessons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        await loadLessons();
        
        // Simuler des statistiques
        setStats({
          totalLessons: lessons.length,
          completedLessons: Math.floor(lessons.length * 0.3),
          streak: user?.streak || 0,
          totalXP: user?.totalXp || 0,
          dailyGoal: user?.dailyGoal || 20
        });

        // Simuler des recommandations
        setRecommendedLessons(lessons.slice(0, 3));
      } catch (error) {
        console.error('Error loading dashboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [loadLessons, lessons.length, user]);

  const calculateDailyProgress = () => {
    const progress = Math.min((stats.totalXP % 100) / stats.dailyGoal * 100, 100);
    return Math.round(progress);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bonjour';
    if (hour < 18) return 'Bon après-midi';
    return 'Bonsoir';
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Chargement du tableau de bord...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* En-tête */}
      <header className="dashboard-header">
        <div className="welcome-section">
          <h1>{getGreeting()}, {user?.name} !</h1>
          <p className="user-level">Niveau {user?.level} • Streak: {stats.streak} jours 🔥</p>
        </div>
        
        <div className="quick-stats">
          <div className="stat-card">
            <span className="stat-icon">🎯</span>
            <div className="stat-content">
              <h3>{calculateDailyProgress()}%</h3>
              <p>Objectif quotidien</p>
            </div>
          </div>
          
          <div className="stat-card">
            <span className="stat-icon">📚</span>
            <div className="stat-content">
              <h3>{stats.completedLessons}</h3>
              <p>Leçons terminées</p>
            </div>
          </div>
          
          <div className="stat-card">
            <span className="stat-icon">✨</span>
            <div className="stat-content">
              <h3>{stats.totalXP}</h3>
              <p>Points XP</p>
            </div>
          </div>
        </div>
      </header>

      {/* Objectif quotidien */}
      <section className="daily-goal-section">
        <div className="goal-header">
          <h2>🎯 Objectif du jour</h2>
          <span className="goal-target">{stats.dailyGoal} minutes</span>
        </div>
        
        <div className="goal-progress">
          <div 
            className="progress-bar"
            style={{ width: `${calculateDailyProgress()}%` }}
          />
        </div>
        
        <p className="goal-message">
          {calculateDailyProgress() >= 100 
            ? '🎉 Objectif atteint ! Continuez comme ça !' 
            : `Encore ${stats.dailyGoal - (stats.totalXP % 100)} minutes pour atteindre votre objectif !`}
        </p>
      </section>

      {/* Leçons recommandées */}
      <section className="recommended-lessons">
        <div className="section-header">
          <h2>📚 Recommandé pour vous</h2>
          <button 
            className="see-all-button"
            onClick={() => navigate('/lessons')}
          >
            Voir toutes les leçons →
          </button>
        </div>
        
        <div className="lessons-grid">
          {recommendedLessons.map((lesson) => (
            <div 
              key={lesson.id}
              className="lesson-card"
              onClick={() => navigate(`/lessons/${lesson.id}`)}
            >
              <div className="lesson-badge">{lesson.level}</div>
              <h3 className="lesson-title">{lesson.title}</h3>
              <p className="lesson-description">{lesson.description}</p>
              <div className="lesson-footer">
                <span className="lesson-duration">⏱️ {lesson.duration} min</span>
                <span className="lesson-points">✨ {lesson.points} pts</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Compétences */}
      <section className="skills-section">
        <h2>🎯 Vos compétences</h2>
        <div className="skills-grid">
          {['Écoute', 'Parole', 'Lecture', 'Écriture', 'Vocabulaire', 'Grammaire'].map((skill) => (
            <div key={skill} className="skill-card">
              <div className="skill-icon">
                {skill === 'Écoute' && '👂'}
                {skill === 'Parole' && '🗣️'}
                {skill === 'Lecture' && '📖'}
                {skill === 'Écriture' && '✍️'}
                {skill === 'Vocabulaire' && '📝'}
                {skill === 'Grammaire' && '📚'}
              </div>
              <h3>{skill}</h3>
              <div className="skill-progress">
                <div className="progress-bar" style={{ width: `${Math.random() * 100}%` }} />
              </div>
              <span className="skill-level">
                Niveau {Math.floor(Math.random() * 5) + 1}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Actions rapides */}
      <section className="quick-actions">
        <h2>⚡ Actions rapides</h2>
        <div className="actions-grid">
          <button 
            className="action-button"
            onClick={() => navigate('/pronunciation')}
          >
            <span className="action-icon">🎤</span>
            <span className="action-label">Pratiquer la prononciation</span>
          </button>
          
          <button 
            className="action-button"
            onClick={() => navigate('/games')}
          >
            <span className="action-icon">🎮</span>
            <span className="action-label">Jouer à des jeux</span>
          </button>
          
          <button 
            className="action-button"
            onClick={() => navigate('/community')}
          >
            <span className="action-icon">👥</span>
            <span className="action-label">Rejoindre la communauté</span>
          </button>
          
          <button 
            className="action-button"
            onClick={() => navigate('/progress')}
          >
            <span className="action-icon">📊</span>
            <span className="action-label">Voir ma progression</span>
          </button>
        </div>
      </section>

      {/* Dernières activités */}
      <section className="recent-activity">
        <h2>📅 Activité récente</h2>
        <div className="activity-list">
          <div className="activity-item">
            <span className="activity-icon">🎯</span>
            <div className="activity-content">
              <p>Objectif quotidien atteint</p>
              <small>Il y a 2 heures</small>
            </div>
          </div>
          
          <div className="activity-item">
            <span className="activity-icon">📚</span>
            <div className="activity-content">
              <p>Leçon "Conversations basiques" terminée</p>
              <small>Hier</small>
            </div>
          </div>
          
          <div className="activity-item">
            <span className="activity-icon">🏆</span>
            <div className="activity-content">
              <p>Nouveau badge débloqué : "Étudiant assidu"</p>
              <small>Il y a 2 jours</small>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;