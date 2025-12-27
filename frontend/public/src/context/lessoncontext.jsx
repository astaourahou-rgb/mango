import React, { createContext, useContext, useState, useCallback } from 'react';
import { lessonService } from '../services/lessonService';
import { offlineService } from '../services/offlineService';

const LessonContext = createContext();

export const useLesson = () => {
  const context = useContext(LessonContext);
  if (!context) {
    throw new Error('useLesson doit être utilisé dans LessonProvider');
  }
  return context;
};

export const LessonProvider = ({ children }) => {
  const [lessons, setLessons] = useState([]);
  const [currentLesson, setCurrentLesson] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState({});
  const [downloadedLessons, setDownloadedLessons] = useState([]);

  const loadLessons = useCallback(async (level = null, category = null) => {
    setLoading(true);
    try {
      let loadedLessons;
      
      // Vérifier d'abord le cache local
      if (navigator.onLine) {
        loadedLessons = await lessonService.getLessons(level, category);
      } else {
        loadedLessons = await offlineService.getDownloadedLessons();
      }
      
      setLessons(loadedLessons);
      
      // Charger la progression
      const progressData = await lessonService.getUserProgress();
      setProgress(progressData);
      
      // Charger les leçons téléchargées
      const downloaded = await offlineService.getDownloadedLessons();
      setDownloadedLessons(downloaded.map(l => l.id));
      
    } catch (error) {
      console.error('Error loading lessons:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const getLesson = useCallback(async (lessonId) => {
    setLoading(true);
    try {
      let lesson;
      
      // Vérifier si la leçon est téléchargée
      if (downloadedLessons.includes(lessonId)) {
        lesson = await offlineService.getLesson(lessonId);
      } else {
        lesson = await lessonService.getLessonById(lessonId);
      }
      
      setCurrentLesson(lesson);
      return lesson;
    } catch (error) {
      console.error('Error loading lesson:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [downloadedLessons]);

  const completeExercise = useCallback(async (lessonId, exerciseId, result) => {
    try {
      const exerciseResult = {
        lessonId,
        exerciseId,
        ...result,
        completedAt: new Date().toISOString()
      };
      
      // Sauvegarder localement
      await offlineService.saveExerciseResult(exerciseResult);
      
      // Synchroniser si en ligne
      if (navigator.onLine) {
        await lessonService.submitExerciseResult(exerciseResult);
      }
      
      // Mettre à jour l'état local
      setProgress(prev => ({
        ...prev,
        [lessonId]: {
          ...prev[lessonId],
          [exerciseId]: result
        }
      }));
      
      return exerciseResult;
    } catch (error) {
      console.error('Error completing exercise:', error);
      throw error;
    }
  }, []);

  const saveProgress = useCallback(async (progressData) => {
    try {
      await offlineService.saveProgress(progressData);
      
      if (navigator.onLine) {
        await lessonService.saveProgress(progressData);
      }
      
      setProgress(prev => ({
        ...prev,
        [progressData.lessonId]: progressData
      }));
    } catch (error) {
      console.error('Error saving progress:', error);
      throw error;
    }
  }, []);

  const loadSavedProgress = useCallback(async (lessonId) => {
    try {
      return await offlineService.getLessonProgress(lessonId);
    } catch (error) {
      console.error('Error loading saved progress:', error);
      return null;
    }
  }, []);

  const downloadLesson = useCallback(async (lessonId) => {
    try {
      setLoading(true);
      await offlineService.downloadLesson(lessonId);
      
      setDownloadedLessons(prev => [...prev, lessonId]);
      return true;
    } catch (error) {
      console.error('Error downloading lesson:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteDownloadedLesson = useCallback(async (lessonId) => {
    try {
      await offlineService.deleteLesson(lessonId);
      setDownloadedLessons(prev => prev.filter(id => id !== lessonId));
    } catch (error) {
      console.error('Error deleting lesson:', error);
      throw error;
    }
  }, []);

  const getLessonProgress = useCallback((lessonId) => {
    return progress[lessonId] || null;
  }, [progress]);

  const value = {
    lessons,
    currentLesson,
    loading,
    progress,
    downloadedLessons,
    loadLessons,
    getLesson,
    completeExercise,
    saveProgress,
    loadSavedProgress,
    downloadLesson,
    deleteDownloadedLesson,
    getLessonProgress
  };

  return (
    <LessonContext.Provider value={value}>
      {children}
    </LessonContext.Provider>
  );
};