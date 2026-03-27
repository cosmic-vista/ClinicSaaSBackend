import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { appointmentService } from '../../api/appointments';

export default function BookAppointment() {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [serverError, setServerError] = useState('');
    const [booked, setBooked] = useState(false);
    const [bookedSlots, setBookedSlots] = useState([]);
    const [fetchingSlots, setFetchingSlots] = useState(false);
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm();

    useEffect(() => {
        (async () => {
            try {
                const data = await appointmentService.getDoctors();
                setDoctors(Array.isArray(data) ? data : []);
            } catch {
                setServerError('Failed to load doctors.');
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const selectedDoctorId = watch('doctorId');
    const selectedDate = watch('date');
    const selectedTimeSlot = watch('timeSlot');
    const selectedDoctor = doctors.find(d => d._id === selectedDoctorId);

    const getDayName = (dateStr) => {
        if (!dateStr) return null;
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        return days[new Date(dateStr).getUTCDay()];
    };

    const dayName = getDayName(selectedDate);
    const availabilityForDay = selectedDoctor?.availability?.find(
        a => a.day?.toLowerCase() === dayName?.toLowerCase()
    );
    const availableSlots = availabilityForDay?.slots || [];

    const daysUntil = useMemo(() => {
        if (!selectedDate) return null;
        const diff = Math.ceil((new Date(selectedDate) - new Date()) / (1000 * 60 * 60 * 24));
        return diff;
    }, [selectedDate]);

    useEffect(() => { setValue('timeSlot', ''); }, [selectedDoctorId, selectedDate, setValue]);

    useEffect(() => {
        if (selectedDoctorId && selectedDate) {
            (async () => {
                setFetchingSlots(true);
                try {
                    const slots = await appointmentService.getBookedSlots(selectedDoctorId, selectedDate);
                    setBookedSlots(slots);
                } catch {
                    setBookedSlots([]);
                } finally {
                    setFetchingSlots(false);
                }
            })();
        } else {
            setBookedSlots([]);
        }
    }, [selectedDoctorId, selectedDate]);

    const generateTimeSlots = () => {
        const slots = [];
        for (let h = 9; h <= 17; h++) {
            for (let m = 0; m < 60; m += 15) {
                if (h === 17 && m > 0) continue;
                const ampm = h >= 12 ? 'PM' : 'AM';
                const hour12 = h % 12 || 12;
                const minStr = m.toString().padStart(2, '0');
                const hour24 = h.toString().padStart(2, '0');
                
                slots.push({
                    value: `${hour24}:${minStr}`,
                    label: `${hour12}:${minStr} ${ampm}`
                });
            }
        }
        return slots;
    };
    const allSlots = generateTimeSlots();

    const onSubmit = async (data) => {
        setServerError('');
        try {
            await appointmentService.bookAppointment(data);
            setBooked(true);
            setTimeout(() => navigate('/patient/appointments'), 1500);
        } catch (err) {
            setServerError(err.response?.data?.message || 'Failed to book appointment.');
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center p-20 gap-3">
            <div className="w-8 h-8 border-2 border-gray-200 border-t-blue-600 rounded-full animate-spin" />
            <p className="text-sm text-gray-400">Loading doctors…</p>
        </div>
    );

    if (booked) return (
        <div className="flex flex-col items-center justify-center p-20 gap-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
                <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900">Appointment Booked!</h2>
            <p className="text-gray-500 text-sm">Redirecting to your appointments…</p>
        </div>
    );

    return (
        <div className="max-w-3xl mx-auto">
            <header className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Book Appointment</h1>
                <p className="text-gray-500 text-sm mt-1">Select a specialist, choose a date, and pick your time slot.</p>
            </header>

            {serverError && (
                <div className="mb-6 flex items-start gap-3 p-4 bg-red-50 border border-red-100 rounded-xl text-red-700 text-sm">
                    <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p>{serverError}</p>
                </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-blue-600 text-[10px] font-black text-white">1</span>
                        <h2 className="text-sm font-bold text-gray-900">Choose Your Doctor</h2>
                    </div>

                    {doctors.length === 0 ? (
                        <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl text-sm text-amber-700">
                            No approved doctors available. Please try again later.
                        </div>
                    ) : (
                        <div className="grid gap-3 sm:grid-cols-2">
                            {doctors.map(doc => {
                                const isSelected = selectedDoctorId === doc._id;
                                return (
                                    <button
                                        key={doc._id}
                                        type="button"
                                        onClick={() => setValue('doctorId', doc._id, { shouldValidate: true })}
                                        className={`text-left p-4 rounded-xl border-2 transition-all duration-200 ${isSelected
                                            ? 'border-blue-500 bg-blue-50/50 shadow-md shadow-blue-500/10'
                                            : 'border-gray-100 bg-white hover:border-gray-200 hover:shadow-sm'
                                            }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${isSelected ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-600'}`}>
                                                {doc.user?.name?.charAt(0) || 'D'}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-bold text-gray-900 truncate">Dr. {doc.user?.name}</p>
                                                <p className="text-xs text-gray-500 mt-0.5">{doc.specialization}</p>
                                                <div className="flex items-center gap-3 mt-2">
                                                    <span className="text-xs font-bold text-blue-600">${doc.consultationFee}</span>
                                                    <span className="text-xs text-gray-400">{doc.experience} yrs</span>
                                                </div>
                                                {doc.availability?.length > 0 && (
                                                    <p className="text-[10px] text-gray-400 mt-1.5 truncate">
                                                        {doc.availability.map(a => a.day).join(' · ')}
                                                    </p>
                                                )}
                                            </div>
                                            {isSelected && (
                                                <svg className="w-5 h-5 text-blue-600 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                                                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                                                </svg>
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                    <input type="hidden" {...register('doctorId', { required: 'Please select a doctor' })} />
                    {errors.doctorId && <p className="error-msg mt-2">{errors.doctorId.message}</p>}
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-blue-600 text-[10px] font-black text-white">2</span>
                        <h2 className="text-sm font-bold text-gray-900">Select Date</h2>
                    </div>

                    <input
                        type="date"
                        className={`input-field ${errors.date ? 'border-red-500' : ''}`}
                        min={new Date().toISOString().split('T')[0]}
                        {...register('date', { required: 'Date is required' })}
                    />
                    {errors.date && <p className="error-msg">{errors.date.message}</p>}

                    {selectedDate && (
                        <div className="mt-3 flex items-center gap-2 flex-wrap">
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                {dayName}
                            </span>
                            {daysUntil !== null && daysUntil >= 0 && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-600">
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    {daysUntil === 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : `In ${daysUntil} days`}
                                </span>
                            )}
                        </div>
                    )}

                    {selectedDoctor && selectedDate && !availabilityForDay && (
                        <p className="text-amber-600 text-xs mt-2 flex items-center gap-1 bg-amber-50 p-2.5 rounded-lg border border-amber-100">
                            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            Dr. {selectedDoctor.user?.name} is not available on {dayName}. Available days: {selectedDoctor.availability?.map(a => a.day).join(', ')}
                        </p>
                    )}
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-blue-600 text-[10px] font-black text-white">3</span>
                        <h2 className="text-sm font-bold text-gray-900">Pick Time Slot</h2>
                    </div>

                    {(!selectedDoctor || !selectedDate) ? (
                        <p className="text-xs text-gray-400 p-4 bg-gray-50 rounded-xl text-center">
                            Select a doctor and date first to see available time slots.
                        </p>
                    ) : !availabilityForDay ? (
                        <p className="text-xs text-amber-600 bg-amber-50 p-4 rounded-xl text-center border border-amber-100">
                            Dr. {selectedDoctor.user?.name} is not available on {dayName}. Please pick another date.
                        </p>
                     ) : fetchingSlots ? (
                        <div className="flex justify-center p-4">
                            <div className="w-6 h-6 border-2 border-gray-200 border-t-blue-600 rounded-full animate-spin" />
                        </div>
                    ) : (
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                            {allSlots.map(slot => {
                                const isSelected = selectedTimeSlot === slot.value;
                                const isBooked = bookedSlots.includes(slot.value);
                                
                                return (
                                    <button
                                        key={slot.value}
                                        type="button"
                                        disabled={isBooked}
                                        onClick={() => setValue('timeSlot', slot.value, { shouldValidate: true })}
                                        className={`py-3 px-3 rounded-xl text-sm font-semibold border-2 transition-all duration-200 
                                            ${isBooked 
                                                ? 'bg-red-50 border-red-200 text-red-500 cursor-not-allowed opacity-70' 
                                                : isSelected
                                                    ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/20'
                                                    : 'bg-white border-gray-100 text-gray-700 hover:border-blue-300 hover:bg-blue-50'
                                            }`}
                                    >
                                        {slot.label}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                    <input type="hidden" {...register('timeSlot', { required: 'Please select a time slot' })} />
                    {errors.timeSlot && <p className="error-msg mt-2">{errors.timeSlot.message}</p>}
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <label className="label">Reason for visit <span className="text-gray-400 font-normal">(Optional)</span></label>
                    <textarea
                        rows="3"
                        placeholder="Briefly describe your symptoms or reason for the visit…"
                        className="input-field py-3 resize-none"
                        {...register('reason')}
                    />
                </div>

                {selectedDoctor && selectedDate && selectedTimeSlot && (
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 rounded-2xl border border-blue-100">
                        <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">Booking Summary</p>
                        <div className="grid grid-cols-3 gap-4 text-sm">
                            <div>
                                <p className="text-gray-500 text-xs">Doctor</p>
                                <p className="font-bold text-gray-900">Dr. {selectedDoctor.user?.name}</p>
                            </div>
                            <div>
                                <p className="text-gray-500 text-xs">Date</p>
                                <p className="font-bold text-gray-900">{new Date(selectedDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}</p>
                            </div>
                            <div>
                                <p className="text-gray-500 text-xs">Time</p>
                                <p className="font-bold text-gray-900">
                                    {allSlots.find(s => s.value === selectedTimeSlot)?.label || selectedTimeSlot}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={() => navigate('/patient/appointments')}
                        className="flex-1 py-3.5 px-4 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting || doctors.length === 0}
                        className="flex-1 btn-primary py-3.5 h-12 disabled:opacity-60"
                    >
                        {isSubmitting ? <div className="spinner" /> : 'Confirm Booking'}
                    </button>
                </div>
            </form>
        </div>
    );
}
