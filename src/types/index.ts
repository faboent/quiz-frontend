export interface User {
  id: number;
  email: string;
}

export interface Question {
  id: number;
  question_text: string;
  option_1: string;
  option_2: string;
  option_3: string;
  option_4: string;
  correct_option?: number;
  created_by?: number;
  created_at: string;
  updated_at: string;
}

export interface QuizAttempt {
  id: number;
  user_id: number;
  start_time: string;
  end_time?: string;
  score: number;
  total_questions: number;
}

export interface QuizAnswer {
  question_id: number;
  selected_option: number;
}

export interface QuizResult {
  score: number;
  total_questions: number;
  time_taken: number;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface ApiError {
  message: string;
  errors?: Array<{
    msg: string;
    param: string;
    location: string;
  }>;
}
