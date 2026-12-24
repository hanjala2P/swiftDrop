import React from 'react';
import { Link } from 'react-router';
import { BsArrowUpRight } from 'react-icons/bs';
import heroIcon from '../../assets/others/bike-delivery.png';

const SecBanner = () => {
    return (
        <section className="bg-white rounded-2xl p-6 lg:p-12 my-6">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
                <div className="flex flex-col space-y-6 lg:w-7/12">
                    <h2 className="text-3xl text-left sm:text-4xl lg:text-5xl font-extrabold text-[#0B1E1B] leading-[1.15] font-heading">
                        <span className="text-[#0B1E1B]">Fastest</span> <br />
                        <span className="text-[#CAEB66]">Delivery</span>{' '}
                        <span className="text-[#0B1E1B]">& Easy</span> <br />
                        <span className="text-[#CAEB66]">Pickup</span>
                    </h2>

                    <p className="text-gray-500 text-left text-sm sm:text-base font-body max-w-xl">
                        Enjoy fast, reliable parcel delivery with real-time tracking and zero hassle. From personal packages to business shipments — we deliver on time, every time.
                    </p>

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
                </div>

                <div className="lg:w-5/12 flex justify-center">
                    <img
                        className="w-full max-w-md lg:max-w-lg h-auto object-contain"
                        src={heroIcon}
                        alt="Bike delivery courier"
                    />
                </div>
            </div>
        </section>
    );
};

export default SecBanner;
