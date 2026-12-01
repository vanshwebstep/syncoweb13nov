import React from 'react';
import { Link } from 'react-router-dom';
import { Container } from '../../../components/common/Container';
import { useModal } from '../../../context/ModalContext';
import playImgLeft from 'https://webstepdev.com/demo/syncoWebsiteImages/programs/picture_blue.png';
import playImgRight from 'https://webstepdev.com/demo/syncoWebsiteImages/programs/picture_blue2.png';

export function ReadyToStart() {
  const { openModal } = useModal();

  return (
    <section className="py-10 sm:py-16 bg-white relative overflow-hidden font-sans">
      <Container>
        {/* Outer Vibrant Wavy Banner Card with Crisp Vector Pattern */}
        <div className="rounded-[36px] sm:rounded-[60px] w-full max-w-[1338px] mx-auto p-4 sm:p-10 lg:p-12 xl:p-14 shadow-2xl relative overflow-hidden bg-[#FFDE14]">
          <svg
            aria-hidden="true"
            className="block absolute inset-0 w-full h-full pointer-events-none select-none z-0"
          >
            <defs>
              <pattern id="ready-to-start-wave" width="165.5" height="87.1" patternUnits="userSpaceOnUse">
                <rect width="165.5" height="87.1" fill="#FFDE14" />
                <path fill="#0DD180" d="M -165.5 -193.80 C -135.50 -193.80, -121.70 -170.50, -121.70 -147.20 C -121.70 -123.80, -94.90 -111.80, -82.75 -111.80 C -70.60 -111.80, -43.80 -123.80, -43.80 -147.20 C -43.80 -170.50, -30.00 -193.80, 0.00 -193.80 C 30.00 -193.80, 43.80 -170.50, 43.80 -147.20 C 43.80 -123.80, 70.60 -111.80, 82.75 -111.80 C 94.90 -111.80, 121.70 -123.80, 121.70 -147.20 C 121.70 -170.50, 135.50 -193.80, 165.50 -193.80 C 195.50 -193.80, 209.30 -170.50, 209.30 -147.20 C 209.30 -123.80, 236.10 -111.80, 248.25 -111.80 C 260.40 -111.80, 287.20 -123.80, 287.20 -147.20 C 287.20 -170.50, 301.00 -193.80, 331.00 -193.80 L 331 -150.25 C 301.00 -150.25, 287.20 -126.95, 287.20 -103.65 C 287.20 -80.25, 260.40 -68.25, 248.25 -68.25 C 236.10 -68.25, 209.30 -80.25, 209.30 -103.65 C 209.30 -126.95, 195.50 -150.25, 165.50 -150.25 C 135.50 -150.25, 121.70 -126.95, 121.70 -103.65 C 121.70 -80.25, 94.90 -68.25, 82.75 -68.25 C 70.60 -68.25, 43.80 -80.25, 43.80 -103.65 C 43.80 -126.95, 30.00 -150.25, 0.00 -150.25 C -30.00 -150.25, -43.80 -126.95, -43.80 -103.65 C -43.80 -80.25, -70.60 -68.25, -82.75 -68.25 C -94.90 -68.25, -121.70 -80.25, -121.70 -103.65 C -121.70 -126.95, -135.50 -150.25, -165.50 -150.25 Z" />
                <path fill="#0DD180" d="M -165.5 -106.70 C -135.50 -106.70, -121.70 -83.40, -121.70 -60.10 C -121.70 -36.70, -94.90 -24.70, -82.75 -24.70 C -70.60 -24.70, -43.80 -36.70, -43.80 -60.10 C -43.80 -83.40, -30.00 -106.70, 0.00 -106.70 C 30.00 -106.70, 43.80 -83.40, 43.80 -60.10 C 43.80 -36.70, 70.60 -24.70, 82.75 -24.70 C 94.90 -24.70, 121.70 -36.70, 121.70 -60.10 C 121.70 -83.40, 135.50 -106.70, 165.50 -106.70 C 195.50 -106.70, 209.30 -83.40, 209.30 -60.10 C 209.30 -36.70, 236.10 -24.70, 248.25 -24.70 C 260.40 -24.70, 287.20 -36.70, 287.20 -60.10 C 287.20 -83.40, 301.00 -106.70, 331.00 -106.70 L 331 -63.15 C 301.00 -63.15, 287.20 -39.85, 287.20 -16.55 C 287.20 6.85, 260.40 18.85, 248.25 18.85 C 236.10 18.85, 209.30 6.85, 209.30 -16.55 C 209.30 -39.85, 195.50 -63.15, 165.50 -63.15 C 135.50 -63.15, 121.70 -39.85, 121.70 -16.55 C 121.70 6.85, 94.90 18.85, 82.75 18.85 C 70.60 18.85, 43.80 6.85, 43.80 -16.55 C 43.80 -39.85, 30.00 -63.15, 0.00 -63.15 C -30.00 -63.15, -43.80 -39.85, -43.80 -16.55 C -43.80 6.85, -70.60 18.85, -82.75 18.85 C -94.90 18.85, -121.70 6.85, -121.70 -16.55 C -121.70 -39.85, -135.50 -63.15, -165.50 -63.15 Z" />
                <path fill="#0DD180" d="M -165.5 -19.60 C -135.50 -19.60, -121.70 3.70, -121.70 27.00 C -121.70 50.40, -94.90 62.40, -82.75 62.40 C -70.60 62.40, -43.80 50.40, -43.80 27.00 C -43.80 3.70, -30.00 -19.60, 0.00 -19.60 C 30.00 -19.60, 43.80 3.70, 43.80 27.00 C 43.80 50.40, 70.60 62.40, 82.75 62.40 C 94.90 62.40, 121.70 50.40, 121.70 27.00 C 121.70 3.70, 135.50 -19.60, 165.50 -19.60 C 195.50 -19.60, 209.30 3.70, 209.30 27.00 C 209.30 50.40, 236.10 62.40, 248.25 62.40 C 260.40 62.40, 287.20 50.40, 287.20 27.00 C 287.20 3.70, 301.00 -19.60, 331.00 -19.60 L 331 23.95 C 301.00 23.95, 287.20 47.25, 287.20 70.55 C 287.20 93.95, 260.40 105.95, 248.25 105.95 C 236.10 105.95, 209.30 93.95, 209.30 70.55 C 209.30 47.25, 195.50 23.95, 165.50 23.95 C 135.50 23.95, 121.70 47.25, 121.70 70.55 C 121.70 93.95, 94.90 105.95, 82.75 105.95 C 70.60 105.95, 43.80 93.95, 43.80 70.55 C 43.80 47.25, 30.00 23.95, 0.00 23.95 C -30.00 23.95, -43.80 47.25, -43.80 70.55 C -43.80 93.95, -70.60 105.95, -82.75 105.95 C -94.90 105.95, -121.70 93.95, -121.70 70.55 C -121.70 47.25, -135.50 23.95, -165.50 23.95 Z" />
                <path fill="#0DD180" d="M -165.5 67.50 C -135.50 67.50, -121.70 90.80, -121.70 114.10 C -121.70 137.50, -94.90 149.50, -82.75 149.50 C -70.60 149.50, -43.80 137.50, -43.80 114.10 C -43.80 90.80, -30.00 67.50, 0.00 67.50 C 30.00 67.50, 43.80 90.80, 43.80 114.10 C 43.80 137.50, 70.60 149.50, 82.75 149.50 C 94.90 149.50, 121.70 137.50, 121.70 114.10 C 121.70 90.80, 135.50 67.50, 165.50 67.50 C 195.50 67.50, 209.30 90.80, 209.30 114.10 C 209.30 137.50, 236.10 149.50, 248.25 149.50 C 260.40 149.50, 287.20 137.50, 287.20 114.10 C 287.20 90.80, 301.00 67.50, 331.00 67.50 L 331 111.05 C 301.00 111.05, 287.20 134.35, 287.20 157.65 C 287.20 181.05, 260.40 193.05, 248.25 193.05 C 236.10 193.05, 209.30 181.05, 209.30 157.65 C 209.30 134.35, 195.50 111.05, 165.50 111.05 C 135.50 111.05, 121.70 134.35, 121.70 157.65 C 121.70 181.05, 94.90 193.05, 82.75 193.05 C 70.60 193.05, 43.80 181.05, 43.80 157.65 C 43.80 134.35, 30.00 111.05, 0.00 111.05 C -30.00 111.05, -43.80 134.35, -43.80 157.65 C -43.80 181.05, -70.60 193.05, -82.75 193.05 C -94.90 193.05, -121.70 181.05, -121.70 157.65 C -121.70 134.35, -135.50 111.05, -165.50 111.05 Z" />
                <path fill="#0DD180" d="M -165.5 154.60 C -135.50 154.60, -121.70 177.90, -121.70 201.20 C -121.70 224.60, -94.90 236.60, -82.75 236.60 C -70.60 236.60, -43.80 224.60, -43.80 201.20 C -43.80 177.90, -30.00 154.60, 0.00 154.60 C 30.00 154.60, 43.80 177.90, 43.80 201.20 C 43.80 224.60, 70.60 236.60, 82.75 236.60 C 94.90 236.60, 121.70 224.60, 121.70 201.20 C 121.70 177.90, 135.50 154.60, 165.50 154.60 C 195.50 154.60, 209.30 177.90, 209.30 201.20 C 209.30 224.60, 236.10 236.60, 248.25 236.60 C 260.40 236.60, 287.20 224.60, 287.20 201.20 C 287.20 177.90, 301.00 154.60, 331.00 154.60 L 331 198.15 C 301.00 198.15, 287.20 221.45, 287.20 244.75 C 287.20 268.15, 260.40 280.15, 248.25 280.15 C 236.10 280.15, 209.30 268.15, 209.30 244.75 C 209.30 221.45, 195.50 198.15, 165.50 198.15 C 135.50 198.15, 121.70 221.45, 121.70 244.75 C 121.70 268.15, 94.90 280.15, 82.75 280.15 C 70.60 280.15, 43.80 268.15, 43.80 244.75 C 43.80 221.45, 30.00 198.15, 0.00 198.15 C -30.00 198.15, -43.80 221.45, -43.80 244.75 C -43.80 268.15, -70.60 280.15, -82.75 280.15 C -94.90 280.15, -121.70 268.15, -121.70 244.75 C -121.70 221.45, -135.50 198.15, -165.50 198.15 Z" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#ready-to-start-wave)" />
          </svg>

          {/* Inner White Box Container */}
          <div className="bg-white relative rounded-[28px] sm:rounded-[60px] p-5 sm:p-10 xl:p-12 2xl:p-14 shadow-xl z-10 mx-auto max-w-[940px] flex flex-col items-center justify-between gap-3 md:gap-6 border border-slate-100">

            {/* Mobile/Tablet Photos (below xl) - inside white box */}
            <div className="flex xl:hidden justify-center items-center w-full">
              <div className="w-[46%] max-w-[190px] -rotate-[8deg] -mr-4 drop-shadow-xl z-10">
                <img
                  src={playImgLeft}
                  alt="Kid playing football"
                  className="w-full h-auto object-contain"
                />
              </div>
              <div className="w-[46%] max-w-[190px] rotate-[8deg] mt-3 drop-shadow-xl z-0">
                <img
                  src={playImgRight}
                  alt="Coach with student"
                  className="w-full h-auto object-contain"
                />
              </div>
            </div>

            {/* Left Tilted Photo - Desktop only (xl+) */}
            <div className="hidden xl:block absolute xl:left-[-110px] 2xl:left-[-145px] xl:max-w-[200px] 2xl:max-w-[240px] z-20">
              <img
                src={playImgLeft}
                alt="Kid playing football"
                className="w-full h-auto object-contain drop-shadow-2xl"
              />
            </div>

            {/* Center Content */}
            <div className="text-center space-y-3 sm:space-y-4 max-w-[620px] mx-auto w-full">
              {/* Mobile Title */}
              <h2 className="sm:hidden recline font-extrabold text-[32px] text-[#042C89] leading-[1.12]">
                Ready to start<br />
                their <span className="gasoek text-[#0DD180] font-normal">Road</span><br />
                <span className="gasoek text-[#0DD180] font-normal">to Rio?</span>
              </h2>

              {/* Desktop & Tablet Title */}
              <h2 className="hidden sm:block recline text-3xl sm:text-4xl lg:leading-[60px] md:text-[34px] min-[900px]:text-[40px] lg:text-[48px] xl:text-[54px] 2xl:text-[61px] text-[#042C89]">
                Ready to start <br className="hidden sm:inline" />
                their{' '}
                <span className="gasoek text-[#0DD180] inline-block">
                  Road to Rio?
                </span>
              </h2>

              {/* Paragraph Copy */}
              <p className="poppins text-[#475569] font-medium text-[14px] sm:text-[16px] md:text-[14px] min-[900px]:text-[16px] lg:text-[18px] xl:text-[21px] 2xl:text-[24px] leading-relaxed mx-auto max-w-[280px] xs:max-w-[310px] sm:max-w-xl">
                It all starts with a FREE trial. Let your child experience Samba,
                meet their coaches and find the level that’s right for them.
              </p>

              {/* Dark Blue CTA Button */}
              <div className="pt-2 md:pt-2">
                <Link
                  to="/find-a-class"
                  className="bg-[#042C89] hover:bg-[#021840] poppins text-white font-bold text-[14px] sm:text-[16px] md:text-[14px] min-[900px]:text-[16px] lg:text-[17px] xl:text-[19px] 2xl:text-[20px] px-7 sm:px-8 lg:px-9 py-3 sm:py-3.5 lg:py-4 rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer inline-block"
                >
                  Book a FREE trial
                </Link>
              </div>
            </div>

            {/* Right Tilted Photo - Desktop only (xl+) */}
            <div className="hidden xl:block absolute xl:right-[-110px] 2xl:right-[-145px] xl:max-w-[200px] 2xl:max-w-[240px] z-20">
              <img
                src={playImgRight}
                alt="Coach with student"
                className="w-full h-auto object-contain drop-shadow-2xl"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default ReadyToStart;