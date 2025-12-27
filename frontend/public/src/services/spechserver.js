// Service de reconnaissance vocale et analyse de prononciation
class SpeechService {
  constructor() {
    this.API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
  }

  // Analyser la prononciation
  async analyzePronunciation(audioBlob, referenceText, accent = 'en-US') {
    try {
      // Pour le développement, simuler une réponse
      // En production, utiliser l'API backend
      return this.simulateAnalysis(audioBlob, referenceText, accent);
      
      /* Code pour l'API réelle :
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');
      formData.append('referenceText', referenceText);
      formData.append('accent', accent);

      const response = await fetch(`${this.API_URL}/speech/analyze`, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
      */
    } catch (error) {
      console.error('Speech analysis error:', error);
      throw error;
    }
  }

  // Simulation d'analyse pour le développement
  simulateAnalysis(audioBlob, referenceText, accent) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const words = referenceText.split(' ');
        const wordAnalysis = words.map((word, index) => {
          const similarity = Math.random() * 0.3 + 0.7; // 70-100%
          return {
            word,
            recognized: this.simulateRecognition(word),
            confidence: Math.random() * 0.2 + 0.8, // 80-100%
            similarity,
            needsImprovement: similarity < 0.8
          };
        });

        const averageScore = Math.round(
          wordAnalysis.reduce((acc, curr) => acc + curr.similarity, 0) / 
          wordAnalysis.length * 100
        );

        const suggestions = [];
        if (averageScore < 80) {
          suggestions.push(
            "Parlez plus lentement et articulez chaque mot",
            "Écoutez la prononciation native et essayez d'imiter le rythme"
          );
        }

        if (wordAnalysis.some(w => w.similarity < 0.5)) {
          suggestions.push("Certains mots nécessitent plus d'attention");
        }

        resolve({
          recognizedText: wordAnalysis.map(w => w.recognized).join(' '),
          confidence: Math.random() * 0.15 + 0.85,
          pronunciationScore: averageScore,
          wordAnalysis,
          suggestions,
          accent
        });
      }, 1500); // Simuler un délai de traitement
    });
  }

  simulateRecognition(word) {
    const variations = {
      'hello': ['hello', 'helo', 'hallo'],
      'how': ['how', 'hou', 'hao'],
      'are': ['are', 'ar', 'r'],
      'you': ['you', 'yu', 'yo'],
      'today': ['today', 'todey', 'todai']
    };

    if (variations[word.toLowerCase()]) {
      const options = variations[word.toLowerCase()];
      return options[Math.floor(Math.random() * options.length)];
    }

    // Générer une variation aléatoire
    if (Math.random() > 0.8) {
      const chars = word.split('');
      const randomIndex = Math.floor(Math.random() * chars.length);
      chars[randomIndex] = this.getSimilarSound(chars[randomIndex]);
      return chars.join('');
    }

    return word;
  }

  getSimilarSound(char) {
    const similarSounds = {
      'a': ['e', 'o'],
      'e': ['a', 'i'],
      'i': ['e', 'y'],
      'o': ['a', 'u'],
      'u': ['o', 'a'],
      's': ['z', 'sh'],
      't': ['d', 'th']
    };
    
    return similarSounds[char.toLowerCase()]?.[0] || char;
  }

  // Vérifier si la reconnaissance vocale est supportée
  isSpeechRecognitionSupported() {
    return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
  }

  // Démarrer la reconnaissance vocale
  startSpeechRecognition(lang = 'fr-FR') {
    if (!this.isSpeechRecognitionSupported()) {
      throw new Error('Reconnaissance vocale non supportée par le navigateur');
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.lang = lang;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    return recognition;
  }

  // Analyser la qualité audio
  analyzeAudioQuality(audioBlob) {
    return new Promise((resolve) => {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const reader = new FileReader();

      reader.onload = function(e) {
        audioContext.decodeAudioData(e.target.result, function(buffer) {
          const channelData = buffer.getChannelData(0);
          const analysis = {
            duration: buffer.duration,
            sampleRate: buffer.sampleRate,
            channels: buffer.numberOfChannels,
            maxAmplitude: Math.max(...channelData.map(Math.abs)),
            averageAmplitude: channelData.reduce((a, b) => a + Math.abs(b), 0) / channelData.length,
            isTooQuiet: false,
            hasNoise: false,
            quality: 'good'
          };

          // Déterminer la qualité
          if (analysis.averageAmplitude < 0.01) {
            analysis.isTooQuiet = true;
            analysis.quality = 'poor';
          }

          resolve(analysis);
        });
      };

      reader.readAsArrayBuffer(audioBlob);
    });
  }
}

export const speechService = new SpeechService();
export default speechService;