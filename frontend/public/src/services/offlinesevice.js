// Service de gestion hors ligne
class OfflineService {
  constructor() {
    this.dbName = 'LinguaLearnDB';
    this.dbVersion = 2;
    this.db = null;
    this.syncQueue = [];
    this.isSyncing = false;
  }

  // Initialiser la base de données IndexedDB
  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => {
        console.error('IndexedDB error:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        console.log('IndexedDB initialized successfully');
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        
        // Store pour les leçons
        if (!db.objectStoreNames.contains('lessons')) {
          const lessonStore = db.createObjectStore('lessons', { keyPath: 'id' });
          lessonStore.createIndex('level', 'level', { unique: false });
          lessonStore.createIndex('downloaded', 'downloaded', { unique: false });
          lessonStore.createIndex('category', 'category', { unique: false });
        }

        // Store pour les progrès
        if (!db.objectStoreNames.contains('progress')) {
          const progressStore = db.createObjectStore('progress', { 
            keyPath: ['userId', 'lessonId'] 
          });
          progressStore.createIndex('userId', 'userId', { unique: false });
          progressStore.createIndex('lessonId', 'lessonId', { unique: false });
        }

        // Store pour les exercices
        if (!db.objectStoreNames.contains('exercises')) {
          const exerciseStore = db.createObjectStore('exercises', { keyPath: 'id' });
          exerciseStore.createIndex('lessonId', 'lessonId', { unique: false });
        }

        // Store pour la file de synchronisation
        if (!db.objectStoreNames.contains('syncQueue')) {
          db.createObjectStore('syncQueue', { 
            keyPath: 'id',
            autoIncrement: true 
          });
        }

        // Store pour le cache média
        if (!db.objectStoreNames.contains('mediaCache')) {
          db.createObjectStore('mediaCache', { keyPath: 'url' });
        }

        // Store pour les paramètres utilisateur
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      };
    });
  }

  // Télécharger une leçon pour le mode hors ligne
  async downloadLesson(lessonId) {
    try {
      // Récupérer la leçon de l'API
      const lesson = await this.fetchLesson(lessonId);
      
      // Télécharger les médias associés
      const mediaUrls = this.extractMediaUrls(lesson);
      await this.cacheMedia(mediaUrls);
      
      // Sauvegarder la leçon dans IndexedDB
      const transaction = this.db.transaction(['lessons', 'exercises'], 'readwrite');
      
      await transaction.objectStore('lessons').put({
        ...lesson,
        downloaded: true,
        downloadedAt: new Date().toISOString(),
        size: this.calculateLessonSize(lesson)
      });
      
      // Sauvegarder les exercices
      if (lesson.exercises) {
        for (const exercise of lesson.exercises) {
          await transaction.objectStore('exercises').put({
            ...exercise,
            lessonId: lesson.id
          });
        }
      }
      
      await transaction.complete;
      
      return lesson;
    } catch (error) {
      console.error('Error downloading lesson:', error);
      throw error;
    }
  }

  // Récupérer une leçon téléchargée
  async getLesson(lessonId) {
    const transaction = this.db.transaction(['lessons', 'exercises'], 'readonly');
    const lessonStore = transaction.objectStore('lessons');
    const exerciseStore = transaction.objectStore('exercises');
    
    const lesson = await lessonStore.get(lessonId);
    
    if (lesson) {
      const exercises = await exerciseStore.index('lessonId').getAll(lessonId);
      return {
        ...lesson,
        exercises
      };
    }
    
    return null;
  }

  // Obtenir toutes les leçons téléchargées
  async getDownloadedLessons() {
    const transaction = this.db.transaction(['lessons'], 'readonly');
    const store = transaction.objectStore('lessons');
    const index = store.index('downloaded');
    
    return await index.getAll(true);
  }

  // Sauvegarder la progression
  async saveProgress(progressData) {
    const transaction = this.db.transaction(['progress'], 'readwrite');
    const store = transaction.objectStore('progress');
    
    await store.put(progressData);
    await transaction.complete;
    
    // Ajouter à la file de synchronisation
    await this.addToSyncQueue({
      type: 'progress',
      data: progressData,
      timestamp: new Date().toISOString()
    });
  }

  // Charger la progression d'une leçon
  async getLessonProgress(lessonId) {
    const transaction = this.db.transaction(['progress'], 'readonly');
    const store = transaction.objectStore('progress');
    
    // Ici, vous devrez adapter en fonction de votre structure de clé
    const userId = localStorage.getItem('userId');
    if (userId) {
      return await store.get([userId, lessonId]);
    }
    
    return null;
  }

  // Sauvegarder le résultat d'un exercice
  async saveExerciseResult(result) {
    const transaction = this.db.transaction(['progress'], 'readwrite');
    const store = transaction.objectStore('progress');
    
    const existing = await this.getLessonProgress(result.lessonId);
    const updated = {
      ...existing,
      [result.exerciseId]: result,
      lastUpdated: new Date().toISOString()
    };
    
    await store.put(updated);
    await transaction.complete;
    
    await this.addToSyncQueue({
      type: 'exercise_result',
      data: result,
      timestamp: new Date().toISOString()
    });
  }

  // Gestion du cache média
  async cacheMedia(urls) {
    const uniqueUrls = [...new Set(urls.filter(url => url))];
    
    for (const url of uniqueUrls) {
      try {
        const response = await fetch(url);
        const blob = await response.blob();
        
        const transaction = this.db.transaction(['mediaCache'], 'readwrite');
        await transaction.objectStore('mediaCache').put({
          url,
          blob,
          cachedAt: new Date().toISOString(),
          size: blob.size
        });
        
        await transaction.complete;
      } catch (error) {
        console.error(`Error caching media ${url}:`, error);
      }
    }
  }

  // Obtenir un média du cache
  async getCachedMedia(url) {
    const transaction = this.db.transaction(['mediaCache'], 'readonly');
    const store = transaction.objectStore('mediaCache');
    
    const cached = await store.get(url);
    if (cached) {
      return URL.createObjectURL(cached.blob);
    }
    
    return null;
  }

  // Gestion de la file de synchronisation
  async addToSyncQueue(item) {
    const transaction = this.db.transaction(['syncQueue'], 'readwrite');
    await transaction.objectStore('syncQueue').add(item);
    await transaction.complete;
  }

  async getSyncQueue() {
    const transaction = this.db.transaction(['syncQueue'], 'readonly');
    const store = transaction.objectStore('syncQueue');
    
    return await store.getAll();
  }

  async clearSyncQueueItem(id) {
    const transaction = this.db.transaction(['syncQueue'], 'readwrite');
    await transaction.objectStore('syncQueue').delete(id);
    await transaction.complete;
  }

  // Synchronisation avec le serveur
  async sync() {
    if (this.isSyncing || !navigator.onLine) {
      return;
    }
    
    this.isSyncing = true;
    
    try {
      const queue = await this.getSyncQueue();
      
      for (const item of queue) {
        try {
          switch (item.type) {
            case 'progress':
              // Envoyer la progression au serveur
              await this.sendProgressToServer(item.data);
              break;
              
            case 'exercise_result':
              // Envoyer le résultat d'exercice au serveur
              await this.sendExerciseResultToServer(item.data);
              break;
          }
          
          // Supprimer de la file après synchronisation réussie
          await this.clearSyncQueueItem(item.id);
        } catch (error) {
          console.error('Sync error for item:', item, error);
          // L'élément restera dans la file pour une nouvelle tentative
        }
      }
      
      // Télécharger les mises à jour du serveur
      await this.pullUpdatesFromServer();
      
    } catch (error) {
      console.error('Sync error:', error);
    } finally {
      this.isSyncing = false;
    }
  }

  // Méthodes d'assistance
  async fetchLesson(lessonId) {
    // Simulation - remplacer par un appel API réel
    return {
      id: lessonId,
      title: 'Leçon exemple',
      description: 'Description de la leçon',
      level: 'A1',
      duration: 15,
      points: 100,
      exercises: [],
      downloaded: true
    };
  }

  extractMediaUrls(lesson) {
    const urls = [];
    
    if (lesson.videoUrl) urls.push(lesson.videoUrl);
    if (lesson.audioUrl) urls.push(lesson.audioUrl);
    if (lesson.thumbnailUrl) urls.push(lesson.thumbnailUrl);
    
    if (lesson.exercises) {
      lesson.exercises.forEach(exercise => {
        if (exercise.audioUrl) urls.push(exercise.audioUrl);
        if (exercise.imageUrl) urls.push(exercise.imageUrl);
      });
    }
    
    return urls;
  }

  calculateLessonSize(lesson) {
    // Estimation de la taille (en octets)
    let size = JSON.stringify(lesson).length;
    
    // Ajouter une estimation pour les médias
    if (lesson.videoUrl) size += 50 * 1024 * 1024; // 50MB pour vidéo
    if (lesson.audioUrl) size += 5 * 1024 * 1024; // 5MB pour audio
    
    return size;
  }

  async sendProgressToServer(progress) {
    // Implémenter l'envoi au serveur
    console.log('Sending progress to server:', progress);
  }

  async sendExerciseResultToServer(result) {
    // Implémenter l'envoi au serveur
    console.log('Sending exercise result to server:', result);
  }

  async pullUpdatesFromServer() {
    // Implémenter la récupération des mises à jour
    console.log('Pulling updates from server');
  }

  // Nettoyage du cache
  async clearCache() {
    const transaction = this.db.transaction(['mediaCache'], 'readwrite');
    await transaction.objectStore('mediaCache').clear();
    await transaction.complete;
  }

  async clearAllData() {
    const stores = ['lessons', 'progress', 'exercises', 'syncQueue', 'mediaCache', 'settings'];
    
    for (const storeName of stores) {
      const transaction = this.db.transaction([storeName], 'readwrite');
      await transaction.objectStore(storeName).clear();
      await transaction.complete;
    }
  }

  // Estimation de l'espace utilisé
  async getStorageUsage() {
    if (navigator.storage && navigator.storage.estimate) {
      try {
        const estimate = await navigator.storage.estimate();
        return {
          used: estimate.usage,
          quota: estimate.quota,
          percentage: (estimate.usage / estimate.quota) * 100
        };
      } catch (error) {
        console.error('Storage estimate error:', error);
      }
    }
    
    return null;
  }
}

export const offlineService = new OfflineService();

// Initialiser au démarrage
export const initOfflineSync = async () => {
  try {
    await offlineService.init();
    
    // Démarrer la synchronisation périodique
    setInterval(() => {
      if (navigator.onLine) {
        offlineService.sync();
      }
    }, 5 * 60 * 1000); // Toutes les 5 minutes
    
    // Synchroniser quand la connexion revient
    window.addEventListener('online', () => {
      offlineService.sync();
    });
    
    console.log('Offline service initialized');
  } catch (error) {
    console.error('Failed to initialize offline service:', error);
  }
};

export default offlineService;