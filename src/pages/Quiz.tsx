import { useState, useEffect } from 'react';
import api from '../utils/api';

interface Question {
  id: number;
  question_text: string;
  option_1: string;
  option_2: string;
  option_3: string;
  option_4: string;
}

interface QuizState {
  questions: Question[];
  currentIndex: number;
  answers: { [key: number]: number };
  quizStarted: boolean;
  quizCompleted: boolean;
  score?: number;
  timeTaken?: number;
  startTime?: Date;
  quizAttemptId?: number;
}

export const Quiz = () => {
  const [state, setState] = useState<QuizState>({
    questions: [],
    currentIndex: 0,
    answers: {},
    quizStarted: false,
    quizCompleted: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const response = await api.get('/quiz/start');
        setState(prev => ({
          ...prev,
          questions: response.data.questions,
          quizAttemptId: response.data.quiz_attempt_id,
          quizStarted: false,
        }));
        setLoading(false);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch quiz');
        setLoading(false);
        console.error('Error fetching quiz:', err);
      }
    };

    fetchQuiz();
  }, []);

  useEffect(() => {
    let timerId: number | undefined;
    if (state.quizStarted && !state.quizCompleted && state.startTime) {
      timerId = window.setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - state.startTime!.getTime()) / 1000));
      }, 1000);
    }
    return () => {
      if (timerId) window.clearInterval(timerId);
    };
  }, [state.quizStarted, state.quizCompleted, state.startTime]);

  const startQuiz = () => {
    setState(prev => ({
      ...prev,
      quizStarted: true,
      startTime: new Date(),
    }));
  };

  const handleAnswer = (optionNumber: number) => {
    setState(prev => ({
      ...prev,
      answers: {
        ...prev.answers,
        [prev.questions[prev.currentIndex].id]: optionNumber,
      },
    }));
  };

  const nextQuestion = () => {
    if (state.currentIndex < state.questions.length - 1) {
      setState(prev => ({
        ...prev,
        currentIndex: prev.currentIndex + 1,
      }));
    }
  };

  const previousQuestion = () => {
    if (state.currentIndex > 0) {
      setState(prev => ({
        ...prev,
        currentIndex: prev.currentIndex - 1,
      }));
    }
  };

  const submitQuiz = async () => {
    try {
      if (!state.quizAttemptId) {
        throw new Error('Quiz attempt ID not found');
      }

      const answers = Object.entries(state.answers).map(([question_id, selected_option]) => ({
        question_id: parseInt(question_id),
        selected_option,
      }));

      const response = await api.post('/quiz/submit', {
        quiz_attempt_id: state.quizAttemptId,
        answers,
      });

      setState(prev => ({
        ...prev,
        quizCompleted: true,
        score: response.data.result.score,
        timeTaken: response.data.result.time_taken,
      }));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit quiz');
      console.error('Error submitting quiz:', err);
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return <div className="text-center p-4">Loading quiz...</div>;
  }

  if (error) {
    return <div className="text-center text-red-600 p-4">{error}</div>;
  }

  if (state.quizCompleted) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold text-center mb-6">Quiz Results</h2>
          <div className="space-y-4">
            <p className="text-lg">
              Score: {state.score} out of {state.questions.length}
            </p>
            <p className="text-lg">
              Time taken: {formatTime(state.timeTaken || 0)}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
            >
              Take Another Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!state.quizStarted) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl text-center">
        <h2 className="text-2xl font-bold mb-4">Ready to start the quiz?</h2>
        <p className="mb-6 text-gray-600">
          You will have {state.questions.length} questions to answer.
        </p>
        <button
          onClick={startQuiz}
          className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700"
        >
          Start Quiz
        </button>
      </div>
    );
  }

  const currentQuestion = state.questions[state.currentIndex];
  const selectedAnswer = state.answers[currentQuestion.id];

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="flex justify-between items-center mb-6">
        <div className="text-lg font-medium">
          Question {state.currentIndex + 1} of {state.questions.length}
        </div>
        <div className="text-lg font-medium">
          Time: {formatTime(elapsedTime)}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-6">{currentQuestion.question_text}</h2>
        <div className="space-y-4">
          {[1, 2, 3, 4].map((optionNum) => (
            <button
              key={optionNum}
              onClick={() => handleAnswer(optionNum)}
              className={`w-full text-left p-4 rounded-lg border ${
                selectedAnswer === optionNum
                  ? 'bg-indigo-100 border-indigo-500'
                  : 'hover:bg-gray-50 border-gray-200'
              }`}
            >
              {optionNum}. {currentQuestion[`option_${optionNum}` as keyof Question]}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-between">
        <button
          onClick={previousQuestion}
          disabled={state.currentIndex === 0}
          className={`px-4 py-2 rounded ${
            state.currentIndex === 0
              ? 'bg-gray-300 cursor-not-allowed'
              : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          Previous
        </button>
        {state.currentIndex === state.questions.length - 1 ? (
          <button
            onClick={submitQuiz}
            disabled={Object.keys(state.answers).length !== state.questions.length}
            className={`px-4 py-2 rounded ${
              Object.keys(state.answers).length !== state.questions.length
                ? 'bg-gray-300 cursor-not-allowed'
                : 'bg-green-600 text-white hover:bg-green-700'
            }`}
          >
            Submit Quiz
          </button>
        ) : (
          <button
            onClick={nextQuestion}
            className="px-4 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700"
          >
            Next
          </button>
        )}
      </div>

      <div className="mt-6 flex justify-center space-x-2">
        {state.questions.map((_, index) => (
          <div
            key={index}
            className={`w-3 h-3 rounded-full ${
              state.answers[state.questions[index].id]
                ? 'bg-indigo-600'
                : 'bg-gray-300'
            }`}
          />
        ))}
      </div>
    </div>
  );
};