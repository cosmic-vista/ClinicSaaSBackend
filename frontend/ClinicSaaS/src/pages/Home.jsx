import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const services = [
    {
        title: 'General Health Checkup',
        desc: 'Full body checkups including blood tests, vitals, and organ function screening.',
        icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
    },
    {
        title: 'Specialist Consultation',
        desc: 'Book with cardiology, dermatology, orthopedics, and more specialists.',
        icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z',
    },
    {
        title: 'Appointment Scheduling',
        desc: 'See real-time doctor availability. Pick your doctor, date, and time slot.',
        icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
    },
    {
        title: 'Medical Reports',
        desc: 'Upload, store, and access your medical reports securely anytime.',
        icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
    },
];

const steps = [
    { num: '01', title: 'Create Account', desc: 'Register as patient, doctor, or admin.' },
    { num: '02', title: 'Book Appointment', desc: 'Find a doctor and pick a convenient time slot.' },
    { num: '03', title: 'Get Care', desc: 'Visit the doctor and manage your health records.' },
];

export default function Home() {
    const { user } = useAuth();

    const dashboardPath = user?.role === 'admin'
        ? '/admin'
        : user?.role === 'doctor'
            ? '/doctor'
            : '/patient';

    return (
        <div className="min-h-screen bg-white">
            <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/90 backdrop-blur-lg">
                <div className="mx-auto max-w-6xl px-4 flex h-16 items-center justify-between">
                    <Link to="/" className="flex items-center gap-2">
                        <span className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center">
                            <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                        </span>
                        <span className="text-lg font-extrabold text-gray-900">MedaX</span>
                    </Link>

                    <nav className="hidden md:flex items-center gap-6">
                        <a href="#services" className="text-sm font-medium text-gray-500 hover:text-gray-900">Services</a>
                        <a href="#how" className="text-sm font-medium text-gray-500 hover:text-gray-900">How it Works</a>
                    </nav>

                    <div className="flex items-center gap-3">
                        {user ? (
                            <Link to={dashboardPath} className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700">
                                Open Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link to="/login" className="hidden sm:inline-flex rounded-xl px-4 py-2.5 text-sm font-bold text-gray-600 hover:bg-gray-50">
                                    Sign in
                                </Link>
                                <Link to="/register" className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700">
                                    Get Started
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            <section className="mx-auto max-w-6xl px-4 pt-20 pb-16 text-center">
                <h1 className="text-4xl sm:text-5xl font-black text-gray-900 leading-tight">
                    Book Doctor Appointments<br />
                    <span className="text-blue-600">Easily & Quickly</span>
                </h1>
                <p className="mt-4 text-lg text-gray-500 max-w-xl mx-auto">
                    Find certified doctors, pick a time that works for you, and manage your health records — all in one place.
                </p>

                <div className="mt-8 flex gap-3 justify-center flex-wrap">
                    {user ? (
                        <Link to={dashboardPath} className="rounded-2xl bg-blue-600 px-8 py-4 text-sm font-bold text-white hover:bg-blue-700">
                            Go to Dashboard →
                        </Link>
                    ) : (
                        <>
                            <Link to="/register" className="rounded-2xl bg-blue-600 px-8 py-4 text-sm font-bold text-white hover:bg-blue-700">
                                Book Appointment →
                            </Link>
                            <Link to="/login" className="rounded-2xl bg-white px-8 py-4 text-sm font-bold text-gray-800 border border-gray-200 hover:bg-gray-50">
                                Sign in
                            </Link>
                        </>
                    )}
                </div>
            </section>

            <section className="py-16 bg-white">
                <div className="mx-auto max-w-3xl px-4 text-center">
                    <p className="text-2xl font-bold text-blue-600 uppercase tracking-widest mb-3">Our Mission</p>
                    <h2 className="text-2xl sm:text-3xl font-black text-gray-900 leading-snug">
                        No More Queues. No More Waiting.
                    </h2>
                    <p className="mt-4 text-base text-gray-500 leading-relaxed">
                        We built MedaX because we saw people wasting hours — standing in long hospital queues just to get a ticket,
                        then sitting in crowded waiting rooms hoping their turn would come. That's not how healthcare should work.
                    </p>
                    <p className="mt-3 text-base text-gray-500 leading-relaxed">
                        With MedaX, you <strong className="text-gray-800">choose the doctor you want</strong>,
                        <strong className="text-gray-800"> book at the time that suits you</strong>,
                        and <strong className="text-gray-800"> walk in right on schedule</strong> — no waiting, no hassle.
                        Your time matters, and we're here to save it.
                    </p>

                    <div className="mt-8 grid grid-cols-3 gap-4 max-w-md mx-auto">
                        <div className="bg-blue-50 rounded-xl p-4">
                            <p className="text-xl font-black text-blue-600">0</p>
                            <p className="text-[11px] font-medium text-gray-500 mt-1">Queue Time</p>
                        </div>
                        <div className="bg-blue-50 rounded-xl p-4">
                            <p className="text-xl font-black text-blue-600">Your</p>
                            <p className="text-[11px] font-medium text-gray-500 mt-1">Choice of Doctor</p>
                        </div>
                        <div className="bg-blue-50 rounded-xl p-4">
                            <p className="text-xl font-black text-blue-600">On</p>
                            <p className="text-[11px] font-medium text-gray-500 mt-1">Time, Every Time</p>
                        </div>
                    </div>
                </div>
            </section>

            <section id="services" className="bg-gray-50 py-16">
                <div className="mx-auto max-w-6xl px-4">
                    <h2 className="text-center text-3xl font-black text-gray-900 mb-10">Our Services</h2>

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {services.map(s => (
                            <div key={s.title} className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-md transition-shadow">
                                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
                                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={s.icon} />
                                    </svg>
                                </div>
                                <h3 className="text-sm font-bold text-gray-900">{s.title}</h3>
                                <p className="text-sm text-gray-500 mt-2">{s.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section id="how" className="py-16">
                <div className="mx-auto max-w-6xl px-4">
                    <h2 className="text-center text-3xl font-black text-gray-900 mb-10">How it Works</h2>

                    <div className="grid gap-6 sm:grid-cols-3">
                        {steps.map(s => (
                            <div key={s.num} className="text-center">
                                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white font-black text-sm mb-4">
                                    {s.num}
                                </span>
                                <h3 className="font-bold text-gray-900">{s.title}</h3>
                                <p className="text-sm text-gray-500 mt-1">{s.desc}</p>
                            </div>
                        ))}
                    </div>

                    {!user && (
                        <div className="text-center mt-10">
                            <Link to="/register" className="rounded-2xl bg-blue-600 px-8 py-4 text-sm font-bold text-white hover:bg-blue-700 inline-block">
                                Create Free Account →
                            </Link>
                        </div>
                    )}
                </div>
            </section>

            <footer className="border-t border-gray-100 py-6">
                <div className="mx-auto max-w-6xl px-4 flex items-center justify-between">
                    <span className="text-sm font-bold text-gray-900">MedaX</span>
                    <p className="text-xs text-gray-400">© {new Date().getFullYear()} MedaX Healthcare Platform</p>
                </div>
            </footer>
        </div>
    );
}
