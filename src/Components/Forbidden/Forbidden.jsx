import { Link } from 'react-router';
import { FaLock, FaArrowLeft, FaHome, FaUserShield } from 'react-icons/fa';

const Forbidden = ({ role }) => {
    return (
        <div className="min-h-[75vh] flex items-center justify-center px-4 py-10">
            <style>{`
                @keyframes floatSlow {
                    0%, 100% {
                        transform: translateY(0px);
                    }
                    50% {
                        transform: translateY(-10px);
                    }
                }
                @keyframes pulseRing {
                    0% {
                        transform: scale(0.95);
                        opacity: 0.65;
                    }
                    70% {
                        transform: scale(1.22);
                        opacity: 0;
                    }
                    100% {
                        transform: scale(1.22);
                        opacity: 0;
                    }
                }
                @keyframes shakeBadge {
                    0%, 100% {
                        transform: rotate(0deg);
                    }
                    25% {
                        transform: rotate(-8deg);
                    }
                    75% {
                        transform: rotate(8deg);
                    }
                }
                @keyframes fadeUp {
                    0% {
                        opacity: 0;
                        transform: translateY(18px);
                    }
                    100% {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                .animate-float-slow {
                    animation: floatSlow 3.2s ease-in-out infinite;
                }
                .animate-pulse-ring {
                    animation: pulseRing 2.2s cubic-bezier(0.24, 0, 0.38, 1) infinite;
                }
                .animate-shake-badge {
                    animation: shakeBadge 2.6s ease-in-out infinite;
                }
                .animate-fade-up {
                    animation: fadeUp 0.55s ease-out forwards;
                }
            `}</style>

            <div className="w-full max-w-md bg-white rounded-3xl border border-gray-100 shadow-sm p-8 text-center animate-fade-up">
                {/* Animated Lock Visual */}
                <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center animate-float-slow">
                    <span className="absolute inset-0 rounded-full bg-red-100 animate-pulse-ring"></span>
                    <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-red-50 text-red-600 border border-red-200 shadow-xs">
                        <FaLock className="h-8 w-8" />
                    </div>
                    <span className="absolute -top-1 -right-1 flex h-8 w-8 items-center justify-center rounded-xl bg-[#0B1E1B] text-[#CAEB66] shadow-xs animate-shake-badge">
                        <FaUserShield className="h-4 w-4" />
                    </span>
                </div>

                {/* Status Badge */}
                <span className="inline-block px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-red-50 text-red-600 border border-red-100 mb-3">
                    403 • Access Forbidden
                </span>

                {/* Title & Description */}
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                    Access Denied
                </h1>
                <p className="text-sm text-gray-500 leading-relaxed mb-6">
                    You do not have permission to view this page or perform this action.
                    {role ? (
                        <span className="block mt-1.5 text-xs font-semibold text-gray-700">
                            Current Role: <span className="uppercase text-gray-900">{role}</span>
                        </span>
                    ) : null}
                </p>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                        type="button"
                        onClick={() => window.history.back()}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-gray-100 hover:bg-gray-200 text-gray-800 transition-all cursor-pointer"
                    >
                        <FaArrowLeft className="h-3.5 w-3.5" />
                        <span>Go Back</span>
                    </button>

                    <Link
                        to="/dashboard"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#CAEB66] hover:bg-[#bce24f] text-[#0B1E1B] transition-all"
                    >
                        <FaHome className="h-3.5 w-3.5" />
                        <span>Back to Dashboard</span>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Forbidden;