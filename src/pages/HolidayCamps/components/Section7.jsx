import React from 'react';
import { Container } from '../../../components/common/Container';
import fourDayBanner from 'https://webstepdev.com/demo/syncoWebsiteImages/holiday-camps/four_day_banner.png';
import imgLearn from 'https://webstepdev.com/demo/syncoWebsiteImages/tech1.png';
import imgMaster from 'https://webstepdev.com/demo/syncoWebsiteImages/tech2.png';
import imgTest from 'https://webstepdev.com/demo/syncoWebsiteImages/tech3.png';
import imgPlay from 'https://webstepdev.com/demo/syncoWebsiteImages/tech4.png';
import texture from 'https://webstepdev.com/demo/syncoWebsiteImages/legalpage/hero.svg';
const BASE = 'https://webstepdev.com/demo/syncoWebsiteImages';

// Corner swoosh SVGs
const BLUE_TOP = `${BASE}/blueskilltop.svg`;
const YELLOW_TOP = `${BASE}/yellowskilltop.svg`;
const GREEN_TOP = `${BASE}/greenskilltop.svg`;
const YELLOW_BOTTOM = `${BASE}/yellowskillbottom.svg`;
const GREEN_BOTTOM = `${BASE}/greenskillbottom.svg`;

export function Section7() {
  // topW / bottomW = swoosh width in % of card (height auto from SVG ratio)
  const cards = [
    {
      title: "LEARN",
      desc: <>Two new skills each <br /> day, broken down step <br /> by step by their coach.</>,
      img: imgLearn,
      topSwoosh: BLUE_TOP,
      bottomSwoosh: YELLOW_BOTTOM,
      topW: 33,
      bottomW: 50
    },
    {
      title: "MASTER",
      desc: <>Time to repeat it, adjust it <br /> and keep going until <br /> something starts to click.</>,
      img: imgMaster,
      topSwoosh: YELLOW_TOP,
      bottomSwoosh: GREEN_BOTTOM,
      topW: 43,
      bottomW: 50
    },
    {
      title: "TEST",
      desc: <>Now add pressure. Make <br /> decisions. Try the skill <br /> against another player.</>,
      img: imgTest,
      topSwoosh: YELLOW_TOP,
      bottomSwoosh: GREEN_BOTTOM,
      topW: 30,
      bottomW: 50
    },
    {
      title: "PLAY",
      desc: <>It’s game time. The coach<br /> steps back. Time to see <br />what they do with it.</>,
      img: imgPlay,
      topSwoosh: GREEN_TOP,
      bottomSwoosh: YELLOW_BOTTOM,
      topW: 31,
      bottomW: 50
    }
  ];

  return (
    <section
      className="relative w-full overflow-hidden py-10 md:py-16"

    >      {/* Pattern Background */}
      <img
        src={texture}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover  pointer-events-none select-none "
      />


      <Container className="relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Heading & Intro */}
          <div className="lg:col-span-5 text-center lg:text-left">
            <p className="font-['Poppins',sans-serif] font-bold text-[#00A6E3] text-[10px] sm:text-[11px] lg:text-[13px] tracking-[0.04em] uppercase">
              HOW THEY LEARN
            </p>
            <h2 className="mt-3 leading-[1.1]">
              <span className="block font-['Recline',sans-serif] font-bold text-[#042C89] text-[30px] sm:text-[36px] lg:text-[44px]">
                Learn it. Master it.
              </span>
              <span className="relative inline-block font-['Gasoek_One',sans-serif] text-[#0DD180] text-[36px] sm:text-[44px] lg:text-[54px] mt-1 pb-2 md:pb-3">
                Put it into play.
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


            <p className="poppins text-[#042C89] text-[17px] sm:text-[20px] mt-10 font-semibold">
              Four new skills each coaching day. Broken <br className='hidden lg:block' /> down step by step, repeated with plenty of touches, tested under pressure, then taken  <br className='hidden lg:block' /> into games.
            </p>
          </div>

          {/* Right Column: 2x2 Cards Grid */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 sm:grid-cols-2 max-w-[691px] gap-6">
              {cards.map((card, idx) => (
                <div
                  key={idx}
                  className="bg-[#042C89] rounded-[20px] pb-6  overflow-hidden  text-white relative flex flex-col justify-between hover:-translate-y-1.5 transition-all duration-300 group"
                >
                  {/* Top Photo Frame Container with Corner Swoosh */}
                  <div className="relative w-full overflow-hidden shrink-0">
                    <img
                      src={card.img}
                      alt={card.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Top Right Corner Swoosh (SVG image) */}
                    <img
                      src={card.topSwoosh}
                      alt=""
                      aria-hidden="true"
                      className="absolute -top-px -right-px h-auto pointer-events-none select-none z-10 block"
                      style={{ width: `${card.topW}%` }}
                    />
                  </div>

                  {/* Card Content Area */}
                  <div className="px-6 pb-3 pt-3 relative z-10 flex-1 flex flex-col justify-start">
                    <h3 className="gasoek text-[24px] sm:text-[26px] text-white  mb-2 mt-3">
                      {card.title}
                    </h3>
                    <p className="text-[14px] sm:text-[14px] poppins font-medium text-white leading-[1.4] max-w-[210px]">
                      {card.desc}
                    </p>
                  </div>

                  {/* Bottom Right Corner Swoosh (SVG image) */}
                  <img
                    src={card.bottomSwoosh}
                    alt=""
                    aria-hidden="true"
                    className="absolute -bottom-px -right-px h-auto pointer-events-none select-none z-0 block"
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

export { Section7 as LearnMasterPlaySection };
export default Section7;