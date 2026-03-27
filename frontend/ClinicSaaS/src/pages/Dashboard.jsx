import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const roleBadge = {
    patient: 'bg-emerald-500/10 text-emerald-400',
    doctor: 'bg-blue-500/10  text-blue-400',
    admin: 'bg-amber-500/10  text-amber-400',
};

export default function Dashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login', { replace: true });
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white">

            {/* Navbar */}
            <header className="border-b border-slate-800 px-6 h-14 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                    </div>
                    <span className="font-semibold text-sm">MedaX</span>
                </div>
                <button
                    id="logout-btn"
                    onClick={handleLogout}
                    className="text-slate-400 hover:text-white text-sm transition-colors"
                >
                    Sign out
                </button>
            </header>

            {/* Content */}
            <main className="max-w-2xl mx-auto px-6 py-14">
                <p className="text-slate-400 text-sm mb-1">Welcome back 👋</p>
                <h1 className="text-3xl font-bold mb-6">{user?.name}</h1>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                    <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Account details</h2>

                    {/* Email */}
                    <div className="flex items-center justify-between py-3 border-b border-slate-800">
                        <span className="text-slate-400 text-sm">Email</span>
                        <span className="text-white text-sm">{user?.email}</span>
                    </div>

                    {/* Role */}
                    <div className="flex items-center justify-between py-3 border-b border-slate-800">
                        <span className="text-slate-400 text-sm">Role</span>
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wide ${roleBadge[user?.role] || ''}`}>
                            {user?.role}
                        </span>
                    </div>

                    {/* User ID */}
                    <div className="flex items-center justify-between py-3">
                        <span className="text-slate-400 text-sm">User ID</span>
                        <span className="text-slate-500 text-xs font-mono">{user?.id}</span>
                    </div>
                </div>

                <p className="text-slate-600 text-xs text-center mt-8">
                    More features coming in Phase 2 — Appointments, Reports, AI Doc
                </p>
            </main>
        </div>
    );
}
