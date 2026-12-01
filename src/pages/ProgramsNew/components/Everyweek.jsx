import React from 'react';
import { Container } from '../../../components/common/Container';
import textureBg from 'https://webstepdev.com/demo/syncoWebsiteImages/texture.png';

import imgLearn from 'https://webstepdev.com/demo/syncoWebsiteImages/roadtorio/tech1.svg';
import imgMaster from 'https://webstepdev.com/demo/syncoWebsiteImages/roadtorio/tech2.svg';
import imgTest from 'https://webstepdev.com/demo/syncoWebsiteImages/roadtorio/tech3.svg';
import imgPlay from 'https://webstepdev.com/demo/syncoWebsiteImages/roadtorio/tech4.svg';
import Rocket from 'https://webstepdev.com/demo/syncoWebsiteImages/programs/Rocketicon.png';
import Cross from 'https://webstepdev.com/demo/syncoWebsiteImages/programs/Cancel.png';

import blueTop from 'https://webstepdev.com/demo/syncoWebsiteImages/blueskilltop.svg';
import yellowTop from 'https://webstepdev.com/demo/syncoWebsiteImages/yellowskilltop.svg';
import greenTop from 'https://webstepdev.com/demo/syncoWebsiteImages/greenskilltop.svg';
import yellowBottom from 'https://webstepdev.com/demo/syncoWebsiteImages/yellowskillbottom.svg';
import greenBottom from 'https://webstepdev.com/demo/syncoWebsiteImages/greenskillbottom.svg';

// topW / bottomW = swoosh width in % of card (height auto from SVG ratio)
const cards = [
    {
        title: "LEARN",
        desc: "A new skill every class, broken down step by step by their coach.",
        img: imgLearn,
        topSwoosh: blueTop,
        bottomSwoosh: yellowBottom,
        topW: 33,
        bottomW: 50
    },
    {
        title: "PRACTICE",
        desc: "Repeat it. Refine it. Keep going until it starts to click.",
        img: imgMaster,
        topSwoosh: yellowTop,
        bottomSwoosh: greenBottom,
        topW: 43,
        bottomW: 50
    },
    {
        title: "MASTER",
        desc: "Add pressure. Make decisions. Try it against another player.",
        img: imgTest,
        topSwoosh: yellowTop,
        bottomSwoosh: greenBottom,
        topW: 30,
        bottomW: 50
    },
    {
        title: "APPLY",
        desc: "Now it's game time. The coach steps back and lets them get creative.",
        img: imgPlay,
        topSwoosh: greenTop,
        bottomSwoosh: yellowBottom,
        topW: 31,
        bottomW: 50
    }
];

export function Everyweek() {
    return (
        <section
            className="py-16 md:px-0 px-2 text-slate-800 relative overflow-hidden font-sans"
            style={{
                backgroundImage: `url(${textureBg})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundBlendMode: 'multiply'
            }}
        >
            <Container className="relative z-10">
                <div className="flex md:flex-row flex-col justify-between gap-8 lg:gap-10 xl:gap-12 items-start">

                    {/* Left Column */}
                    <div className="w-full md:w-[42%] lg:w-[40%] space-y-4 lg:space-y-6 md:mt-4 lg:mt-10 xl:mt-16">
                        <h2 className="recline text-[48px] xl:text-[52px] text-[#042C89] leading-[0.95]">
                            Every week a new{' '}
                            <span className="gasoek md:block text-[48px] min-[900px]:text-[44px] lg:text-[50px] xl:text-[56px] font-normal text-[#0DD180] leading-[0.95] mt-1">
                                skill to master
                            </span>
                        </h2>

                        <ul className="text-[#042C89] poppins font-semibold text-[15px] sm:text-[16px] md:text-[14px] min-[900px]:text-[16px] lg:text-[18px] xl:text-[20px] leading-relaxed max-w-md pt-1 lg:pt-2">
                            <li className="flex items-center gap-[5px]">
                                <img src={Cross} alt="" className="max-w-[20px] shrink-0" />
                                No standing around.
                            </li>
                            <li className="flex items-center gap-[5px]">
                                <img src={Cross} alt="" className="max-w-[20px] shrink-0" />
                                No endless drills.
                            </li>
                        </ul>

                        <div className="poppins text-[#042C89] font-semibold flex items-center bg-[#0dd1802e] gap-3 lg:gap-4 p-[8px] md:p-[10px] text-[15px] sm:text-[16px] md:text-[13.5px] min-[900px]:text-[16px] lg:text-[18px] xl:text-[20px] rounded-[20px]">
                            <img src={Rocket} className="max-w-[36px] sm:max-w-[40px] lg:max-w-[45px] shrink-0" alt="" />
                            <span>More touches. <br className="sm:hidden block" /> More learning. <br /> More mastery.</span>
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="w-full md:w-[58%] lg:w-[60%]">
                        <div className="grid grid-cols-1 sm:grid-cols-2 max-w-[691px] gap-4 lg:gap-6">
                            {cards.map((card, idx) => (
                                <div
                                    key={idx}
                                    className="bg-[#042C89] rounded-[20px] overflow-hidden shadow-2xl text-white relative flex flex-col hover:-translate-y-1.5 transition-all duration-300 group"
                                >
                                    {/* Image */}
                                    <div className="relative w-full overflow-hidden shrink-0">
                                        <img
                                            src={card.img}
                                            alt={card.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    </div>

                                    {/* Top swoosh */}
                                    <img
                                        src={card.topSwoosh}
                                        alt=""
                                        aria-hidden="true"
                                        className="absolute -top-px -right-px h-auto pointer-events-none z-10 block"
                                        style={{ width: `${card.topW}%` }}
                                    />

                                    {/* Content */}
                                    <div className="px-4 pt-1 pb-6 lg:px-5 xl:px-6 xl:pb-8 relative z-10 flex-1 flex flex-col justify-start">
                                        <h3 className="gasoek text-[20px] md:text-[19px] min-[900px]:text-[21px] lg:text-[23px] xl:text-[26px] text-white tracking-wider mb-1.5 md:mb-2 mt-2 lg:mt-3">
                                            {card.title}
                                        </h3>
                                        <p className="w-[55%] sm:w-[70%] md:w-[65%] text-[14.5px] md:text-[11.5px] min-[900px]:text-[12.5px] lg:text-[13px] xl:text-[14px] poppins font-medium text-white leading-relaxed">
                                            {card.desc}
                                        </p>
                                    </div>

                                    {/* Bottom swoosh */}
                                    <img
                                        src={card.bottomSwoosh}
                                        alt=""
                                        aria-hidden="true"
                                        className="absolute -bottom-px -right-px h-auto pointer-events-none z-0 block"
                                        style={{ width: `${card.bottomW}%` }}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </Container>
        </section>
    );
}
export default Everyweek;