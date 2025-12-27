import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Auth.css';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    targetLanguage: 'english',
    nativeLanguage: 'french',
    level: 'A1',
    dailyGoal: 20
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Le nom est requis';
    }
    
    if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      newErrors.email = 'Email invalide';
    }
    
    if (formData.password.length < 8) {
      newErrors.password = 'Le mot de passe doit contenir au moins 8 caractères';
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Effacer l'erreur quand l'utilisateur corrige
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    
    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        targetLanguage: formData.targetLanguage,
        nativeLanguage: formData.nativeLanguage,
        level: formData.level,
        dailyGoal: parseInt(formData.dailyGoal)
      });
      
      navigate('/');
    } catch (error) {
      console.error('Registration error:', error);
      alert('Erreur lors de l\'inscription. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <h1>🚀 Commencez votre voyage linguistique</h1>
          <p>Créez votre compte gratuitement</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="name">Nom complet</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Votre nom"
                required
                disabled={loading}
                className={errors.name ? 'error' : ''}
              />
              {errors.name && <span className="error-message">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="votre@email.com"
                required
                disabled={loading}
                className={errors.email ? 'error' : ''}
              />
              {errors.email && <span className="error-message">{errors.email}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="password">Mot de passe</label>
              <div className="password-input">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimum 8 caractères"
                  required
                  disabled={loading}
                  className={errors.password ? 'error' : ''}
                />
                <button
                  type="button"
                  className="show-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
              {errors.password && <span className="error-message">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirmer le mot de passe</label>
              <input
                type={showPassword ? "text" : "password"}
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Répétez le mot de passe"
                required
                disabled={loading}
                className={errors.confirmPassword ? 'error' : ''}
              />
              {errors.confirmPassword && (
                <span className="error-message">{errors.confirmPassword}</span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="nativeLanguage">Langue maternelle</label>
              <select
                id="nativeLanguage"
                name="nativeLanguage"
                value={formData.nativeLanguage}
                onChange={handleChange}
                disabled={loading}
              >
                <option value="french">Français</option>
                <option value="english">Anglais</option>
                <option value="spanish">Espagnol</option>
                <option value="german">Allemand</option>
                <option value="arabic">Arabe</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="targetLanguage">Langue à apprendre</label>
              <select
                id="targetLanguage"
                name="targetLanguage"
                value={formData.targetLanguage}
                onChange={handleChange}
                disabled={loading}
              >
                <option value="english">Anglais</option>
                <option value="french">Français</option>
                <option value="spanish">Espagnol</option>
                <option value="german">Allemand</option>
                <option value="italian">Italien</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="level">Niveau de départ</label>
              <select
                id="level"
                name="level"
                value={formData.level}
                onChange={handleChange}
                disabled={loading}
              >
                <option value="A1">Débutant (A1)</option>
                <option value="A2">Élémentaire (A2)</option>
                <option value="B1">Intermédiaire (B1)</option>
                <option value="B2">Intermédiaire supérieur (B2)</option>
                <option value="C1">Avancé (C1)</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="dailyGoal">
                Objectif quotidien: {formData.dailyGoal} minutes
              </label>
              <input
                type="range"
                id="dailyGoal"
                name="dailyGoal"
                min="5"
                max="120"
                step="5"
                value={formData.dailyGoal}
                onChange={handleChange}
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-terms">
            <label className="checkbox-label">
              <input type="checkbox" required disabled={loading} />
              <span>
                J'accepte les <Link to="/terms">conditions d'utilisation</Link> et la{' '}
                <Link to="/privacy">politique de confidentialité</Link>
              </span>
            </label>
          </div>

          <button 
            type="submit" 
            className="auth-button"
            disabled={loading}
          >
            {loading ? 'Création du compte...' : 'Créer mon compte'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Déjà un compte ? <Link to="/login">Se connecter</Link></p>
        </div>
      </div>

      <div className="auth-features">
        <h2>🎁 Ce que vous obtenez gratuitement :</h2>
        <ul>
          <li>✅ Accès à toutes les fonctionnalités de base</li>
          <li>📚 50+ leçons interactives</li>
          <li>🎤 Exercices de prononciation illimités</li>
          <li>🎮 Tous les jeux éducatifs</li>
          <li>👥 Accès à la communauté</li>
          <li>📱 Synchronisation multi-appareils</li>
          <li>📊 Suivi complet de votre progression</li>
        </ul>
        
        <div className="testimonials">
          <h3>💬 Témoignages</h3>
          <blockquote>
            "LinguaLearn a révolutionné ma façon d'apprendre les langues. 
            La reconnaissance vocale est incroyablement précise !"
            <cite>- Sophie, étudiante</cite>
          </blockquote>
        </div>
      </div>
    </div>
  );
};

export default Register;