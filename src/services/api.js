import axios from 'axios';

const API_URL = import.meta.env.VITE_GOOGLE_APP_SCRIPT_URL;

// Helper to check if URL is valid
const isMockMode = () => !API_URL || API_URL.includes('YOUR_GAS_URL') || API_URL.includes('YOUR_SCRIPT_ID');

export const fetchQuestions = async (count = 5) => {
  if (isMockMode()) {
    console.warn('Using mock data because API_URL is not configured.');
    return {
      status: 'success',
      questions: Array.from({ length: count }).map((_, i) => ({
        id: `mock-${i}`,
        question: `這是第 ${i + 1} 題的模擬題目？ (Mock Question)`,
        options: {
          A: '選項 A (Option A)',
          B: '選項 B (Option B)',
          C: '選項 C (Option C)',
          D: '選項 D (Option D)'
        },
        answer: 'A'
      }))
    };
  }

  try {
    const response = await axios.get(`${API_URL}?count=${count}`, { timeout: 5000 });
    return response.data;
  } catch (error) {
    console.error('Error fetching questions:', error);
    // Fallback to mock data on error?
    // Maybe better to throw so UI shows error.
    throw error;
  }
};

export const submitScore = async (data) => {
  // data: { id, score, passed }
  if (isMockMode()) {
    console.log('Mock submit score:', data);
    // Simulate delay for realism
    await new Promise(resolve => setTimeout(resolve, 800));
    return { status: 'success', mock: true };
  }

  try {
    // Use text/plain to avoid CORS preflight complications with GAS
    const response = await axios.post(API_URL, JSON.stringify(data), {
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      timeout: 5000
    });
    return response.data;
  } catch (error) {
    console.error('Error submitting score:', error);
    throw error; 
  }
};
