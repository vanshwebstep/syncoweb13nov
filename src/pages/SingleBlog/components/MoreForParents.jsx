// MoreForParents.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Container } from '../../../components/common/Container';
import blogpic1 from 'https://webstepdev.com/demo/syncoWebsiteImages/blog/img-blog-1.png';

const API_BASE = 'https://api.grabbite.com/api/open/blogs';

const TAG_STYLES = {
  'Skills & drills': 'bg-[#DDF7E8] text-[#042C89]',
  Parents: 'bg-[#DCEEFB] text-[#042C89]',
  Coaching: 'bg-[#FFF3B0] text-[#042C89]',
  'Holiday camps': 'bg-[#FFE7CC] text-[#C2410C]',
  News: 'bg-[#FFE0E3] text-[#D6293E]',
  Franchise: 'bg-[#E6E0FF] text-[#042C89]',
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

/**
 * Props:
 * - category:  string  (default 'Parents')  -> kis category ke blogs dikhane hain
 * - currentId: string|number                -> current blog ko list se hatane ke liye
 * - limit:     number  (default 3)
 * - eyebrow / heading / highlight / allHref / allLabel -> texts dynamic
 */
export function MoreForParents({
  category = 'Parents',
  currentId,
  limit = 3,
  eyebrow = 'KEEP READING',
  heading = 'More for',
  highlight,
  allHref = '/blog',
  allLabel = 'All articles',
}) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // highlight na do to category se hi bana lega ("Parents" -> "parents.")
  const hl = highlight ?? `${String(category).toLowerCase()}.`;

  useEffect(() => {
    let isMounted = true;
    (async () => {
      setLoading(true);
      try {
        const query = category ? `?category=${encodeURIComponent(category)}` : '';
        const res = await fetch(`${API_BASE}${query}`, { redirect: 'follow' });
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const result = await res.json();
        const list =
          result?.data?.blogs || result?.data || result?.blogs || (Array.isArray(result) ? result : []);
        if (isMounted) setPosts(Array.isArray(list) ? list : []);
      } catch (err) {
        console.error('Error fetching related blogs:', err);
        if (isMounted) setPosts([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [category]);

  const shown = useMemo(() => {
    const getTime = (p) => new Date(p.publishDate || p.date || p.createdAt || 0).getTime();
    return [...posts]
      .filter((p) => String(p.id) !== String(currentId))
      .sort((a, b) => getTime(b) - getTime(a))
      .slice(0, limit);
  }, [posts, currentId, limit]);

  // Kuch nahi mila to section hide
  if (!loading && shown.length === 0) return null;

  return (
    <section id="more-for-parents" className="w-full bg-white py-12 md:py-16">
      <Container>
        {/* ===== Header ===== */}
        <div className="mb-8 flex flex-col gap-5 md:mb-10 md:flex-row md:items-end md:justify-between">
          <div>
            {eyebrow && (
              <p className="poppins text-[12px] font-bold uppercase tracking-wide text-[#14A3E8]">{eyebrow}</p>
            )}
            {heading && (
              <h2 className="recline mt-3 text-[30px] leading-[1.15] text-[#042C89] md:text-[44px]">{heading}</h2>
            )}
            {hl && (
              <div className="relative inline-block">
                <span className="gasoek block text-[34px] leading-[1.2] text-[#0DD180] md:text-[52px]">{hl}</span>
                <svg
                  className="absolute -bottom-1 left-0 w-full"
                  height="8"
                  viewBox="0 0 200 8"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 5 Q 50 1, 100 4 T 198 3"
                    stroke="#0DD180"
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            )}
          </div>

          {allHref && allLabel && (
            <Link
              to={allHref}
              className="poppins inline-flex w-fit items-center justify-center rounded-full bg-[#DDF0FB] px-8 py-3 text-[14px] font-bold text-[#042C89] transition-colors hover:bg-[#042C89] hover:text-white"
            >
              {allLabel}
            </Link>
          )}
        </div>

        {/* ===== Cards ===== */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-10 w-10 animate-spin text-[#042C89]" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {shown.map((post) => {
              const banner = post.coverImage || post.banner || blogpic1;
              const excerpt = post.shortDescription || post.excerpt || '';
              const tag =
                Array.isArray(post.tags) && post.tags.length > 0 ? post.tags[0] : post.category || 'General';
              const date = formatDate(post.publishDate || post.date);
              const readTime = post.readTime || post.readingTime || '4 min read';
              const link = `/blog/singleblog?id=${post.id}&slug=${post.slug || ''}`;

              return (
                <article
                  key={post.id}
                  className="poppins flex flex-col rounded-[20px] border border-[#EAEFF7] bg-white p-3.5 shadow-[0px_8px_24px_0px_rgba(20,37,63,0.04)]"
                >
                  <Link to={link} className="block overflow-hidden rounded-[14px] bg-gray-100">
                    <img
                      src={banner}
                      alt={post.title}
                      className="aspect-[3/2] w-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col px-1.5 pt-4">
                    <Link to={link} className="text-[19px] font-bold leading-[1.3] text-[#042C89] hover:underline">
                      {post.title}
                    </Link>

                    <p className="mt-2 mb-6 line-clamp-2 text-[14px] font-normal leading-[1.5] text-[#475569]">
                      {excerpt}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#EAEFF7] pt-4">
                      <div className="flex min-w-0 flex-wrap items-center gap-4">
                        <span
                          className={`rounded-full px-3 py-1 text-[11.5px] font-bold ${
                            TAG_STYLES[tag] || 'bg-[#DDF7E8] text-[#042C89]'
                          }`}
                        >
                          {tag}
                        </span>
                        <span className="text-[12.5px] font-bold text-[#64748B]">
                          {[date, readTime].filter(Boolean).join(' · ')}
                        </span>
                      </div>

                      <Link
                        to={link}
                        aria-label={`Read ${post.title}`}
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#DCEEFB] p-1 transition-colors hover:bg-[#042C89]"
                      >
                        <img
                          src="https://webstepdev.com/demo/syncoWebsiteImages/arrowr.svg"
                          alt=""
                          aria-hidden="true"
                          className="h-3.5 w-3.5 object-contain"
                        />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
}

export default MoreForParents;