import React, { useState, useRef } from 'react';
import { Star } from 'lucide-react';
import { Container } from '../../../components/common/Container';
import textureBg from 'https://webstepdev.com/demo/syncoWebsiteImages/venues/allroads.png';
import { useVenue } from '../../Venues/VenueContext';

import avatar1 from 'https://webstepdev.com/demo/syncoWebsiteImages/venues/testimonial-avatar-parent-1.png';
import avatar2 from 'https://webstepdev.com/demo/syncoWebsiteImages/venues/testimonial-avatar-parent-2.png';
import avatar3 from 'https://webstepdev.com/demo/syncoWebsiteImages/venues/testimonial-avatar-parent-3.png';
import vector from 'https://webstepdev.com/demo/syncoWebsiteImages/yellow-vector.png';
import blue from 'https://webstepdev.com/demo/syncoWebsiteImages/bluevector.png';
import trophyTeamPhoto from 'https://webstepdev.com/demo/syncoWebsiteImages/venues/philosophy-ball-mastery-blob.png';
import googleBg from 'https://webstepdev.com/demo/syncoWebsiteImages/birthday-party/what_happend_banner.png';

const GOOGLE_REVIEWS_URL = 'https://www.google.com/maps/place/?q=place_id:ChIJafINar4PdkgRiqEM52XuP-I'; // TODO: put real Google reviews link

const STYLE_BLUE = {
  cardClass: 'bg-[#00A6E3]',
  textClass: 'text-white',
  authorClass: 'text-white',
  subClass: 'text-white/70',
  starClass: 'fill-[#FFDE14] text-[#FFDE14]',
};

const STYLE_YELLOW = {
  cardClass: 'bg-[#FFDE14]',
  textClass: 'text-[#042C89]',
  authorClass: 'text-[#042C89]',
  subClass: 'text-[#042C89]/60',
  starClass: 'fill-[#042C89] text-[#042C89]',
};

const STYLE_WHITE = {
  cardClass: 'bg-white border border-[#E5EAF3]',
  textClass: 'text-[#042C89]',
  authorClass: 'text-[#042C89]',
  subClass: 'text-[#797A88]',
  starClass: 'fill-[#FFDE14] text-[#FFDE14]',
};

const REVIEWS = [
  {
    name: 'Aleksandra Sroka',
    avatar: avatar3,
    initial: 'A',
    text: 'Fantastic organisation of a birthday party football workshop for my 9 year old son! Kids absolutely loved it!',
    ...STYLE_BLUE,
  },
  {
    name: 'Mohamed Hassan',
    avatar: null,
    initial: 'M',
    avatarBg: 'bg-[#5B6BDB]',
    text: 'We had a fun birthday because of Samba Soccer School! Thank you! And a big shout to Toby!!',
    ...STYLE_YELLOW,
  },
  {
    name: 'Ali McCulloch',
    avatar: avatar2,
    initial: 'A',
    text: 'John was super engaging and brilliant at making sure everyone had fun. My son and his friends had a ball! Thank you!',
    ...STYLE_WHITE,
  },
];

// Mobile: Ali pehle (blue), phir baaki
const MOBILE_REVIEWS = [
  { ...REVIEWS[2], ...STYLE_BLUE },
  { ...REVIEWS[0], ...STYLE_YELLOW },
  { ...REVIEWS[1], ...STYLE_WHITE },
];

function GoogleG({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

function ReviewCard({ r, mobile = false }) {
  return (
    <div
      className={`${r.cardClass} rounded-[20px] p-6 ${
        mobile ? 'min-h-[170px]' : 'min-h-[200px]'
      } flex flex-col text-left`}
    >
      {/* Stars */}
      <div className="flex gap-1">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className={`w-3.5 h-3.5 ${r.starClass}`} />
        ))}
      </div>

      {/* Quote */}
      <p
        className={`font-['Poppins',sans-serif] font-bold ${r.textClass} text-[14px] lg:text-[15px] leading-[1.55] mt-5`}
      >
        “{r.text}”
      </p>

      {/* Author */}
      <div className="flex items-center gap-3 mt-auto pt-6">
        {r.avatar ? (
          <img
            src={r.avatar}
            alt={r.name}
            className="w-[30px] h-[30px] rounded-full object-cover shrink-0"
          />
        ) : (
          <span
            className={`w-[30px] h-[30px] rounded-full shrink-0 flex items-center justify-center text-white text-[14px] font-['Poppins',sans-serif] font-semibold ${r.avatarBg}`}
          >
            {r.initial}
          </span>
        )}
        <div className="leading-tight">
          <p className={`font-['Poppins',sans-serif] font-bold text-[11px] ${r.authorClass}`}>
            {r.name}
          </p>
          <p className={`font-['Poppins',sans-serif] font-medium text-[10px] ${r.subClass}`}>
            Google review
          </p>
        </div>
      </div>
    </div>
  );
}

export function VenueParentsAllRoadsSection() {
  const { venueName } = useVenue();
  const [active, setActive] = useState(0);
  const scrollRef = useRef(null);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== active && idx >= 0 && idx < MOBILE_REVIEWS.length) setActive(idx);
  };

  const goTo = (i) => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
    setActive(i);
  };

  return (
    <div className="">
      {/* 1. Parties they'll remember */}
      <section
        aria-label={`Samba ${venueName} birthday party reviews`}
        className="relative w-full overflow-hidden bg-white py-10 sm:py-14 lg:py-16"
        style={{
          backgroundImage: `url(${googleBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <Container className="relative z-10">
          {/* ===== Heading ===== */}
          <div className="text-left md:text-center">
            <h2 className="leading-[1.1]">
              <span className="block font-['Recline',sans-serif] font-bold text-[#042C89] text-[28px] sm:text-[34px] lg:text-[36px]">
                Parties they’ll
              </span>
              <span className="relative inline-block whitespace-nowrap font-['Gasoek_One',sans-serif] text-[#0DD180] text-[40px] sm:text-[48px] lg:text-[54px]  pb-2 md:pb-3">
                remember.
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

            {/* Google pill */}
            <div className="mt-5 md:mt-6 block">
              <a
                href="https://www.google.com/maps/place/?q=place_id:ChIJafINar4PdkgRiqEM52XuP-I"
                target="_blank"
                className="inline-flex items-center gap-3 bg-[#EEF3FB] rounded-full px-5 py-2.5"
              >
                <GoogleG className="w-5 h-5" />
                <span className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-[#FFDE14] text-[#FFDE14]" />
                  ))}
                </span>
                <span className="font-['Poppins',sans-serif] font-bold text-[#042C89] text-[11px]">
                  4.8 on Google
                </span>
              </a>
            </div>
          </div>

          {/* ===== Cards: Desktop grid ===== */}
          <div className="hidden md:grid mt-10 grid-cols-3 gap-5 max-w-[830px] mx-auto">
            {REVIEWS.map((r) => (
              <ReviewCard key={r.name} r={r} />
            ))}
          </div>

          {/* ===== Cards: Mobile swipe carousel ===== */}
          <div className="md:hidden mt-6">
            <div
              ref={scrollRef}
              onScroll={onScroll}
              className="flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {MOBILE_REVIEWS.map((r) => (
                <div key={r.name} className="w-full shrink-0 snap-center">
                  <ReviewCard r={r} mobile />
                </div>
              ))}
            </div>

            {/* Dots */}
            <div className="mt-4 flex items-center justify-center gap-2">
              {MOBILE_REVIEWS.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Go to review ${i + 1}`}
                  onClick={() => goTo(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === active ? 'w-5 bg-[#0DD180]' : 'w-1.5 bg-[#C9D3E3]'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* ===== CTA ===== */}
          <div className="mt-6 md:mt-8 text-center">
            <a
              href={GOOGLE_REVIEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="block md:inline-block w-full md:w-auto rounded-full border-2 border-[#042C89] bg-white px-8 py-3.5 md:py-3 font-['Poppins',sans-serif] font-bold text-[#042C89] text-[12px] hover:bg-[#042C89] hover:text-white transition-colors"
            >
              See more reviews on Google
            </a>
          </div>
        </Container>
      </section>
    </div>
  );
}