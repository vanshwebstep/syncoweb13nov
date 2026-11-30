import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lightbulb } from 'lucide-react';
import { Container } from '../../../components/common/Container';

function SectionCallout({ calloutType, calloutText, tip }) {
  const type = String(calloutType || '').toLowerCase();
  const text = (calloutText || tip || '').trim();
  if (!text || type === 'none') return null;

  if (type === 'yellow') {
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
    const quote = lines[0] || text;
    const attribution = lines.slice(1).join(' ');
    return (
      <div className="mt-6 rounded-[16px] bg-[#FEF6C7] px-5 py-4 sm:px-6 sm:py-5 border-l-4 border-[#FFDE14]">
        <div className="flex items-start gap-3">
          <span className="gasoek text-[24px] leading-none text-[#EAB308] select-none shrink-0" aria-hidden="true">
            “
          </span>
          <div>
            <p className="poppins text-[13px] sm:text-[14px] font-bold leading-[1.55] text-[#042C89]">
              {quote}
            </p>
            {attribution && (
              <p className="poppins mt-1.5 text-[11px] font-semibold text-[#B48A04]">
                {attribution}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Green / Coach's Tip callout (default when calloutType === 'green' or legacy tip prop)
  return (
    <div className="mt-6 flex items-center gap-4 rounded-[14px] bg-[#E3F9EE] px-5 py-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0DD180] text-white">
        <Lightbulb className="h-4 w-4" />
      </span>
      <div>
        <p className="poppins text-[8px] font-bold uppercase tracking-wide text-[#067A4A]">Coach’s tip</p>
        <p className="poppins text-[12px] font-bold leading-[1.5] text-[#065F3B] whitespace-pre-line">{text}</p>
      </div>
    </div>
  );
}

export function Category({ blog }) {
  const sections = Array.isArray(blog?.sections) ? blog.sections : [];
  const hasContent = Boolean(blog?.content);
  const hasFaq = Array.isArray(blog?.faqs) && blog.faqs.length > 0;
  const [activeId, setActiveId] = useState('section-0');

  const items = [
    ...sections.map((s, i) => ({ id: `section-${i}`, label: `${i + 1}. ${s.heading || ''}` })),
    ...(hasFaq ? [{ id: 'faqs', label: `${sections.length + 1}. FAQs` }] : []),
  ];

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean);
    if (!els.length) return;
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActiveId(e.target.id)),
      { rootMargin: '-20% 0px -65% 0px' }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
    // eslint-disable-next-line
  }, [sections.length, hasFaq]);

  const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  if (sections.length === 0 && !hasContent) return null;

  const intro = blog?.introText || blog?.intro || blog?.shortDescription;
  const tags = Array.isArray(blog?.tags) ? blog.tags.filter(Boolean) : [];
  const authorName = blog?.authorName || blog?.author;
  const authorRole = blog?.authorRole;
  const authorBio = blog?.authorBio;
  const authorImg = blog?.authorImage || blog?.authorAvatar;

  return (
    <section id="article-content" className="w-full bg-white pt-10 pb-14 md:pt-24 lg:pb-20">
      <Container>
        <div className="mx-auto grid max-w-[1100px] gap-8 lg:grid-cols-[280px_1fr] lg:gap-14">
          {/* ===== Sidebar ===== */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-4">
              {items.length > 0 && (
                <nav className="rounded-[20px] bg-[#F4F6FC] p-4 pb-6">
                  <p className="poppins mb-3 px-3 pt-2 text-[11px] font-bold uppercase tracking-wide text-[#0B8AD9]">
                    On this page
                  </p>
                  <ul className="space-y-1">
                    {items.map((it) => {
                      const on = activeId === it.id;
                      return (
                        <li key={it.id} className="relative">
                          {on && <span className="absolute left-[-16px] top-1/2 h-4 w-[3px] -translate-y-1/2 rounded bg-[#0DD180]" />}
                          <button
                            onClick={() => goTo(it.id)}
                            className={`poppins w-full rounded-lg px-3 py-2.5 text-left text-[14px] transition-colors cursor-pointer ${
                              on ? 'bg-white font-bold text-[#042C89] shadow-sm' : 'font-normal text-[#34353B] hover:text-[#042C89]'
                            }`}
                          >
                            {it.label}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              )}

              <div className="rounded-[20px] bg-[#042C89] p-4">
                <p className="poppins text-[20px] font-semibold text-white">Want your child</p>
                <p className="gasoek mt-1 text-[24px] leading-[1.2] text-[#FFDE14]">coached like this?</p>
                <Link
                  to="/find-a-class"
                  className="poppins mt-4 block rounded-full bg-[#FFDE14] py-3 text-center text-[14px] font-bold text-[#042C89] transition-colors hover:bg-yellow-300"
                >
                  Book a FREE trial
                </Link>
              </div>
            </div>
          </aside>

          {/* ===== Content ===== */}
          <div className="min-w-0">
            {intro && (
              <p className="poppins text-[15px] font-bold leading-[1.6] text-[#042C89] md:text-[16px]">{intro}</p>
            )}

            {sections.map((sec, idx) => {
              const tip = sec.tip || sec.coachTip || sec.coachesTip;
              const caption = sec.imageCaption || sec.caption;
              return (
                <div key={idx} id={`section-${idx}`} className="scroll-mt-24 pt-8 md:pt-10">
                  {sec.heading && (
                    <div className="flex items-center gap-3">
                      <span
                        className={`poppins flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white ${
                          idx % 2 === 0 ? 'bg-[#0DD180]' : 'bg-[#042C89]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <h2 className="poppins text-[22px] font-bold leading-tight text-[#042C89]">{sec.heading}</h2>
                    </div>
                  )}

                  {sec.description && (
                    <p className="poppins mt-4 whitespace-pre-line text-[13px] leading-[1.7] text-[#34353B]">
                      {sec.description}
                    </p>
                  )}

                  {sec.image && (
                    <figure className="mt-5">
                      <img
                        src={sec.image}
                        alt={sec.heading || `Article image ${idx + 1}`}
                        className="max-h-[400px] w-full rounded-[24px] object-cover"
                      />
                      {caption && (
                        <figcaption className="poppins mt-3 text-[10px] text-[#797A88]">{caption}</figcaption>
                      )}
                    </figure>
                  )}

                  {sec.subDescription && (
                    <p className="poppins mt-5 whitespace-pre-line text-[13px] leading-[1.7] text-[#34353B]">
                      {sec.subDescription}
                    </p>
                  )}

                  <SectionCallout
                    calloutType={sec.calloutType}
                    calloutText={sec.calloutText}
                    tip={tip}
                  />
                </div>
              );
            })}

            {sections.length === 0 && blog?.content && (
              <div
                className="poppins pt-6 text-[13px] leading-[1.7] text-[#34353B] [&>h2]:mt-8 [&>h2]:mb-3 [&>h2]:text-[22px] [&>h2]:font-bold [&>h2]:text-[#042C89] [&>p]:mb-4"
                dangerouslySetInnerHTML={{ __html: blog.content }}
              />
            )}

            {tags.length > 0 && (
              <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-[#EAEFF7] pt-6">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="poppins rounded-full bg-[#F4F6FC] px-3 py-1 text-[11px] font-semibold text-[#042C89]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {authorBio && (
              <div className="mt-8 flex items-start gap-4 rounded-[20px] border border-[#EAEFF7] bg-[#F6F8FC] p-5 sm:p-6">
                {authorImg ? (
                  <img
                    src={authorImg}
                    alt={authorName || 'Author'}
                    className="h-12 w-12 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <span className="poppins flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#042C89] text-[16px] font-bold text-[#FFDE14]">
                    {(authorName || 'S')[0]}
                  </span>
                )}
                <div className="min-w-0">
                  {authorName && (
                    <p className="poppins text-[14px] font-bold text-[#042C89]">{authorName}</p>
                  )}
                  {authorRole && (
                    <p className="poppins text-[11px] font-semibold text-[#0B8AD9]">{authorRole}</p>
                  )}
                  <p className="poppins mt-1.5 text-[12px] leading-[1.6] text-[#475569]">{authorBio}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}

export default Category;