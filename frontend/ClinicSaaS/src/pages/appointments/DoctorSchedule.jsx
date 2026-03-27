import { useState, useEffect } from 'react';
import { appointmentService } from '../../api/appointments';

const statusStyles = {
    pending: 'bg-amber-50 text-amber-600 border-amber-100',
    confirmed: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    cancelled: 'bg-red-50 text-red-600 border-red-100',
};

export default function DoctorSchedule() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(null);

    const fetchSchedule = async () => {
        try {
            const data = await appointmentService.getDoctorAppointments();
            setAppointments(data.appointments || []);
        } catch (err) {
            console.error('Failed to load schedule', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSchedule();
    }, []);

    const handleStatusUpdate = async (id, newStatus) => {
        setUpdating(id);
        try {
            await appointmentService.updateStatus(id, newStatus);
            await fetchSchedule();
        } catch {
            alert('Failed to update status');
        } finally {
            setUpdating(null);
        }
    };

    if (loading) return <div className="flex justify-center p-20"><div className="spinner !border-blue-600" /></div>;

    return (
        <div className="max-w-6xl mx-auto">
            <header className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Patient Schedule</h1>
                <p className="text-gray-500 text-sm">Review and manage your clinical consultations.</p>
            </header>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {appointments.length === 0 ? (
                    <div className="p-12 text-center text-gray-500 italic">
                        You don&apos;t have any appointments scheduled yet.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50/50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Patient</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date & Time</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Reason</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {appointments.map((appt) => (
                                    <tr key={appt._id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4 font-semibold text-gray-900 text-sm">
                                            {appt.patient?.name || 'Unknown Patient'}
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-sm font-medium text-gray-900">{new Date(appt.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}</p>
                                            <p className="text-xs text-gray-500">{appt.timeSlot}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold border uppercase tracking-wide ${statusStyles[appt.status]}`}>
                                                {appt.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-sm text-gray-500 truncate max-w-[200px]" title={appt.reason}>
                                                {appt.reason || '-'}
                                            </p>
                                        </td>
                                        <td className="px-6 py-4">
                                            {appt.status === 'pending' ? (
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleStatusUpdate(appt._id, 'confirmed')}
                                                        disabled={updating === appt._id}
                                                        className="text-xs font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-2 py-1 rounded transition-colors disabled:opacity-50"
                                                    >
                                                        Confirm
                                                    </button>
                                                    <button
                                                        onClick={() => handleStatusUpdate(appt._id, 'cancelled')}
                                                        disabled={updating === appt._id}
                                                        className="text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 px-2 py-1 rounded transition-colors disabled:opacity-50"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            ) : (
                                                <span className="text-xs text-gray-400">—</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
