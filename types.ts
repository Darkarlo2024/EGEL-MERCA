export interface Topic {
  name: string;
  topics: string[];
}

export interface Section {
  name: string;
  weight: string;
  areas: Topic[];
}

export interface ExamStructure {
  exam_type: string;
  sections: Section[];
}

export interface Question {
  id: string;
  stem: string; // The question text/scenario
  options: string[];
  correctIndex: number;
  explanation: string;
  distractorExplanations: string[]; // Why the wrong answers are wrong
  difficulty: 'básico' | 'intermedio' | 'tipo CENEVAL';
}

export interface StudyGuideContent {
  title: string;
  content: string; // Markdown formatted content
}

export type ViewState = 'home' | 'study' | 'quiz' | 'results';

export interface QuizState {
  questions: Question[];
  currentQuestionIndex: number;
  answers: number[]; // Index of selected answer per question, -1 if unanswered
  isFinished: boolean;
}

export interface QuizResult {
  date: string;
  topic: string;
  score: number;
  totalQuestions: number;
  percentage: number;
}

export interface UserProgress {
  totalQuizzes: number;
  averageScore: number;
  history: QuizResult[];
  weakAreas: string[];
  level: 'Aún no satisfactorio' | 'Satisfactorio' | 'Sobresaliente';
}