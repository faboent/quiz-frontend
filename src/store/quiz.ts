import { create } from 'zustand';
import { Question, QuizAnswer, QuizResult } from '../types';
import api from '../utils/api';

interface QuizState {
  questions: Question[];
  currentQuestionIndex: number;
  answers: QuizAnswer[];
  quizAttemptId: number | null;
  result: QuizResult | null;
  startTime: Date | null;
  isLoading: boolean;
  error: string | null;
  startQuiz: () => Promise<void>;
  submitQuiz: () => Promise<void>;
  setAnswer: (questionId: number, selectedOption: number) => void;
  nextQuestion: () => void;
  previousQuestion: () => void;
  resetQuiz: () => void;
}

export const useQuizStore = create<QuizState>((set, get) => ({
  questions: [],
  currentQuestionIndex: 0,
  answers: [],
  quizAttemptId: null,
  result: null,
  startTime: null,
  isLoading: false,
  error: null,

  startQuiz: async () => {
    try {
      set({ isLoading: true, error: null });
      const response = await api.get('/quiz/start');
      set({
        questions: response.data.questions,
        quizAttemptId: response.data.quiz_attempt_id,
        currentQuestionIndex: 0,
        answers: [],
        result: null,
        startTime: new Date(),
        isLoading: false,
      });
    } catch (error) {
      set({ error: 'Failed to start quiz', isLoading: false });
    }
  },

  submitQuiz: async () => {
    try {
      set({ isLoading: true, error: null });
      const { answers, quizAttemptId } = get();
      const response = await api.post('/quiz/submit', {
        quiz_attempt_id: quizAttemptId,
        answers,
      });
      set({
        result: response.data.result,
        isLoading: false,
      });
    } catch (error) {
      set({ error: 'Failed to submit quiz', isLoading: false });
    }
  },

  setAnswer: (questionId: number, selectedOption: number) => {
    const { answers } = get();
    const newAnswers = [...answers];
    const existingAnswerIndex = newAnswers.findIndex(
      (a) => a.question_id === questionId
    );

    if (existingAnswerIndex !== -1) {
      newAnswers[existingAnswerIndex].selected_option = selectedOption;
    } else {
      newAnswers.push({ question_id: questionId, selected_option: selectedOption });
    }

    set({ answers: newAnswers });
  },

  nextQuestion: () => {
    const { currentQuestionIndex, questions } = get();
    if (currentQuestionIndex < questions.length - 1) {
      set({ currentQuestionIndex: currentQuestionIndex + 1 });
    }
  },

  previousQuestion: () => {
    const { currentQuestionIndex } = get();
    if (currentQuestionIndex > 0) {
      set({ currentQuestionIndex: currentQuestionIndex - 1 });
    }
  },

  resetQuiz: () => {
    set({
      questions: [],
      currentQuestionIndex: 0,
      answers: [],
      quizAttemptId: null,
      result: null,
      startTime: null,
      error: null,
    });
  },
}));
