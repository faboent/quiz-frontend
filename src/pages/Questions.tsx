import { useState, useEffect } from 'react';
import api from '../utils/api';

interface Question {
  id: number;
  question_text: string;
  option_1: string;
  option_2: string;
  option_3: string;
  option_4: string;
  correct_option: number;
}

interface QuestionFormData {
  question_text: string;
  option_1: string;
  option_2: string;
  option_3: string;
  option_4: string;
  correct_option: number;
}

const emptyFormData: QuestionFormData = {
  question_text: '',
  option_1: '',
  option_2: '',
  option_3: '',
  option_4: '',
  correct_option: 1,
};

export const Questions = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [formData, setFormData] = useState<QuestionFormData>(emptyFormData);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const response = await api.get('/questions');
      setQuestions(response.data);
      setLoading(false);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch questions');
      setLoading(false);
      console.error('Error fetching questions:', err);
    }
  };

  const handleOpenModal = (question?: Question) => {
    if (question) {
      setEditingQuestion(question);
      setFormData({
        question_text: question.question_text,
        option_1: question.option_1,
        option_2: question.option_2,
        option_3: question.option_3,
        option_4: question.option_4,
        correct_option: question.correct_option,
      });
    } else {
      setEditingQuestion(null);
      setFormData(emptyFormData);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingQuestion(null);
    setFormData(emptyFormData);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingQuestion) {
        await api.put(`/questions/${editingQuestion.id}`, formData);
      } else {
        await api.post('/questions', formData);
      }
      await fetchQuestions();
      handleCloseModal();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save question');
      console.error('Error saving question:', err);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this question?')) {
      try {
        await api.delete(`/questions/${id}`);
        await fetchQuestions();
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to delete question');
        console.error('Error deleting question:', err);
      }
    }
  };

  if (loading) {
    return <div className="text-center p-4">Loading questions...</div>;
  }

  if (error) {
    return <div className="text-center text-red-600 p-4">{error}</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Questions Management</h1>
        <button
          className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
          onClick={() => handleOpenModal()}
        >
          Add Question
        </button>
      </div>

      {questions.length === 0 ? (
        <div className="text-center text-gray-500 p-4">
          No questions available. Add your first question!
        </div>
      ) : (
        <div className="grid gap-4">
          {questions.map((question) => (
            <div key={question.id} className="bg-white p-6 rounded-lg shadow">
              <div className="flex justify-between items-start">
                <h2 className="text-xl font-semibold mb-4">{question.question_text}</h2>
                <div className="space-x-2">
                  <button
                    className="text-indigo-600 hover:text-indigo-800"
                    onClick={() => handleOpenModal(question)}
                  >
                    Edit
                  </button>
                  <button
                    className="text-red-600 hover:text-red-800"
                    onClick={() => handleDelete(question.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <p className={question.correct_option === 1 ? 'text-green-600 font-medium' : ''}>
                  1. {question.option_1}
                </p>
                <p className={question.correct_option === 2 ? 'text-green-600 font-medium' : ''}>
                  2. {question.option_2}
                </p>
                <p className={question.correct_option === 3 ? 'text-green-600 font-medium' : ''}>
                  3. {question.option_3}
                </p>
                <p className={question.correct_option === 4 ? 'text-green-600 font-medium' : ''}>
                  4. {question.option_4}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>

            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
              <div className="sm:flex sm:items-start">
                <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                    {editingQuestion ? 'Edit Question' : 'Add New Question'}
                  </h3>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Question</label>
                      <textarea
                        value={formData.question_text}
                        onChange={(e) => setFormData({ ...formData, question_text: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        rows={3}
                        required
                      />
                    </div>

                    {[1, 2, 3, 4].map((num) => (
                      <div key={num}>
                        <label className="block text-sm font-medium text-gray-700">
                          Option {num}
                        </label>
                        <div className="mt-1 flex rounded-md shadow-sm">
                          <input
                            type="text"
                            value={formData[`option_${num}` as keyof QuestionFormData]}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                [`option_${num}`]: e.target.value,
                              })
                            }
                            className="flex-1 rounded-md border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, correct_option: num })}
                            className={`ml-2 inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md ${
                              formData.correct_option === num
                                ? 'text-white bg-green-600 hover:bg-green-700'
                                : 'text-gray-700 bg-gray-100 hover:bg-gray-200'
                            }`}
                          >
                            Correct
                          </button>
                        </div>
                      </div>
                    ))}

                    <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                      <button
                        type="submit"
                        className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:ml-3 sm:w-auto sm:text-sm"
                      >
                        {editingQuestion ? 'Save Changes' : 'Add Question'}
                      </button>
                      <button
                        type="button"
                        onClick={handleCloseModal}
                        className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:w-auto sm:text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};