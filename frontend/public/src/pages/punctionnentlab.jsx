import React, { useState } from 'react';
import SpeechExercise from '../components/SpeechRecognition/SpeechExercise';
import './PronunciationLab.css';

const PronunciationLab = () => {
  const [selectedAccent, setSelectedAccent] = useState('en-US');
  const [difficulty, setDifficulty] = useState('medium');
  const [currentExercise, setCurrentExercise] = useState(null);
  const [history, setHistory] = useState([]);

  const exercises = [
    {
      id: 1,
      text: "Hello, how are you today?",
      translation: "Bonjour, comment allez-vous aujourd'hui ?",
      audioUrl: "/audio/hello.mp3",
      phonetic: "hɛˈloʊ haʊ ɑːr juː təˈdeɪ",
      difficulty: 'easy'
    },
    {
      id: 2,
      text: "I would like to order a coffee, please.",
      translation: "Je voudrais commander un café, s'il vous plaît.",
      audioUrl: "/audio/coffee.mp3",
      phonetic: "aɪ wʊd laɪk tuː ˈɔːrdər ə ˈkɔːfi pliːz",
      difficulty: 'medium'
    },
    {
      id: 3,
      text: "The weather is beautiful this morning.",
      translation: "Le temps est magnifique ce matin.",
      audioUrl: "/audio/weather.mp3",
      phonetic: "ðə ˈwɛðər ɪz ˈbjuːtɪfʊl ðɪs ˈmɔːrnɪŋ",
      difficulty: 'medium'
    },
    {
      id: 4,
      text: "Could you please repeat that more slowly?",
      translation: "Pourriez-vous répéter plus lentement, s'il vous plaît ?",
      audioUrl: "/audio/repeat.mp3",
      phonetic: "kʊd juː pliːz rɪˈpiːt ðæt mɔːr ˈsloʊli",
      difficulty: 'hard'
    }
  ];

  const accents = [
    { value: 'en-US', label: '🇺🇸 Anglais américain' },
    { value: 'en-GB', label: '🇬🇧 Anglais britannique' },
    { value: 'en-AU', label: '🇦🇺 Anglais australien' },
    { value: 'fr-FR', label: '🇫🇷 Français' },
    { value: 'es-ES', label: '🇪🇸 Espagnol' }
  ];

  const handleExerciseComplete = (result) => {
    const newEntry = {
      id: Date.now(),
      exercise: currentExercise,
      result: result,
      timestamp: new Date().toISOString(),
      accent: selectedAccent
    };
    setHistory([newEntry, ...history.slice(0, 9)]);
  };

  const filteredExercises = exercises.filter(ex => 
    difficulty === 'all' || ex.difficulty === difficulty
  );

  return (
    <div className="pronunciation-lab">
      <header className="lab-header">
        <h1>🎤 Laboratoire de prononciation</h1>
        <p>Améliorez votre prononciation avec des exercices interactifs</p>
      </header>

      <div className="lab-controls">
        <div className="control-group">
          <label htmlFor="accent-select">Accent :</label>
          <select 
            id="accent-select"
            value={selectedAccent}
            onChange={(e) => setSelectedAccent(e.target.value)}
          >
            {accents.map(accent => (
              <option key={accent.value} value={accent.value}>
                {accent.label}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="difficulty-select">Difficulté :</label>
          <select 
            id="difficulty-select"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option value="all">Tous niveaux</option>
            <option value="easy">Facile</option>
            <option value="medium">Moyen</option>
            <option value="hard">Difficile</option>
          </select>
        </div>
      </div>

      <div className="lab-content">
        {/* Zone d'exercice */}
        <div className="exercise-zone">
          {currentExercise ? (
            <div className="current-exercise-container">
              <button 
                className="back-to-list"
                onClick={() => setCurrentExercise(null)}
              >
                ← Retour à la liste
              </button>
              
              <SpeechExercise
                exercise={currentExercise}
                onComplete={handleExerciseComplete}
                accent={selectedAccent}
              />
            </div>
          ) : (
            <div className="exercises-list">
              <h2>📝 Exercices disponibles</h2>
              <div className="exercises-grid">
                {filteredExercises.map(exercise => (
                  <div 
                    key={exercise.id}
                    className="exercise-card"
                    onClick={() => setCurrentExercise(exercise)}
                  >
                    <div className="exercise-difficulty">
                      <span className={`difficulty-badge ${exercise.difficulty}`}>
                        {exercise.difficulty === 'easy' ? '⭐' : 
                         exercise.difficulty === 'medium' ? '⭐⭐' : '⭐⭐⭐'}
                      </span>
                    </div>
                    <p className="exercise-text">{exercise.text}</p>
                    <p className="exercise-translation">{exercise.translation}</p>
                    <button className="start-exercise">
                      Commencer →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Historique */}
        <div className="history-sidebar">
          <h3>📊 Historique des exercices</h3>
          {history.length === 0 ? (
            <p className="no-history">Aucun exercice réalisé récemment</p>
          ) : (
            <div className="history-list">
              {history.map(entry => (
                <div key={entry.id} className="history-entry">
                  <div className="entry-header">
                    <span className="entry-text">
                      {entry.exercise.text.substring(0, 30)}...
                    </span>
                    <span className="entry-score">
                      {entry.result.pronunciationScore}%
                    </span>
                  </div>
                  <div className="entry-details">
                    <small>{new Date(entry.timestamp).toLocaleTimeString()}</small>
                    <small>{entry.acent}</small>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {/* Conseils */}
          <div className="tips-section">
            <h4>💡 Conseils pour améliorer votre prononciation :</h4>
            <ul>
              <li>Écoutez attentivement la prononciation native</li>
              <li>Parlez lentement et articulez bien</li>
              <li>Enregistrez-vous et comparez avec l'original</li>
              <li>Répétez plusieurs fois le même exercice</li>
              <li>Pratiquez régulièrement pour des progrès durables</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Statistiques */}
      <div className="lab-stats">
        <div className="stat-card">
          <h3>{history.length}</h3>
          <p>Exercices réalisés</p>
        </div>
        
        <div className="stat-card">
          <h3>
            {history.length > 0 
              ? Math.round(history.reduce((acc, curr) => acc + curr.result.pronunciationScore, 0) / history.length)
              : 0}%
          </h3>
          <p>Score moyen</p>
        </div>
        
        <div className="stat-card">
          <h3>{selectedAccent}</h3>
          <p>Accent pratiqué</p>
        </div>
      </div>
    </div>
  );
};

export default PronunciationLab;