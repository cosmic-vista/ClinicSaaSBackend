import api from './axios';

export const aiService = {
    // Get symptom triage result
    triageSymptoms: async (symptoms) => {
        const { data } = await api.post('/ai/triage', { symptoms });
        return data;
    }
};
