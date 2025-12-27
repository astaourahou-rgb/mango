import React, { useState } from 'react';
import './Community.css';

const Community = () => {
  const [activeTab, setActiveTab] = useState('discussions');
  const [message, setMessage] = useState('');
  
  const discussions = [
    {
      id: 1,
      user: 'Marie D.',
      level: 'B2',
      language: 'Anglais',
      title: 'Comment améliorer sa compréhension orale ?',
      content: 'Je cherche des conseils pour mieux comprendre les films en anglais...',
      replies: 12,
      likes: 24,
      time: 'Il y a 2 heures'
    },
    {
      id: 2,
      user: 'Jean P.',
      level: 'A1',
      language: 'Espagnol',
      title: 'Difficultés avec la conjugaison',
      content: 'Quelqu\'un peut m\'expliquer les différences entre ser et estar ?',
      replies: 8,
      likes: 15,
      time: 'Hier'
    }
  ];

  const languagePartners = [
    {
      id: 1,
      name: 'Sophie M.',
      native: 'Français',
      learning: 'Anglais',
      level: 'B1',
      interests: ['Voyage', 'Cinéma', 'Cuisine']
    },
    {
      id: 2,
      name: 'Thomas L.',
      native: 'Anglais',
      learning: 'Français',
      level: 'A2',
      interests: ['Sports', 'Technologie', 'Musique']
    }
  ];

  const sendMessage = () => {
    if (message.trim()) {
      console.log('Message envoyé:', message);
      setMessage('');
    }
  };

  return (
    <div className="community-page">
      <header className="page-header">
        <h1>👥 Communauté LinguaLearn</h1>
        <p>Échangez, apprenez et progressez ensemble</p>
      </header>

      {/* Navigation par onglets */}
      <div className="tabs-navigation">
        <button 
          className={`tab-button ${activeTab === 'discussions' ? 'active' : ''}`}
          onClick={() => setActiveTab('discussions')}
        >
          💬 Discussions
        </button>
        
        <button 
          className={`tab-button ${activeTab === 'partners' ? 'active' : ''}`}
          onClick={() => setActiveTab('partners')}
        >
          🤝 Partenaires linguistiques
        </button>
        
        <button 
          className={`tab-button ${activeTab === 'chat' ? 'active' : ''}`}
          onClick={() => setActiveTab('chat')}
        >
          💬 Chat en direct
        </button>
      </div>

      {/* Contenu des onglets */}
      <div className="tab-content">
        {activeTab === 'discussions' && (
          <div className="discussions-tab">
            {/* Nouvelle discussion */}
            <div className="new-discussion">
              <h3>📝 Démarrer une nouvelle discussion</h3>
              <input 
                type="text" 
                placeholder="Titre de la discussion..."
                className="discussion-title"
              />
              <textarea 
                placeholder="Posez votre question ou partagez votre expérience..."
                className="discussion-content"
                rows={4}
              />
              <div className="discussion-actions">
                <select className="language-select">
                  <option>Anglais</option>
                  <option>Espagnol</option>
                  <option>Allemand</option>
                  <option>Français</option>
                </select>
                <button className="post-button">Publier</button>
              </div>
            </div>

            {/* Liste des discussions */}
            <div className="discussions-list">
              <h3>💭 Discussions récentes</h3>
              {discussions.map(discussion => (
                <div key={discussion.id} className="discussion-card">
                  <div className="discussion-header">
                    <div className="user-info">
                      <span className="user-avatar">{discussion.user.charAt(0)}</span>
                      <div className="user-details">
                        <strong>{discussion.user}</strong>
                        <small>Niveau {discussion.level} • {discussion.language}</small>
                      </div>
                    </div>
                    <span className="discussion-time">{discussion.time}</span>
                  </div>
                  
                  <h4 className="discussion-title">{discussion.title}</h4>
                  <p className="discussion-content">{discussion.content}</p>
                  
                  <div className="discussion-footer">
                    <button className="action-button">
                      👍 {discussion.likes}
                    </button>
                    <button className="action-button">
                      💬 {discussion.replies} réponses
                    </button>
                    <button className="reply-button">
                      Répondre
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'partners' && (
          <div className="partners-tab">
            <div className="partners-header">
              <h3>🔍 Trouver un partenaire linguistique</h3>
              <div className="filters">
                <select className="filter-select">
                  <option>Toutes les langues</option>
                  <option>Anglais</option>
                  <option>Espagnol</option>
                </select>
                <select className="filter-select">
                  <option>Tous les niveaux</option>
                  <option>A1</option>
                  <option>A2</option>
                </select>
              </div>
            </div>

            <div className="partners-grid">
              {languagePartners.map(partner => (
                <div key={partner.id} className="partner-card">
                  <div className="partner-header">
                    <div className="partner-avatar">
                      {partner.name.charAt(0)}
                    </div>
                    <div className="partner-info">
                      <h4>{partner.name}</h4>
                      <div className="language-info">
                        <span className="native-lang">
                          🌍 {partner.native}
                        </span>
                        <span className="learning-lang">
                          📚 {partner.learning} ({partner.level})
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="partner-interests">
                    <strong>Centres d'intérêt :</strong>
                    <div className="interests-list">
                      {partner.interests.map((interest, idx) => (
                        <span key={idx} className="interest-tag">
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="partner-actions">
                    <button className="message-button">
                      💬 Envoyer un message
                    </button>
                    <button className="call-button">
                      📞 Appeler
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="partners-info">
              <h4>💡 Comment fonctionne le partenariat linguistique ?</h4>
              <ul>
                <li>Trouvez des partenaires qui apprennent votre langue maternelle</li>
                <li>Échangez régulièrement pour pratiquer</li>
                <li>Corrigez-vous mutuellement</li>
                <li>Partagez des ressources et conseils</li>
                <li>Progressez ensemble vers vos objectifs</li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="chat-tab">
            <div className="chat-container">
              {/* Liste des conversations */}
              <div className="conversations-list">
                <h4>💬 Conversations</h4>
                <div className="conversation-item active">
                  <div className="conversation-avatar">S</div>
                  <div className="conversation-info">
                    <strong>Sophie M.</strong>
                    <small>Dernier message il y a 5 min</small>
                  </div>
                </div>
                <div className="conversation-item">
                  <div className="conversation-avatar">T</div>
                  <div className="conversation-info">
                    <strong>Thomas L.</strong>
                    <small>Dernier message hier</small>
                  </div>
                </div>
              </div>

              {/* Zone de chat */}
              <div className="chat-area">
                <div className="chat-header">
                  <h3>Sophie M.</h3>
                  <span className="user-status">En ligne</span>
                </div>

                <div className="messages-container">
                  <div className="message received">
                    <p>Bonjour ! Comment ça va ?</p>
                    <small>10:30</small>
                  </div>
                  <div className="message sent">
                    <p>Très bien merci ! Et toi ?</p>
                    <small>10:31</small>
                  </div>
                </div>

                <div className="message-input">
                  <input 
                    type="text" 
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tapez votre message..."
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  />
                  <button onClick={sendMessage}>Envoyer</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Événements communautaires */}
      <div className="community-events">
        <h3>📅 Événements à venir</h3>
        <div className="events-list">
          <div className="event-card">
            <h4>🎤 Conversation en anglais</h4>
            <p>Rejoignez notre session de conversation hebdomadaire</p>
            <small>Demain, 18:00 • En ligne</small>
            <button className="join-button">Rejoindre</button>
          </div>
          
          <div className="event-card">
            <h4>🎮 Jeu linguistique</h4>
            <p>Participez à notre tournoi de jeux éducatifs</p>
            <small>Samedi, 20:00 • En ligne</small>
            <button className="join-button">Rejoindre</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Community;