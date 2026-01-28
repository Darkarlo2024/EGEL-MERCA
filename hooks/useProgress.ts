import { useState, useEffect } from 'react';
import { UserProgress, QuizResult } from '../types';

const STORAGE_KEY = 'egel_merca_progress_v1';

const INITIAL_PROGRESS: UserProgress = {
  totalQuizzes: 0,
  averageScore: 0,
  history: [],
  weakAreas: [],
  level: 'Aún no satisfactorio'
};

export const useProgress = () => {
  const [progress, setProgress] = useState<UserProgress>(INITIAL_PROGRESS);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setProgress(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse progress", e);
      }
    }
  }, []);

  // Save Quiz Result
  const saveResult = (result: QuizResult) => {
    setProgress(prev => {
      const newHistory = [...prev.history, result];
      const totalQuizzes = newHistory.length;
      
      // Calculate new average
      const totalScoreSum = newHistory.reduce((acc, curr) => acc + curr.percentage, 0);
      const averageScore = Math.round(totalScoreSum / totalQuizzes);

      // Determine Level
      let level: UserProgress['level'] = 'Aún no satisfactorio';
      if (averageScore >= 60 && averageScore < 85) level = 'Satisfactorio';
      if (averageScore >= 85) level = 'Sobresaliente';

      // Identify Weak Areas (topics with < 60% average)
      const topicPerformance: Record<string, {total: number, count: number}> = {};
      newHistory.forEach(r => {
        if (!topicPerformance[r.topic]) topicPerformance[r.topic] = { total: 0, count: 0 };
        topicPerformance[r.topic].total += r.percentage;
        topicPerformance[r.topic].count += 1;
      });

      const weakAreas = Object.keys(topicPerformance).filter(topic => {
        const avg = topicPerformance[topic].total / topicPerformance[topic].count;
        return avg < 60;
      });

      const newProgress = {
        totalQuizzes,
        averageScore,
        history: newHistory,
        weakAreas,
        level
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(newProgress));
      return newProgress;
    });
  };

  const clearHistory = () => {
    setProgress(INITIAL_PROGRESS);
    localStorage.removeItem(STORAGE_KEY);
  };

  return { progress, saveResult, clearHistory };
};