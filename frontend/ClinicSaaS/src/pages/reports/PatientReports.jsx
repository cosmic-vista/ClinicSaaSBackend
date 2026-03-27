import { useState, useEffect, useRef } from 'react';
import { reportService } from '../../api/reports';

// ── Status badge config ──────────────────────────────────────────────────────
const statusConfig = {
    completed: {
        label: 'AI Analysis Ready',
        dot: 'bg-emerald-500',
        text: 'text-emerald-700',
        bg: 'bg-emerald-50',
        border: 'border-emerald-100',
    },
    pending: {
        label: 'Analyzing…',
        dot: 'bg-amber-400 animate-pulse',
        text: 'text-amber-700',
        bg: 'bg-amber-50',
        border: 'border-amber-100',
    },
    failed: {
        label: 'Analysis Failed',
        dot: 'bg-red-500',
        text: 'text-red-700',
        bg: 'bg-red-50',
        border: 'border-red-100',
    },
};

// ── Single report card ────────────────────────────────────────────────────────
function ReportCard({ report, onDelete }) {
    const [expanded, setExpanded] = useState(true);
    const [deleting, setDeleting] = useState(false);
    const status = statusConfig[report.aiStatus] || statusConfig.failed;
    const ai = report.aiSummary;

    const handleDelete = async () => {
        if (!window.confirm('Delete this report? This cannot be undone.')) return;
        setDeleting(true);
        try { await onDelete(report._id); } finally { setDeleting(false); }
    };

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-300">
            {/* ── Header ── */}
            <div className="p-5 flex items-center justify-between gap-3 bg-gray-50/40 border-b border-gray-100">
                <div className="flex items-center gap-3 min-w-0">
                    {/* PDF icon */}
                    <div className="w-10 h-10 flex-shrink-0 bg-red-50 border border-red-100 rounded-xl flex items-center justify-center">
                        <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <div className="min-w-0">
                        <p className="font-semibold text-gray-900 text-sm truncate">
                            {report.fileName || 'Medical Report'}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                            {new Date(report.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                            {' · '}
                            {new Date(report.createdAt).toLocaleTimeString(undefined, { timeStyle: 'short' })}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                    {/* AI status pill */}
                    <span className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${status.bg} ${status.text} ${status.border}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                        {status.label}
                    </span>

                    {/* View PDF */}
                    <a
                        href={report.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        title="View original PDF"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                    </a>

                    {/* Delete */}
                    <button
                        onClick={handleDelete}
                        disabled={deleting}
                        className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-40"
                        title="Delete report"
                    >
                        {deleting ? (
                            <div className="w-4 h-4 border-2 border-red-300 border-t-red-600 rounded-full animate-spin" />
                        ) : (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        )}
                    </button>

                    {/* Expand/collapse */}
                    <button
                        onClick={() => setExpanded(v => !v)}
                        className="p-2 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                    >
                        <svg className={`w-4 h-4 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* ── AI Analysis Body ── */}
            {expanded && (
                <div className="p-5">
                    {/* Section header */}
                    <div className="flex items-center gap-2 mb-4">
                        <div className="flex items-center gap-1.5 bg-blue-600 text-white px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                            </svg>
                            Gemini AI Analysis
                        </div>
                        <div className="h-px flex-1 bg-gray-100" />
                    </div>

                    {/* Pending state */}
                    {report.aiStatus === 'pending' && (
                        <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-100 rounded-xl">
                            <div className="w-5 h-5 border-2 border-amber-300 border-t-amber-600 rounded-full animate-spin flex-shrink-0" />
                            <p className="text-sm text-amber-700 font-medium">AI is analyzing your report… please wait.</p>
                        </div>
                    )}

                    {/* Failed state */}
                    {report.aiStatus === 'failed' && !ai && (
                        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-100 rounded-xl">
                            <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div>
                                <p className="text-sm text-red-700 font-semibold">AI analysis could not be completed.</p>
                                <p className="text-xs text-red-500 mt-0.5">The report may not contain readable text. Please consult your doctor directly.</p>
                            </div>
                        </div>
                    )}

                    {/* Completed — show the 3 analysis cards */}
                    {ai && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {/* Key Findings */}
                            <div className="md:col-span-3 p-4 bg-blue-50/60 border border-blue-100 rounded-xl">
                                <div className="flex items-center gap-2 mb-2">
                                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                    <h4 className="text-xs font-bold text-blue-800 uppercase tracking-wider">Key Findings</h4>
                                </div>
                                <p className="text-sm text-gray-800 leading-relaxed">
                                    {ai.keyFindings || '—'}
                                </p>
                            </div>

                            {/* Abnormal Values */}
                            <div className="md:col-span-1 p-4 bg-white border border-gray-100 rounded-xl shadow-sm">
                                <div className="flex items-center gap-2 mb-2">
                                    <svg className="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                    </svg>
                                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Abnormal Values</h4>
                                </div>
                                <p className={`text-sm font-semibold leading-relaxed ${ai.abnormalValues?.toLowerCase() === 'none detected' || ai.abnormalValues?.toLowerCase() === 'none'
                                        ? 'text-emerald-600'
                                        : 'text-amber-600'
                                    }`}>
                                    {ai.abnormalValues || 'None detected'}
                                </p>
                            </div>

                            {/* Recommended Follow-up */}
                            <div className="md:col-span-2 p-4 bg-white border border-gray-100 rounded-xl shadow-sm">
                                <div className="flex items-center gap-2 mb-2">
                                    <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Recommended Follow-up</h4>
                                </div>
                                <p className="text-sm text-gray-700 leading-relaxed italic">
                                    {ai.recommendedFollowUp || '—'}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Disclaimer */}
                    <p className="text-[10px] text-gray-400 mt-4 italic">
                        ⚠️ AI analysis is for informational purposes only. Always consult a qualified healthcare provider.
                    </p>
                </div>
            )}
        </div>
    );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function PatientReports() {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const fileInputRef = useRef(null);

    const fetchReports = async () => {
        try {
            const data = await reportService.getPatientReports();
            setReports(data.success ? data.reports : []);
        } catch (err) {
            console.error('Failed to load reports', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchReports(); }, []);

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.type !== 'application/pdf') {
            setError('Please upload a PDF file.');
            return;
        }

        const formData = new FormData();
        formData.append('report', file);

        setUploading(true);
        setUploadProgress(0);
        setError('');
        setSuccessMsg('');

        try {
            await reportService.uploadReport(formData, (progress) => {
                setUploadProgress(progress);
            });
            setSuccessMsg('Report uploaded! AI analysis is shown below.');
            await fetchReports();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to upload report.');
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleDelete = async (id) => {
        await reportService.deleteReport(id);
        setReports(prev => prev.filter(r => r._id !== id));
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-20 gap-3">
                <div className="w-8 h-8 border-2 border-gray-200 border-t-blue-600 rounded-full animate-spin" />
                <p className="text-sm text-gray-400">Loading reports…</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto">
            {/* ── Page Header ── */}
            <header className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Medical Reports</h1>
                    <p className="text-gray-500 text-sm mt-0.5">
                        Upload your lab results or prescriptions — our AI instantly summarizes them.
                    </p>
                </div>

                <label className={`inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-5 rounded-xl text-sm cursor-pointer transition-colors shadow-sm shadow-blue-500/20 ${uploading ? 'opacity-60 pointer-events-none' : ''}`}>
                    <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        accept=".pdf"
                        onChange={handleFileUpload}
                        disabled={uploading}
                    />
                    {uploading ? (
                        <>
                            <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                            Uploading {uploadProgress}%
                        </>
                    ) : (
                        <>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                            </svg>
                            Upload PDF Report
                        </>
                    )}
                </label>
            </header>

            {/* ── Upload progress bar ── */}
            {uploading && (
                <div className="mb-4">
                    <div className="w-full bg-gray-100 rounded-full h-1.5">
                        <div
                            className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                        />
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                        {uploadProgress < 100 ? `Uploading file… ${uploadProgress}%` : '🤖 Running AI analysis, please wait…'}
                    </p>
                </div>
            )}

            {/* ── Error banner ── */}
            {error && (
                <div className="mb-4 flex items-start gap-3 p-4 bg-red-50 border border-red-100 rounded-xl text-red-700 text-sm">
                    <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{error}</span>
                    <button onClick={() => setError('')} className="ml-auto text-red-400 hover:text-red-600">✕</button>
                </div>
            )}

            {/* ── Success banner ── */}
            {successMsg && (
                <div className="mb-4 flex items-start gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 text-sm">
                    <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{successMsg}</span>
                    <button onClick={() => setSuccessMsg('')} className="ml-auto text-emerald-400 hover:text-emerald-600">✕</button>
                </div>
            )}

            {/* ── Reports list ── */}
            <div className="space-y-4">
                {reports.length === 0 ? (
                    <div className="bg-white border border-dashed border-gray-200 rounded-2xl p-16 text-center">
                        <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <svg className="w-7 h-7 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <h3 className="font-semibold text-gray-700 mb-1">No reports yet</h3>
                        <p className="text-sm text-gray-400">Upload a PDF lab report and Gemini AI will analyze it instantly.</p>
                    </div>
                ) : (
                    reports.map(report => (
                        <ReportCard key={report._id} report={report} onDelete={handleDelete} />
                    ))
                )}
            </div>
        </div>
    );
}
