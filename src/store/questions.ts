import { create } from 'zustand';
import { Question } from '../types';
import api from '../utils/api';

interface QuestionsState {
  questions: Question[];
  isLoading: boolean;
  error: string | null;
  fetchQuestions: () => Promise<void>;
  createQuestion: (question: Omit<Question, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateQuestion: (id: number, question: Partial<Question>) => Promise<void>;
  deleteQuestion: (id: number) => Promise<void>;
}

export const useQuestionsStore = create<QuestionsState>((set, get) => ({
  questions: [],
  isLoading: false,
  error: null,

  fetchQuestions: async () => {
    try {
      set({ isLoading: true, error: null });
      const response = await api.get('/questions');
      set({ questions: response.data, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to fetch questions', isLoading: false });
    }
  },

  createQuestion: async (question) => {
    try {
      set({ isLoading: true, error: null });
      const response = await api.post('/questions', question);
      set((state) => ({
        questions: [...state.questions, response.data],
        isLoading: false,
      }));
    } catch (error) {
      set({ error: 'Failed to create question', isLoading: false });
    }
  },

  updateQuestion: async (id, question) => {
    try {
      set({ isLoading: true, error: null });
      const response = await api.put(`/questions/${id}`, question);
      set((state) => ({
        questions: state.questions.map((q) =>
          q.id === id ? response.data : q
        ),
        isLoading: false,
      }));
    } catch (error) {
      set({ error: 'Failed to update question', isLoading: false });
    }
  },

  deleteQuestion: async (id) => {
    try {
      set({ isLoading: true, error: null });
      await api.delete(`/questions/${id}`);
      set((state) => ({
        questions: state.questions.filter((q) => q.id !== id),
        isLoading: false,
      }));
    } catch (error) {
      set({ error: 'Failed to delete question', isLoading: false });
    }
  },
}));
