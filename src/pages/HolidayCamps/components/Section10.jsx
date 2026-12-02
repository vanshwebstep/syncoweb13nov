import React from 'react';
import { Check } from 'lucide-react';
import { Container } from '../../../components/common/Container';

const BASE = 'https://webstepdev.com/demo/syncoWebsiteImages';
const swoosh = `${BASE}/roadtorio/Swoosh.png`;
const blueVector = `${BASE}/holiday-camps/bluevector.png`;
const blueLeftVector = `${BASE}/holiday-camps/blueLeftVector.svg`;
const coachWithStudents = `${BASE}/holiday-camps/coach_with_students.png`;
// Light white texture (screenshot jaisa). Agar alag image hai to yahan URL badal do.
const bgTexture = `${BASE}/bluetexturedbg.png`;

const badges = ['DBS-checked', 'First aid trained', 'FA qualified'];

export function Section10() {
  return (
    <section
      style={{
        // backgroundImage: `url(${bgTexture})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
      className="relative w-full overflow-hidden bg-white py-12 sm:py-16 lg:py-20"
    >
      {/* Mobile: blue left vector (bottom-left) */}
      <img
        src={blueLeftVector}
        alt=""
        aria-hidden="true"
        className="md:hidden absolute left-0 bottom-0 w-full h-[40%] object-cover object-left-bottom pointer-events-none select-none"
      />

      {/* Desktop: blue vector (bottom-right) */}
      <img
        src={blueVector}
        alt=""
        aria-hidden="true"
        className="hidden md:block absolute right-0 bottom-0 h-full w-auto max-w-[70%] object-contain object-right-bottom pointer-events-none select-none"
      />

      <Container className="relative z-10 w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-8 lg:gap-12 items-center">
          {/* ===== Left: Text ===== */}
          <div className="text-left">
            <p className="poppins font-semibold text-[#042C89] text-[13px] tracking-[0.04em] uppercase">
              Samba Star Coaches
            </p>

            <h2 className="mt-2 leading-[1.1]">
              <span className="block recline font-bold text-[#00A6E3] text-[44px]">
                Great with football.
              </span>
              <span className="block gasoek font-normal text-[#042C89] text-[54px] mt-1">
                Even better
              </span>
              <span className="relative inline-block gasoek font-normal text-[#042C89] text-[54px] pb-3">
                with kids.
                <svg
                  className="absolute left-0 bottom-0 w-full h-3.5 lg:h-4 pointer-events-none select-none"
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

            <p className="md:block hidden poppins font-medium text-[#042C89] text-[18px] leading-[1.6] mt-8 max-w-[520px]">
              Our Samba Star Coaches are fun, energetic and know how to make every child feel
              welcome, involved and part of the group.
            </p>
            <p className="md:block hidden poppins font-medium text-[#042C89] text-[18px] leading-[1.6] mt-4 max-w-[520px]">
              They’re qualified, experienced and DBS-checked, so whether your child arrives full
              of confidence or a little nervous, they’re in trusted hands.
            </p>
<p className="block md:hidden poppins font-medium text-[#042C89] text-[15px] leading-[1.6] mt-8 max-w-[520px]">
              Our Samba Star Coaches are fun, energetic and know how to make every child feel welcome, involved and part of the group. They’re qualified, experienced and DBS-checked, so your child is in trusted hands.
            </p>
            {/* Badges */}
            <div className="flex flex-wrap items-center md:gap-3 gap-1 mt-7">
              {badges.map((b) => (
                <span
                  key={b}
                  className="inline-flex items-center gap-1 bg-[#E3F7FF] text-[#042C89] poppins font-bold text-[12px] md:px-3.5 px-2 py-2 rounded-full"
                >
                  <Check className="w-3 h-3  text-[#0DD180] stroke-[3]" />
                  {b}
                </span>
              ))}
            </div>
          </div>

          {/* ===== Right: Framed photo ===== */}
          <div className="flex justify-center md:justify-end">
            <div className="relative w-full max-w-[520px]">
              <img
                src={coachWithStudents}
                alt="Samba Star Coaches with kids holding trophy"
                className="w-full h-auto aspect-[1.25/1] object-cover block select-none"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export { Section10 as SambaCoachesSection };
export default Section10;