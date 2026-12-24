import React from 'react';
import 'react-responsive-carousel/lib/styles/carousel.min.css';
import { Carousel } from 'react-responsive-carousel';
import FirstBanner from '../../Components/Banners/FirstBanner';
import SecBanner from '../../Components/Banners/SecBanner copy';
import ThiBanner from '../../Components/Banners/ThiBanner';

const Hero = () => {
    return (
        <section className="max-w-auto mx-auto  pt-4 pb-6">
            <div className="rounded-3xl overflow-hidden bg-white shadow-sm border border-gray-100 [&_.carousel_.slide]:bg-white [&_.carousel_.control-dots]:bottom-3">
                <Carousel
                    autoPlay
                    infiniteLoop
                    stopOnHover
                    interval={4500}
                    transitionTime={650}
                    showThumbs={false}
                    showStatus={false}
                    showArrows={false}
                    swipeable
                    emulateTouch
                >
                    <FirstBanner />
                    <SecBanner />
                    <ThiBanner />
                </Carousel>
            </div>
        </section>
    );
};

export default Hero;
