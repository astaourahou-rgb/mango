import React, { useEffect, useState } from 'react';
import { useLesson } from '../contexts/LessonContext';
import { useAuth } from '../contexts/AuthContext';
import './Lessons.css';

const Lessons = () => {
  const { lessons, loadLessons, downloadedLessons, downloadLesson, loading } = useLesson();
  const { user } = useAuth();
  const [filter, setFilter] = useState({
    level: user?.level || 'all',
    category: 'all',
    sortBy: 'difficulty'
  });
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    loadLessons();
    
    // Extraire les catégories uniques
    const uniqueCategories = [...new Set(lessons.map(lesson => lesson.category))];
    setCategories(['all', ...uniqueCategories]);
  }, [loadLessons, lessons]);

  const filteredLessons = lessons.filter(lesson => {
    if (filter.level !== 'all' && lesson.level !== filter.level) return false;
    if (filter.category !== 'all' && lesson.category !== filter.category) return false;
    return true;
  }).sort((a, b) => {
    switch (filter.sortBy) {
      case 'difficulty':
        return a.level.localeCompare(b.level);
      case 'duration':
        return a.duration - b.duration;
      case 'popularity':
        return b.popularity - a.popularity;
      default:
        return 0;
    }
  });

  const handleDownload = async (lessonId, e) => {
    e.stopPropagation();
    try {
      await downloadLesson(lessonId);
      alert('Leçon téléchargée avec succès !');
    } catch (error) {
      alert('Erreur lors du téléchargement');
    }
  };

  const getLevelColor = (level) => {
    const colors = {
      'A1': '#4CAF50',
      'A2': '#2196F3',
      'B1': '#FF9800',
      'B2': '#F44336',
      'C1': '#9C27B0',
      'C2': '#607D8B'
    };
    return colors[level] || '#757575';
  };

  return (
    <div className="lessons-page">
      <header className="page-header">
        <h1>📚 Bibliothèque de leçons</h1>
        <p>Explorez et apprenez à votre rythme</p>
      </header>

      {/* Filtres */}
      <div className="filters-section">
        <div className="filter-group">
          <label htmlFor="level-filter">Niveau :</label>
          <select 
            id="level-filter"
            value={filter.level}
            onChange={(e) => setFilter({...filter, level: e.target.value})}
          >
            <option value="all">Tous les niveaux</option>
            <option value="A1">Débutant (A1)</option>
            <option value="A2">Élémentaire (A2)</option>
            <option value="B1">Intermédiaire (B1)</option>
            <option value="B2">Intermédiaire supérieur (B2)</option>
            <option value="C1">Avancé (C1)</option>
            <option value="C2">Maîtrise (C2)</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="category-filter">Catégorie :</label>
          <select 
            id="category-filter"
            value={filter.category}
            onChange={(e) => setFilter({...filter, category: e.target.value})}
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'Toutes les catégories' : category}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="sort-filter">Trier par :</label>
          <select 
            id="sort-filter"
            value={filter.sortBy}
            onChange={(e) => setFilter({...filter, sortBy: e.target.value})}
          >
            <option value="difficulty">Difficulté</option>
            <option value="duration">Durée</option>
            <option value="popularity">Popularité</option>
          </select>
        </div>
      </div>

      {/* Statistiques */}
      <div className="lessons-stats">
        <div className="stat-card">
          <h3>{lessons.length}</h3>
          <p>Leçons disponibles</p>
        </div>
        <div className="stat-card">
          <h3>{downloadedLessons.length}</h3>
          <p>Leçons téléchargées</p>
        </div>
        <div className="stat-card">
          <h3>{filteredLessons.length}</h3>
          <p>Leçons filtrées</p>
        </div>
      </div>

      {/* Liste des leçons */}
      {loading ? (
        <div className="loading-lessons">
          <div className="spinner"></div>
          <p>Chargement des leçons...</p>
        </div>
      ) : (
        <div className="lessons-grid">
          {filteredLessons.map(lesson => (
            <div 
              key={lesson.id}
              className="lesson-card"
              onClick={() => window.location.href = `/lessons/${lesson.id}`}
            >
              <div className="lesson-header">
                <span 
                  className="level-badge"
                  style={{ backgroundColor: getLevelColor(lesson.level) }}
                >
                  {lesson.level}
                </span>
                {downloadedLessons.includes(lesson.id) && (
                  <span className="downloaded-badge">📱</span>
                )}
              </div>
              
              <h3 className="lesson-title">{lesson.title}</h3>
              <p className="lesson-description">{lesson.description}</p>
              
              <div className="lesson-meta">
                <span className="duration">⏱️ {lesson.duration} min</span>
                <span className="points">✨ {lesson.points} points</span>
                <span className="exercises">📝 {lesson.exerciseCount || 5} exercices</span>
              </div>
              
              <div className="lesson-footer">
                <div className="lesson-tags">
                  {lesson.tags?.map(tag => (
                    <span key={tag} className="tag">{tag}</span>
                  ))}
                </div>
                
                <button 
                  className="download-button"
                  onClick={(e) => handleDownload(lesson.id, e)}
                  title={downloadedLessons.includes(lesson.id) 
                    ? "Déjà téléchargé" 
                    : "Télécharger pour mode hors ligne"}
                >
                  {downloadedLessons.includes(lesson.id) ? '✅' : '⬇️'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && filteredLessons.length === 0 && (
        <div className="no-lessons">
          <p>⚠️ Aucune leçon ne correspond à vos critères.</p>
          <button 
            className="reset-filters"
            onClick={() => setFilter({ level: 'all', category: 'all', sortBy: 'difficulty' })}
          >
            Réinitialiser les filtres
          </button>
        </div>
      )}
    </div>
  );
};

export default Lessons;