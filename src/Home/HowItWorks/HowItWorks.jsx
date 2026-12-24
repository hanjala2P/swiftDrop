import React from 'react';
import { FiBox, FiTruck, FiHome, FiBriefcase } from 'react-icons/fi';

const STEPS = [
    {
        id: 1,
        title: 'Booking Pick & Drop',
        description:
            'Schedule a pickup in seconds and let our rider collect your parcel right from your doorstep.',
        Icon: FiBox,
    },
    {
        id: 2,
        title: 'Cash On Delivery',
        description:
            'Collect payments securely upon delivery with transparent settlement and zero hidden hassle.',
        Icon: FiTruck,
    },
    {
        id: 3,
        title: 'Delivery Hub',
        description:
            'Parcels move through verified regional hubs with real-time status updates until dispatch.',
        Icon: FiHome,
    },
    {
        id: 4,
        title: 'Booking SME & Corporate',
        description:
            'Built for recurring merchant orders, bulk dispatches, and dependable SLA-backed delivery.',
        Icon: FiBriefcase,
    },
];

const HowItWorks = () => {
    return (
        <section className="mt-16 pb-16  rounded-3xl my-8 max-w-auto mx-auto">
            {/* Section Title */}
            <div className="mb-10">
                <h2 className="text-3xl sm:text-4xl font-extrabold text-tertiary2 font-heading">
                    How it Works
                </h2>
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {STEPS.map(({ id, title, description, Icon }) => (
                    <div
                        key={id}
                        className="group bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between transition-all duration-300 hover:shadow-md hover:-translate-y-1"
                    >
                        {/* Icon Box + Step Number */}
                        <div className="flex items-center justify-between mb-6">
                            <div className="w-14 h-14 rounded-xl bg-primary flex items-center justify-center">
                                <Icon className="text-3xl text-[#0B0B0B]" aria-hidden="true" />
                            </div>
                            <span className="text-xs font-bold text-gray-400">
                                0{id}
                            </span>
                        </div>

                        {/* Text Content */}
                        <div>
                            <h3 className="text-xl font-bold text-tertiary mb-3 font-heading">
                                {title}
                            </h3>
                            <p className="text-gray-500 text-sm font-body leading-relaxed">
                                {description}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default HowItWorks;
