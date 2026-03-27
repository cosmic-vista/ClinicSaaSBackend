import api from './axios';

export const appointmentService = {
    // Get all approved doctors
    getDoctors: async () => {
        const { data } = await api.get('/doctors/approved');
        return data;
    },

    // Book an appointment
    bookAppointment: async (payload) => {
        const { data } = await api.post('/appointments/book', payload);
        return data;
    },

    // Get current patient appointments
    getPatientAppointments: async () => {
        const { data } = await api.get('/appointments/patient');
        return data;
    },

    // Get booked slots for a specific doctor & date
    getBookedSlots: async (doctorId, date) => {
        const { data } = await api.get(`/appointments/booked?doctorId=${doctorId}&date=${date}`);
        return data.bookedSlots || [];
    },

    // Get doctor schedule
    getDoctorAppointments: async () => {
        const { data } = await api.get('/appointments/doctor');
        return data;
    },

    // Update appointment status (Doctor only)
    updateStatus: async (id, status) => {
        const { data } = await api.patch(`/appointments/status/${id}`, { status });
        return data;
    }
};
