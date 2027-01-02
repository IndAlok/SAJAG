import api from './api';

export const generateAIResponse = async (userMessage, context = {}) => {
  try {
    const response = await api.post(
      '/ai/chat',
      { message: userMessage, stats: context.stats },
      { timeout: 60000 }
    );
    return response.data.data.text;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to generate response');
  }
};

export const getQuickSuggestions = () => [
  'What training gaps exist in flood-prone states?',
  'Suggest a quarterly training plan for earthquake preparedness',
  'Analyze our current thematic coverage distribution',
  'What are best practices for community disaster training?',
  'How can we improve partner engagement?',
  'Recommend training programs for coastal regions',
];
