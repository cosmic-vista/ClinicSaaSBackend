import api from './axios';

export const reportService = {
    // Upload report PDF
    uploadReport: async (formData, onUploadProgress) => {
        const { data } = await api.post('/reports/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            onUploadProgress: (progressEvent) => {
                if (onUploadProgress && progressEvent.total) {
                    const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    onUploadProgress(percentCompleted);
                }
            }
        });
        return data;
    },

    // Get patient's own reports
    getPatientReports: async () => {
        const { data } = await api.get('/reports/patient');
        return data;
    },

    // Get a single report by id
    getReportById: async (id) => {
        const { data } = await api.get(`/reports/${id}`);
        return data;
    },

    // Delete a report
    deleteReport: async (id) => {
        const { data } = await api.delete(`/reports/${id}`);
        return data;
    },

    // Get patient reports for a doctor
    getDoctorPatientReports: async (patientId) => {
        const { data } = await api.get(`/reports/doctor/${patientId}`);
        return data;
    }
};
