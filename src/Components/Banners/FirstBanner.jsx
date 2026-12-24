import React from 'react';
import { Link } from 'react-router';
import { BsArrowUpRight } from 'react-icons/bs';
import tiny from '../../assets/others/tiny-deliveryman.png';
import heroIcon from '../../assets/others/big-deliveryman.png';

const BannerActions = () => (
    <div className="flex flex-wrap items-center gap-3 pt-2">
        <Link
            to="/dashboard/my-parcels"
            className="btn bg-[#CAEB66] hover:bg-[#b8da55] text-[#0B1E1B] border-none rounded-full px-6 py-3 font-heading font-semibold shadow-none"
        >
            Track Your Parcel
        </Link>

        <Link
            to="/be-a-rider"
            aria-label="Go to Be a Rider"
            className="w-10 h-10 rounded-full bg-[#0B1E1B] text-[#CAEB66] flex items-center justify-center hover:opacity-90 transition-all"
        >
            <BsArrowUpRight className="text-lg" />
        </Link>

        <Link
            to="/be-a-rider"
            className="btn bg-white hover:bg-gray-50 text-[#0B1E1B] border border-gray-300 rounded-full px-6 py-3 font-heading font-semibold shadow-none"
        >
            Be A Rider
        </Link>
    </div>
);

export const FirstBanner = () => {
    return (
        <section className="bg-white rounded-2xl p-6 lg:p-12 my-6">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
                <div className="flex flex-col space-y-6 lg:w-7/12">
                    <div className="flex items-center gap-3">
                        <img
                            className="h-10 w-auto object-contain"
                            src={tiny}
                            alt="Mini delivery rider"
                        />
                        <div className="h-[2px] w-20 bg-gray-300" />
                    </div>

                    <h1 className="text-3xl text-left sm:text-4xl lg:text-5xl font-extrabold text-tertiary leading-tight font-heading">
                        We Make Sure Your <span className="text-primary">Parcel Arrives</span> On Time{' '}
                        <span className="block sm:inline">– No Fuss.</span>
                    </h1>

                    <p className="text-left text-gray-600 text-sm sm:text-base font-body max-w-xl">
                        Enjoy fast, reliable parcel delivery with real-time tracking and zero hassle. From personal packages to business shipments — we deliver on time, every time.
                    </p>

                    <BannerActions />
                </div>

                <div className="lg:w-5/12 flex justify-center">
                    <img
                        className="w-full max-w-md h-auto object-contain"
                        src={heroIcon}
                        alt="SwiftDrop delivery courier"
                    />
                </div>
            </div>
        </section>
    );
};

export default FirstBanner;
