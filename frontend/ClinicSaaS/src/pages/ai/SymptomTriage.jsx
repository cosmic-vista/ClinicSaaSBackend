import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { aiService } from '../../api/ai';

const urgencyStyles = {
    Low: {
        bg: 'bg-blue-50',
        border: 'border-blue-100',
        text: 'text-blue-700',
        badge: 'bg-blue-600',
        icon: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
    },
    Medium: {
        bg: 'bg-amber-50',
        border: 'border-amber-100',
        text: 'text-amber-700',
        badge: 'bg-amber-600',
        icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z'
    },
    High: {
        bg: 'bg-red-50',
        border: 'border-red-100',
        text: 'text-red-700',
        badge: 'bg-red-600',
        icon: 'M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
    }
};

export default function SymptomTriage() {
    const [result, setResult] = useState(null);
    const [serverError, setServerError] = useState('');

    const {
        register,
        handleSubmit,
        formState: { isSubmitting },
        reset
    } = useForm();

    const onSubmit = async (data) => {
        setServerError('');
        setResult(null);
        try {
            const resp = await aiService.triageSymptoms(data.symptoms);
            setResult(resp.triage);
        } catch (err) {
            const status = err?.response?.status;
            const message =
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                err?.message;

            if (status === 401) {
                setServerError('You must be signed in to use AI Doc.');
            } else if (status === 429) {
                setServerError('AI rate limit exceeded. Please wait a moment and try again.');
            } else {
                setServerError(message ? `Failed to process triage: ${message}` : 'Failed to process triage. Please try again.');
            }
        }
    };

    const style = urgencyStyles[result?.urgencyLevel] || urgencyStyles.Low;

    return (
        <div className="max-w-3xl mx-auto">
            <header className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">MedaX AI Doc</h1>
                <p className="text-gray-500 text-sm">Describe how you feel, and our AI Doc will provide comprehensive health guidance.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
                {/* Form Section */}
                <div className="md:col-span-3">
                    <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                        <div>
                            <label className="label">Describe your symptoms</label>
                            <textarea
                                rows="6"
                                placeholder="Example: I have a persistent headache since morning and feeling slightly nauseous..."
                                className="input-field py-3 resize-none"
                                {...register('symptoms', { required: true })}
                            />
                        </div>

                        {serverError && <p className="text-red-500 text-xs">{serverError}</p>}

                        <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3 h-12">
                            {isSubmitting ? <div className="spinner" /> : 'Run AI Analysis'}
                        </button>
                        <p className="text-[10px] text-gray-400 text-center italic mt-4">
                            Disclaimer: This AI tool provides general guidance for informational purposes only. In case of a medical emergency, call your local emergency services immediately.
                        </p>
                    </form>
                </div>

                {/* Result Section */}
                <div className="md:col-span-2 space-y-6">
                    {!result && !isSubmitting && (
                        <div className="h-full bg-gray-50 rounded-2xl border border-dashed border-gray-200 flex flex-col items-center justify-center p-8 text-center min-h-[300px]">
                            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                <svg className="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <p className="text-sm text-gray-400">Enter your symptoms to see AI guidance here.</p>
                        </div>
                    )}

                    {isSubmitting && (
                        <div className="h-full bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center justify-center p-8 text-center min-h-[300px]">
                            <div className="spinner !border-blue-600 !w-8 !h-8 mb-4 " />
                            <p className="text-sm font-semibold text-gray-900 animate-pulse">AI is analyzing your symptoms...</p>
                        </div>
                    )}

                    {result && (
                        <div className={`rounded-2xl border-2 p-6 ${style.bg} ${style.border}`}>
                            <div className="flex items-center justify-between mb-5">
                                <span className={`px-3 py-1 rounded-full text-[10px] font-black text-white uppercase tracking-widest ${style.badge}`}>
                                    {result.urgencyLevel} Priority
                                </span>
                                <svg className={`w-6 h-6 ${style.text}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={style.icon} />
                                </svg>
                            </div>

                            {/* AI Explanation */}
                            <div className="mb-5">
                                <h3 className={`text-sm font-bold ${style.text} uppercase tracking-wide mb-2`}>AI Assessment</h3>
                                <p className="text-sm text-gray-700 leading-relaxed">{result.explanation}</p>
                            </div>

                            {/* Recommended Department */}
                            <div className="mb-5 p-3 bg-white/60 rounded-xl">
                                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Recommended Department</h4>
                                <p className="text-sm font-semibold text-gray-800">{result.suggestedDepartment}</p>
                            </div>

                            {/* Possible Conditions */}
                            <div>
                                <h4 className="text-xs font-bold text-gray-400 uppercase mb-3 tracking-wide">Possible Conditions</h4>
                                <div className="flex flex-wrap gap-2">
                                    {result.possibleConditions.map((cond, i) => (
                                        <span key={i} className="bg-white/80 px-2 py-1 rounded-md text-xs font-semibold text-gray-600 border border-gray-100 shadow-sm">
                                            {cond}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <button
                                onClick={() => { setResult(null); reset(); }}
                                className="mt-6 text-xs font-bold text-gray-400 hover:text-gray-600 transition-colors uppercase tracking-widest flex items-center gap-1"
                            >
                                ↺ Clear Results
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
