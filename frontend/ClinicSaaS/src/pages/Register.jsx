import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function Register() {
    const { register: registerUser } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm({
        defaultValues: { role: 'patient' }
    });

    const onSubmit = async (data) => {
        setError('');
        try {
            const result = await registerUser(data);
            const role = result?.user?.role;
            const redirectTo = role === 'admin' ? '/admin' : role === 'doctor' ? '/doctor' : '/patient';
            navigate(redirectTo, { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        }
    };

    return (
        <div className="min-h-screen bg-white flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-md">
                <div className="text-center mb-10">
                    <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-100">
                        <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5 a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">MedaX</h1>
                    <p className="text-gray-500 mt-2">Create your account</p>
                </div>

                <div className="auth-card p-8">
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-lg text-red-600 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        <div>
                            <label className="label">Full Name</label>
                            <input
                                type="text"
                                placeholder="Enter your full name"
                                autoComplete="off"
                                className={`input-field ${errors.name ? 'border-red-500' : ''}`}
                                {...register('name', { required: 'Name is required' })}
                            />
                            {errors.name && <p className="error-msg">{errors.name.message}</p>}
                        </div>

                        <div>
                            <label className="label">Email Address</label>
                            <input
                                type="email"
                                placeholder="Enter your email"
                                autoComplete="off"
                                className={`input-field ${errors.email ? 'border-red-500' : ''}`}
                                {...register('email', {
                                    required: 'Email is required',
                                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Valid email is required' }
                                })}
                            />
                            {errors.email && <p className="error-msg">{errors.email.message}</p>}
                        </div>

                        <div>
                            <label className="label">Role</label>
                            <select
                                className="input-field appearance-none bg-no-repeat bg-[right_1rem_center]"
                                style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236B7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundSize: '1.5em' }}
                                {...register('role')}
                            >
                                <option value="patient">Patient</option>
                                <option value="doctor">Doctor</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>

                        <div>
                            <label className="label">Password</label>
                            <input
                                type="password"
                                placeholder="Enter your password"
                                autoComplete="new-password"
                                className={`input-field ${errors.password ? 'border-red-500' : ''}`}
                                {...register('password', {
                                    required: 'Password is required',
                                    minLength: { value: 6, message: 'Password must be at least 6 characters' }
                                })}
                            />
                            {errors.password && <p className="error-msg">{errors.password.message}</p>}
                        </div>

                        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
                            {isSubmitting ? <div className="spinner" /> : 'Create Account'}
                        </button>
                    </form>
                </div>

                <p className="text-center mt-8 text-gray-600 text-sm">
                    Already have an account?{' '}
                    <Link to="/login" className="text-blue-600 font-semibold hover:text-blue-700">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}
