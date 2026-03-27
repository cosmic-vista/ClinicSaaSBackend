import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import api from '../api/axios';

const statusStyles = {
    pending: 'bg-amber-50 text-amber-600 border-amber-100',
    confirmed: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    cancelled: 'bg-red-50 text-red-600 border-red-100',
};

export default function PatientDashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState({ upcomingAppointments: 0, totalReports: 0 });
    const [recentAppointments, setRecentAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/stats/patient')
            .then(({ data }) => {
                if (data.success) {
                    setStats(data.stats);
                    setRecentAppointments(data.recentAppointments || []);
                }
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="max-w-4xl">
            <header className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Health Overview</h1>
                <p className="text-gray-500">Welcome back, {user?.name}. Here&apos;s your health activity.</p>
            </header>

            {/* Stats cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <p className="text-sm font-medium text-gray-500 mb-1">Upcoming Appointments</p>
                    <p className="text-3xl font-bold text-blue-600">
                        {loading ? <span className="animate-pulse">—</span> : stats.upcomingAppointments}
                    </p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <p className="text-sm font-medium text-gray-500 mb-1">Medical Reports</p>
                    <p className="text-3xl font-bold text-emerald-600">
                        {loading ? <span className="animate-pulse">—</span> : stats.totalReports}
                    </p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <p className="text-sm font-medium text-gray-500 mb-1">AI Doc Cases</p>
                    <p className="text-3xl font-bold text-amber-600">—</p>
                </div>
            </div>

            {/* Recent Appointments */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
                    <h3 className="font-bold text-gray-900">Recent Appointments</h3>
                    <Link to="/patient/appointments" className="text-sm font-medium text-blue-600 hover:text-blue-700">
                        View all →
                    </Link>
                </div>

                {loading ? (
                    <div className="p-8 flex justify-center">
                        <div className="w-6 h-6 border-2 border-gray-200 border-t-blue-600 rounded-full animate-spin" />
                    </div>
                ) : recentAppointments.length === 0 ? (
                    <div className="p-10 text-center">
                        <div className="w-14 h-14 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-7 h-7 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <h3 className="font-semibold text-gray-700 mb-1">No appointments yet</h3>
                        <p className="text-sm text-gray-400 mb-4">Get expert medical advice from certified doctors.</p>
                        <Link to="/patient/appointments/book" className="inline-block bg-blue-600 text-white font-semibold py-2 px-5 rounded-lg hover:bg-blue-700 transition-colors text-sm">
                            Book Appointment
                        </Link>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-50">
                        {recentAppointments.map(appt => (
                            <div key={appt._id} className="px-6 py-4 flex items-center justify-between gap-3 hover:bg-gray-50/50 transition-colors">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs flex-shrink-0">
                                        {appt.doctor?.user?.name?.charAt(0) || 'D'}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-gray-900">Dr. {appt.doctor?.user?.name}</p>
                                        <p className="text-xs text-gray-500">{appt.doctor?.specialization}</p>
                                    </div>
                                </div>
                                <div className="text-right flex-shrink-0">
                                    <p className="text-sm text-gray-700">{new Date(appt.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}</p>
                                    <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border mt-0.5 ${statusStyles[appt.status]}`}>
                                        {appt.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
