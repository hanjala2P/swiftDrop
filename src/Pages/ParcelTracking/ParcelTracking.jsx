import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, Link } from 'react-router';
import {
    Package,
    CheckCircle2,
    Clock,
    Copy,
    Check,
    ArrowLeft,
    MapPin,
} from 'lucide-react';
import useAxios from '../../Hooks/useAxios';

const ParcelTracking = () => {
    const { trackingId } = useParams();
    const axiosInstance = useAxios();
    const [copied, setCopied] = useState(false);

    const {
        data: trackings = [],
        isLoading,
        isError,
    } = useQuery({
        queryKey: ['tracking', trackingId],
        queryFn: async () => {
            const res = await axiosInstance.get(`/trackings/${trackingId}/logs`);
            return res.data;
        },
        enabled: !!trackingId,
    });

    const handleCopy = () => {
        if (!trackingId) return;
        navigator.clipboard.writeText(trackingId);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const formatDateTime = (dateValue) => {
        if (!dateValue) return { date: 'N/A', time: '' };
        const d = new Date(dateValue);
        return {
            date: d.toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
            }),
            time: d.toLocaleTimeString('en-GB', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
            }),
        };
    };

    return (
        <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
            {/* Back Link */}
            <div className="mb-6">
                <Link
                    to="/dashboard/my-parcels"
                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to My Parcels</span>
                </Link>
            </div>

            {/* Header Card */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="space-y-1.5">
                        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full">
                            <MapPin className="w-3.5 h-3.5" />
                            <span>Live Shipment Timeline</span>
                        </div>
                        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
                            Track Your Package
                        </h1>
                        <p className="text-xs sm:text-sm text-gray-500">
                            Real-time updates from booking to final delivery.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 bg-gray-50 border border-gray-200/80 rounded-2xl px-4 py-2.5 self-start sm:self-center">
                        <div>
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 block">
                                Tracking ID
                            </span>
                            <span className="font-mono text-sm font-bold text-gray-900">
                                {trackingId || 'N/A'}
                            </span>
                        </div>
                        {trackingId && (
                            <button
                                type="button"
                                onClick={handleCopy}
                                className="ml-2 p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-100 text-gray-600 transition-colors cursor-pointer"
                                title="Copy Tracking ID"
                            >
                                {copied ? (
                                    <Check className="w-4 h-4 text-emerald-600" />
                                ) : (
                                    <Copy className="w-4 h-4" />
                                )}
                            </button>
                        )}
                    </div>
                </div>

                {/* Summary Bar */}
                <div className="mt-6 pt-5 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
                    <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-gray-400" />
                        <span>
                            Total Updates:{' '}
                            <strong className="text-gray-800">{trackings.length}</strong>
                        </span>
                    </div>
                    {trackings.length > 0 && (
                        <span className="px-3 py-1 rounded-full font-semibold bg-[#0B1E1B] text-[#D4ED31]">
                            Latest: {trackings[trackings.length - 1]?.details || trackings[trackings.length - 1]?.status}
                        </span>
                    )}
                </div>
            </div>

            {/* Timeline Body */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8">
                {isLoading ? (
                    <div className="py-12 flex flex-col items-center justify-center gap-3 text-gray-500">
                        <span className="loading loading-spinner loading-md text-emerald-600"></span>
                        <p className="text-sm font-medium">Loading tracking history...</p>
                    </div>
                ) : isError ? (
                    <div className="py-12 text-center">
                        <p className="text-sm font-semibold text-rose-600">
                            Could not load tracking logs right now.
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                            Please try refreshing the page.
                        </p>
                    </div>
                ) : trackings.length === 0 ? (
                    <div className="py-12 text-center space-y-2">
                        <div className="w-12 h-12 rounded-2xl bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
                            <Clock className="w-6 h-6" />
                        </div>
                        <p className="text-sm font-semibold text-gray-700">
                            No tracking updates available yet
                        </p>
                        <p className="text-xs text-gray-400 max-w-xs mx-auto">
                            Events will appear here as your parcel moves through processing and delivery.
                        </p>
                    </div>
                ) : (
                    <div className="relative pl-6 sm:pl-8 space-y-6 before:content-[''] before:absolute before:left-[11px] sm:before:left-[15px] before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-200">
                        {trackings.map((log, index) => {
                            const isLatest = index === trackings.length - 1;
                            const { date, time } = formatDateTime(log.createdAt);
                            const label =
                                log.details ||
                                (log.status ? log.status.replace(/[-_]/g, ' ') : 'Status updated');

                            return (
                                <div
                                    key={log._id || index}
                                    className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                                >
                                    {/* Node Marker */}
                                    <span
                                        className={`absolute -left-6 sm:-left-8 top-1 w-6 h-6 rounded-full flex items-center justify-center border-2 ${
                                            isLatest
                                                ? 'bg-emerald-600 border-emerald-100 text-white shadow-sm'
                                                : 'bg-white border-emerald-500 text-emerald-600'
                                        }`}
                                    >
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                    </span>

                                    {/* Event Card */}
                                    <div
                                        className={`flex-1 rounded-2xl p-4 border transition-colors ${
                                            isLatest
                                                ? 'bg-emerald-50/60 border-emerald-200/80'
                                                : 'bg-gray-50/70 border-gray-100'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-2 flex-wrap">
                                            <p className="text-sm sm:text-base font-bold text-gray-900 capitalize">
                                                {label}
                                            </p>
                                            {isLatest && (
                                                <span className="text-[11px] font-bold uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-emerald-600 text-white">
                                                    Current Step
                                                </span>
                                            )}
                                        </div>
                                        {log.status && (
                                            <p className="text-xs text-gray-400 mt-0.5 font-mono">
                                                {log.status}
                                            </p>
                                        )}
                                    </div>

                                    {/* Timestamp */}
                                    <div className="text-left sm:text-right pl-1 sm:pl-0 shrink-0">
                                        <p className="text-xs font-semibold text-gray-700">{date}</p>
                                        <p className="text-[11px] text-gray-400">{time}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ParcelTracking;