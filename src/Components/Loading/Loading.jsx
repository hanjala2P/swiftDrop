import React, { useId } from 'react';
import { FaSwift } from 'react-icons/fa';

const Loading = ({ variant = 'full', label = 'Loading, please wait...' }) => {
    const uid = useId().replace(/:/g, '');
    const birdGradId = `swift-bird-grad-${uid}`;
    const parcelGradId = `swift-parcel-grad-${uid}`;

    const isCompact = variant === 'compact';

    return (
        <div
            role="status"
            aria-live="polite"
            className={`flex flex-col items-center justify-center w-full px-4 bg-transparent overflow-hidden motion-reduce:animate-none ${
                isCompact ? 'min-h-[220px] py-4' : 'min-h-[80vh]'
            }`}
        >
            <style>
                {`
                    .swift-stage {
                        --travel-x: ${isCompact ? '96px' : '180px'};
                    }

                    @media (min-width: 640px) {
                        .swift-stage {
                            --travel-x: ${isCompact ? '132px' : '220px'};
                        }
                    }

                    /* Smooth glide across the track without an instant 50% scaleX snap */
                    @keyframes swift-glide {
                        0% {
                            transform: translate3d(calc(var(--travel-x) * -1), 6px, 0);
                        }
                        42% {
                            transform: translate3d(var(--travel-x), -8px, 0);
                        }
                        50% {
                            transform: translate3d(var(--travel-x), -6px, 0);
                        }
                        92% {
                            transform: translate3d(calc(var(--travel-x) * -1), 6px, 0);
                        }
                        100% {
                            transform: translate3d(calc(var(--travel-x) * -1), 6px, 0);
                        }
                    }

                    /* Smooth banking turn at each end of the glide */
                    @keyframes swift-turn {
                        0%, 38% {
                            transform: rotateY(0deg);
                        }
                        46%, 54% {
                            transform: rotateY(180deg);
                        }
                        88%, 100% {
                            transform: rotateY(360deg);
                        }
                    }

                    @keyframes swift-bob {
                        0%, 100% {
                            transform: translateY(0px) rotate(-2deg);
                        }
                        50% {
                            transform: translateY(-7px) rotate(3deg);
                        }
                    }

                    @keyframes swift-wings {
                        0%, 100% {
                            transform: scaleY(1);
                        }
                        50% {
                            transform: scaleY(0.32);
                        }
                    }

                    @keyframes swift-streak {
                        0% {
                            transform: translateX(0);
                            opacity: 0;
                        }
                        30% {
                            opacity: 0.7;
                        }
                        100% {
                            transform: translateX(-48px);
                            opacity: 0;
                        }
                    }

                    @keyframes swift-glow {
                        0%, 100% {
                            opacity: 0.16;
                            transform: scale(0.92);
                        }
                        50% {
                            opacity: 0.34;
                            transform: scale(1.08);
                        }
                    }

                    .swift-glide {
                        animation: swift-glide 4.8s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
                        will-change: transform;
                    }

                    .swift-turn {
                        transform-style: preserve-3d;
                        animation: swift-turn 4.8s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
                        will-change: transform;
                    }

                    .swift-bob {
                        animation: swift-bob 1.2s ease-in-out infinite;
                    }

                    .swift-wings {
                        transform-origin: 68px 34px;
                        animation: swift-wings 0.35s ease-in-out infinite;
                    }

                    .swift-streak {
                        animation: swift-streak 0.85s linear infinite;
                    }

                    .swift-glow {
                        animation: swift-glow 2.5s ease-in-out infinite;
                    }

                    @media (prefers-reduced-motion: reduce) {
                        .swift-glide,
                        .swift-turn,
                        .swift-bob,
                        .swift-wings,
                        .swift-streak,
                        .swift-glow {
                            animation: none !important;
                        }
                    }
                `}
            </style>

            <div
                className={`swift-stage relative w-full flex flex-col items-center justify-center ${
                    isCompact ? 'max-w-md h-44' : 'max-w-xl h-72'
                }`}
            >
                {/* Soft ambient glow */}
                <div
                    className={`swift-glow absolute bg-primary/15 rounded-full blur-3xl pointer-events-none ${
                        isCompact ? 'w-36 h-36' : 'w-56 h-56'
                    }`}
                />

                <div
                    className={`relative w-full flex items-center justify-center ${
                        isCompact ? 'h-28' : 'h-44'
                    }`}
                >
                    <div className="swift-glide absolute flex items-center justify-center">
                        <div className="swift-turn flex items-center justify-center">
                            <div className="swift-bob relative flex items-center justify-center">
                                {/* Speed streaks */}
                                <div className="absolute -left-14 flex flex-col gap-2 pointer-events-none">
                                    <div className="swift-streak h-0.5 w-12 bg-gradient-to-l from-primary to-transparent rounded-full" />
                                    <div
                                        className="swift-streak h-0.5 w-7 bg-gradient-to-l from-primary to-transparent rounded-full"
                                        style={{ animationDelay: '0.2s' }}
                                    />
                                </div>

                                {/* Bird & Parcel SVG with unique gradient IDs */}
                                <svg
                                    viewBox="0 0 120 90"
                                    className={`overflow-visible ${
                                        isCompact
                                            ? 'w-24 h-24 sm:w-28 sm:h-28'
                                            : 'w-40 h-40 sm:w-48 sm:h-48'
                                    }`}
                                    style={{
                                        filter: 'drop-shadow(0 14px 18px rgba(11, 30, 27, 0.2))',
                                    }}
                                    aria-hidden="true"
                                >
                                    <defs>
                                        <linearGradient id={birdGradId} x1="0" y1="0" x2="1" y2="1">
                                            <stop offset="0%" stopColor="#0B1E1B" />
                                            <stop offset="100%" stopColor="#1e4e54" />
                                        </linearGradient>
                                        <linearGradient id={parcelGradId} x1="0" y1="0" x2="1" y2="1">
                                            <stop offset="0%" stopColor="#D4ED31" />
                                            <stop offset="100%" stopColor="#b8d11e" />
                                        </linearGradient>
                                    </defs>

                                    {/* Tail */}
                                    <path
                                        d="M45 42 L15 32 L28 46 Z"
                                        fill={`url(#${birdGradId})`}
                                        opacity="0.9"
                                    />

                                    {/* Body */}
                                    <path
                                        d="M35 40 C35 30 75 25 88 42 C95 52 80 62 55 58 Z"
                                        fill={`url(#${birdGradId})`}
                                    />

                                    {/* Wing */}
                                    <g className="swift-wings">
                                        <path
                                            d="M55 42 C50 15 75 5 88 18 C90 25 75 38 55 42 Z"
                                            fill="currentColor"
                                            className="text-primary"
                                        />
                                        <path
                                            d="M55 42 C50 18 70 10 82 20 C84 25 70 35 55 42 Z"
                                            fill="#ffffff"
                                            opacity="0.35"
                                        />
                                    </g>

                                    {/* Head & beak */}
                                    <circle cx="85" cy="38" r="8" fill={`url(#${birdGradId})`} />
                                    <path d="M92 36 L102 39 L92 42 Z" fill="#f59e0b" />

                                    {/* Parcel */}
                                    <g transform="translate(52, 52)">
                                        <line
                                            x1="12"
                                            y1="0"
                                            x2="12"
                                            y2="10"
                                            stroke="#0B1E1B"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                        />
                                        <rect
                                            x="4"
                                            y="10"
                                            width="16"
                                            height="14"
                                            rx="2.5"
                                            fill={`url(#${parcelGradId})`}
                                        />
                                        <rect
                                            x="10"
                                            y="10"
                                            width="4"
                                            height="14"
                                            fill="#0B1E1B"
                                            opacity="0.18"
                                        />
                                    </g>
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Progress track */}
                <div
                    className={`absolute bottom-1 flex items-center justify-between px-2 ${
                        isCompact ? 'w-44 sm:w-56' : 'w-56 sm:w-72'
                    }`}
                >
                    <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
                    <span className="flex-1 mx-3 h-[2px] bg-slate-200 relative overflow-hidden rounded-full">
                        <span className="absolute inset-y-0 left-0 w-1/2 bg-primary rounded-full animate-pulse" />
                    </span>
                    <span className="w-2 h-2 rounded-full bg-slate-300" />
                </div>
            </div>

            {/* Brand mark */}
            <div className="mt-3 flex items-center gap-2">
                <FaSwift
                    className={`text-primary ${
                        isCompact ? 'text-2xl sm:text-3xl' : 'text-4xl sm:text-5xl'
                    }`}
                />
                <h3
                    className={`font-extrabold tracking-tight text-[#0B1E1B] ${
                        isCompact ? 'text-lg sm:text-xl' : 'text-2xl sm:text-3xl'
                    }`}
                >
                    Swift <span className="text-primary">Drop</span>
                </h3>
            </div>

            {label && (
                <p
                    className={`text-slate-500 mt-1.5 font-medium tracking-wide ${
                        isCompact ? 'text-xs' : 'text-sm sm:text-base'
                    }`}
                >
                    {label}
                </p>
            )}
        </div>
    );
};

export default Loading;
