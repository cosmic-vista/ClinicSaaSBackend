import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import api from '../api/axios';

const statusStyles = {
    pending: 'bg-amber-50 text-amber-600 border-amber-100',
    confirmed: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    cancelled: 'bg-red-50 text-red-600 border-red-100',
};

export default function DoctorDashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState({ todayAppointments: 0, pendingReviews: 0, totalPatients: 0 });
    const [recentAppointments, setRecentAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/stats/doctor')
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
        <div className="max-w-6xl">
            <header className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Doctor&apos;s Panel</h1>
                <p className="text-gray-500">Hello Dr. {user?.name?.split(' ')[0]}. Here&apos;s your schedule overview.</p>
            </header>

            {/* Stats cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <p className="text-sm font-medium text-gray-500 mb-1">Today&apos;s Appointments</p>
                    <p className="text-3xl font-bold text-blue-600">
                        {loading ? <span className="animate-pulse">—</span> : stats.todayAppointments}
                    </p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <p className="text-sm font-medium text-gray-500 mb-1">Pending Reviews</p>
                    <p className="text-3xl font-bold text-amber-600">
                        {loading ? <span className="animate-pulse">—</span> : stats.pendingReviews}
                    </p>
                    {stats.pendingReviews > 0 && (
                        <Link to="/doctor/schedule" className="text-xs text-amber-600 font-semibold hover:underline mt-1 inline-block">
                            Review now →
                        </Link>
                    )}
                </div>
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <p className="text-sm font-medium text-gray-500 mb-1">Total Patients</p>
                    <p className="text-3xl font-bold text-purple-600">
                        {loading ? <span className="animate-pulse">—</span> : stats.totalPatients}
                    </p>
                </div>
            </div>

            {/* Recent Appointments */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
                    <h3 className="font-bold text-gray-900">Recent Appointments</h3>
                    <Link to="/doctor/schedule" className="text-sm font-medium text-blue-600 hover:text-blue-700">
                        Full Schedule →
                    </Link>
                </div>

                {loading ? (
                    <div className="p-8 flex justify-center">
                        <div className="w-6 h-6 border-2 border-gray-200 border-t-blue-600 rounded-full animate-spin" />
                    </div>
                ) : recentAppointments.length === 0 ? (
                    <div className="p-12 text-center">
                        <p className="text-gray-400 italic">No appointments scheduled yet.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-50">
                        {recentAppointments.map(appt => (
                            <div key={appt._id} className="px-6 py-4 flex items-center justify-between gap-3 hover:bg-gray-50/50 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold text-xs">
                                        {appt.patient?.name?.charAt(0) || 'P'}
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-gray-900">{appt.patient?.name}</p>
                                        <p className="text-xs text-gray-500">{appt.patient?.email}</p>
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
