import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import './Profile.css';

const Profile = () => {
  const { user, updateProfile, logout } = useAuth();
  const { theme, toggleTheme, fontSize, changeFontSize, highContrast, toggleHighContrast } = useTheme();
  
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    targetLanguage: user?.targetLanguage || 'english',
    dailyGoal: user?.dailyGoal || 20,
    learningPace: user?.preferences?.learningPace || 'medium'
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    try {
      await updateProfile(formData);
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est irréversible.')) {
      // Logique de suppression du compte
      logout();
    }
  };

  const exportData = () => {
    const data = {
      user,
      exportDate: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lingualearn-data-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="profile-page">
      <header className="page-header">
        <h1>👤 Mon profil</h1>
        <p>Gérez vos informations et préférences</p>
      </header>

      <div className="profile-content">
        {/* Section informations personnelles */}
        <section className="profile-section personal-info">
          <div className="section-header">
            <h2>📋 Informations personnelles</h2>
            {!isEditing ? (
              <button 
                className="edit-button"
                onClick={() => setIsEditing(true)}
              >
                ✏️ Modifier
              </button>
            ) : (
              <div className="edit-actions">
                <button 
                  className="cancel-button"
                  onClick={() => {
                    setIsEditing(false);
                    setFormData({
                      name: user?.name || '',
                      email: user?.email || '',
                      targetLanguage: user?.targetLanguage || 'english',
                      dailyGoal: user?.dailyGoal || 20,
                      learningPace: user?.preferences?.learningPace || 'medium'
                    });
                  }}
                >
                  Annuler
                </button>
                <button 
                  className="save-button"
                  onClick={handleSave}
                >
                  💾 Sauvegarder
                </button>
              </div>
            )}
          </div>

          <div className="info-grid">
            <div className="info-item">
              <label>Nom complet</label>
              {isEditing ? (
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                />
              ) : (
                <p>{user?.name}</p>
              )}
            </div>

            <div className="info-item">
              <label>Email</label>
              {isEditing ? (
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                />
              ) : (
                <p>{user?.email}</p>
              )}
            </div>

            <div className="info-item">
              <label>Langue cible</label>
              {isEditing ? (
                <select
                  name="targetLanguage"
                  value={formData.targetLanguage}
                  onChange={handleInputChange}
                >
                  <option value="english">Anglais</option>
                  <option value="spanish">Espagnol</option>
                  <option value="french">Français</option>
                  <option value="german">Allemand</option>
                </select>
              ) : (
                <p>{formData.targetLanguage}</p>
              )}
            </div>

            <div className="info-item">
              <label>Niveau actuel</label>
              <p>{user?.level}</p>
            </div>

            <div className="info-item">
              <label>Objectif quotidien (minutes)</label>
              {isEditing ? (
                <input
                  type="range"
                  name="dailyGoal"
                  min="5"
                  max="120"
                  step="5"
                  value={formData.dailyGoal}
                  onChange={handleInputChange}
                />
              ) : (
                <p>{formData.dailyGoal} minutes</p>
              )}
            </div>

            <div className="info-item">
              <label>Rythme d'apprentissage</label>
              {isEditing ? (
                <select
                  name="learningPace"
                  value={formData.learningPace}
                  onChange={handleInputChange}
                >
                  <option value="slow">Lent</option>
                  <option value="medium">Moyen</option>
                  <option value="fast">Rapide</option>
                </select>
              ) : (
                <p>{formData.learningPace}</p>
              )}
            </div>
          </div>
        </section>

        {/* Section préférences */}
        <section className="profile-section preferences">
          <h2>⚙️ Préférences</h2>
          
          <div className="preferences-grid">
            <div className="preference-item">
              <h3>🎨 Thème</h3>
              <div className="theme-options">
                <button 
                  className={`theme-option ${theme === 'light' ? 'active' : ''}`}
                  onClick={() => theme !== 'light' && toggleTheme()}
                >
                  ☀️ Clair
                </button>
                <button 
                  className={`theme-option ${theme === 'dark' ? 'active' : ''}`}
                  onClick={() => theme !== 'dark' && toggleTheme()}
                >
                  🌙 Sombre
                </button>
              </div>
            </div>

            <div className="preference-item">
              <h3>🔠 Taille de police</h3>
              <div className="font-size-options">
                {['small', 'medium', 'large', 'x-large'].map(size => (
                  <button
                    key={size}
                    className={`size-option ${fontSize === size ? 'active' : ''}`}
                    onClick={() => changeFontSize(size)}
                  >
                    {size === 'small' && 'A'}
                    {size === 'medium' && 'A'}
                    {size === 'large' && 'A'}
                    {size === 'x-large' && 'A'}
                  </button>
                ))}
              </div>
            </div>

            <div className="preference-item">
              <h3>👁️ Accessibilité</h3>
              <div className="accessibility-options">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={highContrast}
                    onChange={toggleHighContrast}
                  />
                  <span>Mode contraste élevé</span>
                </label>
              </div>
            </div>

            <div className="preference-item">
              <h3>🔔 Notifications</h3>
              <div className="notification-options">
                <label className="checkbox-label">
                  <input type="checkbox" defaultChecked />
                  <span>Rappels d'apprentissage</span>
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" defaultChecked />
                  <span>Nouvelles leçons</span>
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" defaultChecked />
                  <span>Messages de la communauté</span>
                </label>
              </div>
            </div>
          </div>
        </section>

        {/* Section statistiques */}
        <section className="profile-section stats">
          <h2>📊 Statistiques</h2>
          
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">📅</div>
              <h3>{user?.streak || 0}</h3>
              <p>Jours consécutifs</p>
            </div>

            <div className="stat-card">
              <div className="stat-icon">✨</div>
              <h3>{user?.totalXp || 0}</h3>
              <p>Points XP totaux</p>
            </div>

            <div className="stat-card">
              <div className="stat-icon">🎯</div>
              <h3>85%</h3>
              <p>Objectifs atteints</p>
            </div>

            <div className="stat-card">
              <div className="stat-icon">⏱️</div>
              <h3>45h</h3>
              <p>Temps total d'apprentissage</p>
            </div>
          </div>

          <div className="achievements">
            <h3>🏆 Succès débloqués</h3>
            <div className="achievements-grid">
              <div className="achievement unlocked">
                <span>🎯</span>
                <p>Premier pas</p>
              </div>
              <div className="achievement unlocked">
                <span>🔥</span>
                <p>Streak de 7 jours</p>
              </div>
              <div className="achievement locked">
                <span>🎤</span>
                <p>Maître de la prononciation</p>
              </div>
              <div className="achievement locked">
                <span>🤝</span>
                <p>Assistant communautaire</p>
              </div>
            </div>
          </div>
        </section>

        {/* Section compte */}
        <section className="profile-section account">
          <h2>🔒 Compte</h2>
          
          <div className="account-actions">
            <button 
              className="action-button export-button"
              onClick={exportData}
            >
              📤 Exporter mes données
            </button>
            
            <button 
              className="action-button password-button"
              onClick={() => alert('Fonctionnalité à venir')}
            >
              🔐 Changer le mot de passe
            </button>
            
            <button 
              className="action-button delete-button"
              onClick={() => setShowDeleteConfirm(true)}
            >
              🗑️ Supprimer mon compte
            </button>
            
            <button 
              className="action-button logout-button"
              onClick={logout}
            >
              🚪 Déconnexion
            </button>
          </div>
        </section>

        {/* Confirmation suppression */}
        {showDeleteConfirm && (
          <div className="delete-confirmation">
            <div className="confirmation-content">
              <h3>⚠️ Supprimer votre compte</h3>
              <p>Êtes-vous sûr de vouloir supprimer votre compte ?</p>
              <p><strong>Toutes vos données seront perdues de manière permanente.</strong></p>
              
              <div className="confirmation-actions">
                <button 
                  className="cancel-button"
                  onClick={() => setShowDeleteConfirm(false)}
                >
                  Annuler
                </button>
                <button 
                  className="confirm-delete-button"
                  onClick={handleDeleteAccount}
                >
                  Supprimer définitivement
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
                 
                 