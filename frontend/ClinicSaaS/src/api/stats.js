import api from './axios';

export const statsService = {
    getPatientStats: async () => {
        const { data } = await api.get('/stats/patient');
        return data;
    },
    getDoctorStats: async () => {
        const { data } = await api.get('/stats/doctor');
        return data;
    },
    getDoctorPatients: async () => {
        const { data } = await api.get('/stats/doctor/patients');
        return data;
    },
};
