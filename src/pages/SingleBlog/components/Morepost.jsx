import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Container } from '../../../components/common/Container';
import { BASE_URL } from '../../../services/venueService';

const SWOOSH = 'https://webstepdev.com/demo/syncoWebsiteImages/Swoosh.svg';

const TAG_STYLES = {
  'Skills & drills': 'bg-[#DDF7E8] text-[#0A8F55]',
  Parents: 'bg-[#DCEEFB] text-[#042C89]',
  Coaching: 'bg-[#FFF3B0] text-[#042C89]',
  'Holiday camps': 'bg-[#FFE7CC] text-[#C2410C]',
  News: 'bg-[#FFE0E3] text-[#D6293E]',
  Franchise: 'bg-[#E6E0FF] text-[#042C89]',
};
const FALLBACK = [
  'bg-[#DDF7E8] text-[#0A8F55]',
  'bg-[#DCEEFB] text-[#042C89]',
  'bg-[#FFF3B0] text-[#042C89]',
  'bg-[#FFE7CC] text-[#C2410C]',
  'bg-[#FFE0E3] text-[#D6293E]',
  'bg-[#E6E0FF] text-[#042C89]',
];
const getTagStyle = (t = '') =>
  TAG_STYLES[t] || FALLBACK[[...t].reduce((s, c) => s + c.charCodeAt(0), 0) % FALLBACK.length];

const formatDate = (d) => {
  if (!d) return '';
  const x = new Date(d);
  return isNaN(x.getTime()) ? d : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

export function MorePosts({ currentSlug, category }) {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const cleanBase = BASE_URL.replace(/\/+$/, '');
        const q = category ? `?category=${encodeURIComponent(category)}` : '';
        const res = await fetch(`${cleanBase}/api/open/blogs${q}`, { redirect: 'follow' });
        if (!res.ok) return;
        const json = await res.json();
        const list = json?.data?.blogs || json?.data || json?.blogs || (Array.isArray(json) ? json : []);
        if (!isMounted || !Array.isArray(list)) return;
        const filtered = list
          .filter((p) => p.slug !== currentSlug && String(p.id) !== String(currentSlug))
          .slice(0, 3);
        setPosts(filtered);
      } catch (err) {
        console.warn('Error fetching recent blogs:', err);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [currentSlug, category]);

  if (posts.length === 0) return null;

  return (
    <section className="w-full bg-white py-12 md:py-16">
      <Container>
        {/* ===== Header ===== */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="poppins text-[13px] font-bold uppercase tracking-wide text-[#14A3E8]">Keep reading</p>
            <h2 className="recline mt-2 text-[30px] leading-[1.15] text-[#042C89] md:text-[34px]">More for</h2>
            <div className="relative inline-block pb-2">
              <span className="gasoek block text-[34px] leading-[1.2] text-[#0DD180] md:text-[42px]">
                {(category || 'you').toLowerCase()}.
              </span>
              <img
                src={SWOOSH}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 eft-0 h-auto w-full select-none"
              />
            </div>
          </div>

          <Link
            to="/blog"
            className="poppins inline-flex w-fit items-center justify-center rounded-full bg-[#DDF0FB] px-8 py-3 text-[14px] font-bold text-[#042C89] transition-colors hover:bg-[#042C89] hover:text-white"
          >
            All articles
          </Link>
        </div>

        {/* ===== Cards ===== */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:mt-10 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => {
            const banner = post.coverImage || post.mobileImage || post.banner || '';
            const excerpt = post.shortDescription || post.excerpt || '';
            const tag = Array.isArray(post.tags) && post.tags.length > 0 ? post.tags[0] : post.category || 'General';
            const readTime = post.readTime || post.readingTime || '4 min read';
            const date = formatDate(post.publishDate || post.date);
            const link = `/blog/singleblog?slug=${post.slug || post.id}`;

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
                  <p className="mt-2 mb-6 line-clamp-2 text-[14px] leading-[1.5] text-[#475569]">{excerpt}</p>

                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#EAEFF7] pt-4">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
                      <span className={`rounded-full px-3 py-1 text-[11.5px] font-bold ${getTagStyle(tag)}`}>{tag}</span>
                      <span className="text-[12.5px] font-bold text-[#64748B]">
                        {[date, readTime].filter(Boolean).join(' · ')}
                      </span>
                    </div>
                   <Link
                                           to={link}
                                           aria-label={`Read ${post.title}`}
                                           className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#DCEEFB] p-1 transition-colors hover:bg-[#DCEEF5]"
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
      </Container>
    </section>
  );
}

export default MorePosts;