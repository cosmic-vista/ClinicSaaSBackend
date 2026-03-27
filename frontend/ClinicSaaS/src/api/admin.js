import api from './axios';

export const adminService = {
    getStats: async () => {
        const { data } = await api.get('/stats/admin');
        return data;
    },

    approveDoctor: async (doctorId) => {
        const { data } = await api.patch(`/doctors/approve/${doctorId}`);
        return data;
    },

    getDoctors: async () => {
        const { data } = await api.get('/doctors');
        return data;
    },
};
