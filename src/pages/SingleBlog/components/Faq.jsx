import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { Container } from '../../../components/common/Container';
import faqBg from 'https://webstepdev.com/demo/syncoWebsiteImages/blog/faqBg.png';

function FaqItem({ item, isOpen, onToggle }) {
  return (
    <div className="rounded-[20px] bg-white px-6 py-5">
      <button onClick={onToggle} className="flex w-full items-center justify-between gap-4 text-left">
        <span className="poppins text-[17px] font-bold text-[#042C89]">{item.question}</span>
        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors ${
            isOpen ? 'bg-[#042C89] text-white' : 'bg-[#F1F4FB] text-[#042C89]'
          }`}
        >
          {isOpen ? <Minus className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
        </span>
      </button>

      <div className={`grid transition-all duration-300 ease-in-out ${isOpen ? 'mt-2 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
        <div className="overflow-hidden">
          {typeof item.answer === 'string' ? (
            <div
              className="poppins pr-8 text-[15px] leading-[1.6] text-[#34353B] [&>a]:text-[#0DD180] [&>a]:underline"
              dangerouslySetInnerHTML={{ __html: item.answer }}
            />
          ) : (
            <div className="poppins pr-8 text-[12px] leading-[1.6] text-[#34353B]">{item.answer}</div>
          )}
        </div>
      </div>
    </div>
  );
}

export function Faq({ faqs, blogTitle, faqTitle, highlight }) {
  const [openIndex, setOpenIndex] = useState(0);
  const items = Array.isArray(faqs) ? faqs : [];
  if (items.length === 0) return null;

  const rawTitle = (faqTitle || '').trim();
  const questionsAboutMatch = rawTitle.match(/^Questions about\s+(.+)$/i);
  const headingText = questionsAboutMatch
    ? 'Questions about'
    : rawTitle
      ? ''
      : 'Questions about';
  const hl = questionsAboutMatch
    ? questionsAboutMatch[1]
    : rawTitle || highlight || blogTitle || '';

  return (
  <section
  id="faqs"
  className="relative isolate w-full overflow-hidden bg-[#042C89] py-12 md:py-16"
>
  {/* Texture background layer (opacity yahan se control hoti hai) */}
  <div
    aria-hidden="true"
    className="absolute inset-0 -z-10 bg-cover bg-center bg-no-repeat opacity-30 pointer-events-none"
    style={{ backgroundImage: `url(${faqBg})` }}
  />
      <Container>
        <div className="mb-8 text-center">
          <p className="poppins text-[13px] font-bold uppercase tracking-wide text-[#FFDE14]">FAQs</p>
          {headingText && (
            <h2 className="recline mt-3 text-[26px] leading-[1.2] text-white md:text-[40px]">{headingText}</h2>
          )}
          {hl && (
            <div className={`relative inline-block ${headingText ? '' : 'mt-3'}`}>
              <span className="gasoek block text-[30px] leading-[1.2] text-[#0DD180] md:text-[48px]">{hl}</span>
              <svg className="absolute -bottom-1 left-0 w-full" height="8" viewBox="0 0 200 8" preserveAspectRatio="none">
                <path d="M2 5 Q 50 1, 100 4 T 198 3" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          )}
        </div>

        <div className="mx-auto flex max-w-[880px] flex-col gap-3">
          {items.map((item, idx) => (
            <FaqItem
              key={idx}
              item={item}
              isOpen={openIndex === idx}
              onToggle={() => setOpenIndex((p) => (p === idx ? -1 : idx))}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}

export default Faq;