import React from 'react';
import { Container } from '../../../components/common/Container';

import game1 from 'https://webstepdev.com/demo/syncoWebsiteImages/one-to-one/game1.png';
import game2 from 'https://webstepdev.com/demo/syncoWebsiteImages/one-to-one/game3.png';
import game3 from 'https://webstepdev.com/demo/syncoWebsiteImages/one-to-one/game2.png';
import game4 from 'https://webstepdev.com/demo/syncoWebsiteImages/one-to-one/game4.png';
import bgTexture from 'https://webstepdev.com/demo/syncoWebsiteImages/texture.png';

const SWOOSH = 'https://webstepdev.com/demo/syncoWebsiteImages/roadtorio/Swoosh.png';

const CARDS = [
  {
    n: 1,
    title: 'Ball mastery',
    desc: 'More touches. Better control. More confidence on the ball.',
    img: game1,
    bg: '#E7FAF2',
  },
  {
    n: 2,
    title: '1v1 movement',
    desc: 'Learn the moves, then learn when and how to use them.',
    img: game2,
    bg: '#E6F4FB',
  },
  {
    n: 3,
    title: 'Technique',
    desc: 'Slow it down. Spot the little details. Get them right.',
    img: game3,
    bg: '#FFF4C2',
  },
  {
    n: 4,
    title: 'Game application',
    desc: 'Take what they’ve learned into real football situations.',
    img: game4,
    bg: '#FFF1E3',
  },
];

export function PlentyOfSamba() {
  return (
    <section
      className="relative overflow-hidden bg-white py-12 sm:py-16 lg:py-24"
      style={{
        backgroundImage: `url(${bgTexture})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <Container className="relative z-10">
        {/* ===== Heading ===== */}
        <div className="md:text-center text-left max-w-[760px] mx-auto">
         <h2 className="leading-[1.1]">
  <span className="block font-['Recline',sans-serif] font-bold text-[#042C89] text-[34px] sm:text-[44px] lg:text-[56.96px]">
    Built around
  </span>
  <span className="relative inline-block whitespace-nowrap font-['Gasoek_One',sans-serif] text-[#0DD180] text-[42px] sm:text-[54px] lg:text-[71.2px] mt-1 pb-2 md:pb-3">
    their game.
    <svg
      className="absolute left-0 bottom-0 w-full h-[8px] md:h-3.5 lg:h-4 pointer-events-none select-none"
      viewBox="0 0 300 16"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 11 C 70 3, 190 2, 298 7"
        stroke="#FFD60A"
        strokeWidth="4"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  </span>
</h2>
          <p className="mt-7 font-['Poppins',sans-serif] font-medium text-[#042C89] text-[14px] sm:text-[16px] lg:text-[17px] leading-relaxed max-w-[480px] mx-auto">
            We start with where your child is now, then build each session around what they need next.
          </p>
        </div>

        {/* ===== Cards ===== */}
        <div className="mt-14 lg:mt-20 grid grid-cols-1 md:grid-cols-2 gap-x-4 lg:gap-x-8 gap-y-14 lg:gap-y-8 justify-items-center max-w-[1196px] mx-auto">
          {CARDS.map((c) => (
            <div
              key={c.n}
              className="group relative w-full lg:w-[588px] h-[210px] sm:h-[230px] lg:h-[260px] rounded-[24px] shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300"
              style={{ backgroundColor: c.bg }}
            >
              {/* Text */}
              <div className="relative z-10 h-full flex flex-col justify-center pl-6 sm:pl-8 lg:pl-9 pr-4 max-w-[58%]">
                <span className="w-8 h-8 rounded-full bg-white text-[#042C89] font-['Poppins',sans-serif] font-bold text-[12px] flex items-center justify-center shadow-sm mb-5 absolute top-5 left-6 sm:left-8 lg:top-6 lg:left-9">
                  {c.n}
                </span>
                <h3 className="mt-8 font-['Poppins',sans-serif] font-bold text-[#042C89] text-[20px] sm:text-[23px] lg:text-[26px] leading-tight">
                  {c.title}
                </h3>
                <p className="mt-2 font-['Poppins',sans-serif] text-[#34353B] font-medium text-[12.5px] sm:text-[14px] lg:text-[15.5px] leading-relaxed">
                  {c.desc}
                </p>
              </div>

              {/* Players image — card se bahar nikalta hai (upar + neeche) */}
              <img
                src={c.img}
                alt={c.title}
                className="absolute right-3 sm:right-5 lg:right-8 -bottom-[14%] h-[118%] w-auto max-w-[52%] object-contain object-bottom pointer-events-none select-none z-20 origin-bottom transition-transform duration-500 ease-out group-hover:scale-105 group-hover:-translate-y-1.5 group-hover:-translate-x-1"
              />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default PlentyOfSamba;