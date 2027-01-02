import api from './api';

export const getTrainings = async (params = {}) => {
  const response = await api.get('/programs', { params });
  return response.data;
};

export const getTrainingById = async (id) => {
  const response = await api.get(`/programs/${id}`);
  return response.data.data || response.data;
};

export const createTraining = async (trainingData) => {
  const response = await api.post('/programs', trainingData);
  return response.data.data || response.data;
};

export const updateTraining = async (id, trainingData) => {
  const response = await api.put(`/programs/${id}`, trainingData);
  return response.data.data || response.data;
};

export const deleteTraining = async (id) => {
  const response = await api.delete(`/programs/${id}`);
  return response.data;
};

const summarize = (ids, results) => {
  const doneIds = ids.filter((_, i) => results[i].status === 'fulfilled');
  const failure = results.find(r => r.status === 'rejected')?.reason;

  return {
    doneIds,
    succeeded: doneIds.length,
    failed: ids.length - doneIds.length,
    total: ids.length,
    message: failure && (failure.response?.data?.message || failure.message),
  };
};

export const bulkDeleteTrainings = async (ids) => {
  const results = await Promise.allSettled(
    ids.map(id => deleteTraining(id))
  );

  return summarize(ids, results);
};

export const bulkUpdateStatus = async (ids, status) => {
  const results = await Promise.allSettled(
    ids.map(id => updateTraining(id, { status }))
  );

  return summarize(ids, results);
};
