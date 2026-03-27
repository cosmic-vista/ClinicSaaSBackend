import { useState, useEffect } from 'react';
import { adminService } from '../api/admin';

const statusStyles = {
    pending: 'bg-amber-50 text-amber-600 border-amber-100',
    confirmed: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    cancelled: 'bg-rose-50 text-rose-600 border-rose-100',
    completed: 'bg-blue-50 text-blue-600 border-blue-100',
};

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [recentAppointments, setRecentAppointments] = useState([]);
    const [pendingDoctors, setPendingDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchAdminData();
    }, []);

    const fetchAdminData = async () => {
        setLoading(true);
        setError('');
        try {
            const data = await adminService.getStats();
            setStats(data.stats);
            setRecentAppointments(data.recentAppointments);
            setPendingDoctors(data.pendingDoctorList);
        } catch (err) {
            setError('Failed to fetch admin statistics.');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id) => {
        try {
            await adminService.approveDoctor(id);
            setPendingDoctors(prev => prev.filter(d => d._id !== id));
            fetchAdminData();
        } catch (err) {
            alert('Approve failed');
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center p-20 gap-3">
            <div className="w-8 h-8 border-2 border-gray-200 border-t-blue-600 rounded-full animate-spin" />
            <p className="text-sm text-gray-400 font-medium">Loading system data…</p>
        </div>
    );

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-gray-900">System Dashboard</h1>
                    <p className="text-sm text-gray-500 mt-1">Monitor platform activity and manage medical staff approvals.</p>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-gray-400 bg-gray-50 px-3 py-2 rounded-lg border border-gray-100">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 pulse" />
                    SYSTEM LIVE
                </div>
            </header>

            {error && (
                <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-600 text-sm font-medium flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    {error}
                </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {[
                    { label: 'Users', val: stats?.totalUsers, color: 'text-blue-600' },
                    { label: 'Doctors', val: stats?.totalDoctors, color: 'text-indigo-600' },
                    { label: 'Approved', val: stats?.approvedDoctors, color: 'text-emerald-600' },
                    { label: 'Pending', val: stats?.pendingDoctors, color: 'text-amber-600' },
                    { label: 'Bookings', val: stats?.totalAppointments, color: 'text-rose-600' },
                    { label: 'Reports', val: stats?.totalReports, color: 'text-slate-600' },
                ].map(s => (
                    <div key={s.label} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm transition hover:shadow-md">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{s.label}</p>
                        <p className={`text-2xl font-black mt-1 ${s.color}`}>{s.val || 0}</p>
                    </div>
                ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden min-h-[400px]">
                        <div className="p-6 border-b border-gray-50 bg-gray-50/30">
                            <h2 className="text-sm font-black text-gray-900 flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full bg-amber-500" />
                                Doctor Approvals
                            </h2>
                        </div>
                        <div className="p-2">
                            {pendingDoctors.length === 0 ? (
                                <div className="p-10 text-center space-y-2">
                                    <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto">
                                        <svg className="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                                    </div>
                                    <p className="text-xs font-bold text-gray-400">All clear!</p>
                                    <p className="text-[10px] text-gray-300">No pending doctor requests.</p>
                                </div>
                            ) : (
                                <div className="space-y-1">
                                    {pendingDoctors.map(doc => (
                                        <div key={doc._id} className="p-4 rounded-2xl hover:bg-gray-50 transition border border-transparent">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <p className="text-sm font-bold text-gray-900 truncate">Dr. {doc.user?.name}</p>
                                                    <p className="text-[10px] font-medium text-gray-500 mt-0.5">{doc.specialization}</p>
                                                    <p className="text-[10px] text-gray-400 mt-0.5 flex items-center gap-1">
                                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                                        {doc.user?.email}
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => handleApprove(doc._id)}
                                                    className="flex-shrink-0 px-3 py-1.5 bg-blue-600 text-white text-[10px] font-bold rounded-lg hover:bg-blue-700 shadow-sm shadow-blue-600/20"
                                                >
                                                    Approve
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2">
                    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-gray-50 bg-gray-50/30 flex items-center justify-between">
                            <h2 className="text-sm font-black text-gray-900">Recent Appointments</h2>
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Last 10 Bookings</span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-gray-50/50">
                                        {['Patient', 'Doctor', 'Date/Time', 'Status'].map(h => (
                                            <th key={h} className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {recentAppointments.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-20 text-center text-sm text-gray-400 font-medium">
                                                No appointments booked yet.
                                            </td>
                                        </tr>
                                    ) : (
                                        recentAppointments.map(appt => (
                                            <tr key={appt._id} className="hover:bg-gray-50/50 transition">
                                                <td className="px-6 py-4">
                                                    <p className="text-sm font-bold text-gray-900">{appt.patient?.name}</p>
                                                    <p className="text-[10px] text-gray-400 mt-0.5">{appt.patient?.email}</p>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <p className="text-sm font-bold text-gray-700">Dr. {appt.doctor?.user?.name}</p>
                                                    <p className="text-[10px] text-gray-400 mt-0.5">{appt.doctor?.specialization}</p>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <p className="text-xs font-bold text-gray-800">{new Date(appt.date).toLocaleDateString()}</p>
                                                    <p className="text-[10px] font-medium text-gray-500 mt-0.5">{appt.timeSlot}</p>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${statusStyles[appt.status] || 'bg-gray-50 text-gray-500 border-gray-100'}`}>
                                                        {appt.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
