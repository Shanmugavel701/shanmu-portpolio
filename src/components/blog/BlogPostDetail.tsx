import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import {
  BlogPost,
  getBlogBySlug,
  getBlogBySlugAsync,
  getStoredBlogs,
  incrementBlogViews,
  fetchBlogsFromSupabase,
  isBlogDeleted,
  isPostPubliclyLive,
  formatPublishDateTime,
} from "@/lib/blogStorage";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { contact } from "@/data/site";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Eye,
  Share2,
  Check,
  ChevronRight,
  Sparkles,
  ArrowRight,
  BookOpen,
  MessageSquare,
  MapPin,
  ExternalLink,
} from "lucide-react";

interface BlogPostDetailProps {
  slug: string;
  initialPost?: BlogPost | null;
}

export function BlogPostDetail({ slug, initialPost = null }: BlogPostDetailProps) {
  const [post, setPost] = useState<BlogPost | null>(initialPost);
  const [isLoading, setIsLoading] = useState(!initialPost);
  const [relatedPosts, setRelatedPosts] = useState<BlogPost[]>([]);
  const [copied, setCopied] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let isMounted = true;
    if (initialPost && (initialPost.slug === slug || initialPost.id === slug)) {
      setPost(initialPost);
      setIsLoading(false);
    } else {
      setIsLoading(true);
    }

    if (isBlogDeleted(slug)) {
      setPost(null);
      setIsLoading(false);
      return;
    }

    const updateRelated = (currentId: string, currentSlug: string) => {
      fetchBlogsFromSupabase().then((allRemote) => {
        if (!isMounted) return;
        const other = allRemote.filter(
          (b) =>
            b.id !== currentId &&
            b.slug !== currentSlug &&
            isPostPubliclyLive(b)
        );
        setRelatedPosts(other.slice(0, 4));
      });
    };

    const handleLoad = (article: BlogPost) => {
      if (!isMounted) return;
      if (isBlogDeleted(article.id) || isBlogDeleted(article.slug)) {
        setPost(null);
        setIsLoading(false);
        return;
      }
      setPost(article);
      setIsLoading(false);
      incrementBlogViews(article.id);

      // Local cache related posts
      const localOther = getStoredBlogs().filter(
        (b) =>
          b.id !== article.id &&
          b.slug !== article.slug &&
          isPostPubliclyLive(b)
      );
      setRelatedPosts(localOther.slice(0, 4));

      // Fetch dynamic live related from Supabase
      updateRelated(article.id, article.slug);
    };

    const rawFound =
      initialPost && (initialPost.slug === slug || initialPost.id === slug)
        ? initialPost
        : getBlogBySlug(slug);
    const found = rawFound && isPostPubliclyLive(rawFound) ? rawFound : null;
    if (found) {
      handleLoad(found);
    }

    // Always fetch latest dynamic version from Supabase
    getBlogBySlugAsync(slug)
      .then((remote) => {
        if (!isMounted) return;
        if (remote) {
          handleLoad(remote);
        } else if (!found) {
          setPost(null);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (isMounted && !found) {
          setPost(null);
          setIsLoading(false);
        }
      });

    // Real-time synchronization when post is deleted
    const handleSync = (event: any) => {
      const detail = event?.detail;
      if (isBlogDeleted(slug)) {
        setPost(null);
        return;
      }
      if (detail?.action === "delete") {
        setPost((current) => {
          if (
            detail.id === slug ||
            detail.slug === slug ||
            (current && current.id === detail.id)
          ) {
            return null;
          }
          return current;
        });
      }
    };

    window.addEventListener("shanmu_blogs_updated", handleSync);
    window.addEventListener("storage", handleSync);

    return () => {
      isMounted = false;
      window.removeEventListener("shanmu_blogs_updated", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, [slug]);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        setScrollProgress((window.scrollY / totalHeight) * 100);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const shareOnTwitter = () => {
    if (!post || typeof window === "undefined") return;
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(`Check out "${post.title}" by @shanmu_og`);
    window.open(`https://twitter.com/intent/tweet?url=${url}&text=${text}`, "_blank");
  };

  const shareOnLinkedIn = () => {
    if (!post || typeof window === "undefined") return;
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, "_blank");
  };

  const shareOnWhatsApp = () => {
    if (!post || typeof window === "undefined") return;
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(`"${post.title}" - ${url}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
  };

  if (isLoading && !post) {
    return (
      <div className="min-h-screen bg-background text-foreground font-sans">
        <Navbar />
        <div className="flex flex-col items-center justify-center pt-40 pb-20 px-4 text-center">
          <Sparkles className="h-10 w-10 text-gold animate-spin mb-4" />
          <h2 className="font-display text-2xl font-semibold">Loading Article...</h2>
          <p className="mt-2 text-sm text-muted-foreground max-w-md">
            Retrieving publication from live database...
          </p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-background text-foreground font-sans">
        <Navbar />
        <div className="flex flex-col items-center justify-center pt-40 pb-20 px-4 text-center">
          <BookOpen className="h-16 w-16 text-gold/40 mb-4" />
          <h1 className="font-display text-3xl font-semibold">Article Not Found</h1>
          <p className="mt-2 text-sm text-muted-foreground max-w-md">
            The article you are looking for might have been unpublished, moved, or deleted.
          </p>
          <Link
            to="/blog"
            className="mt-6 inline-flex items-center gap-2 rounded-md bg-deep text-gold px-5 py-2.5 text-xs font-semibold tracking-wider uppercase shadow hover:bg-gold hover:text-ink transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Blog</span>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      {/* Top Reading Progress Bar */}
      <div
        className="fixed top-0 left-0 h-1 bg-gold z-50 transition-all duration-150"
        style={{ width: `${scrollProgress}%` }}
      />

      <Navbar />

      <article className="pb-24">
        {/* Post Editorial Hero Header */}
        <header className="relative border-b border-border bg-deep text-cream px-5 pt-32 pb-14 md:px-10 md:pt-40 md:pb-20">
          <div className="mx-auto max-w-[1400px]">
            {/* Breadcrumbs */}
            <div className="flex items-center gap-2 text-xs text-cream/50 mb-6 flex-wrap">
              <Link to="/" className="hover:text-gold transition-colors">
                Home
              </Link>
              <ChevronRight className="h-3 w-3" />
              <Link to="/blog" className="hover:text-gold transition-colors">
                Blog
              </Link>
              <ChevronRight className="h-3 w-3" />
              <span className="text-gold truncate max-w-xs">{post.category}</span>
            </div>

            {/* Category Tag */}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/15 border border-gold/40 px-3.5 py-1 text-xs font-semibold text-gold mb-5 uppercase tracking-wider">
              {post.category}
            </span>

            {/* Title */}
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold text-cream leading-[1.15] max-w-5xl">
              {post.title}
            </h1>

            {/* Excerpt */}
            {post.excerpt && (
              <p className="mt-5 text-base sm:text-lg md:text-xl text-cream/80 leading-relaxed font-normal max-w-4xl">
                {post.excerpt}
              </p>
            )}

            {/* Meta Stats Bar */}
            <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 max-w-5xl">
              <div className="flex items-center gap-3.5">
                <img
                  src={post.author.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"}
                  alt={post.author.name}
                  className="h-11 w-11 rounded-full object-cover border-2 border-gold/40"
                />
                <div>
                  <div className="text-sm font-semibold text-cream">{post.author.name}</div>
                  <div className="text-xs text-cream/50">{post.author.role}</div>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs text-cream/60">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-gold" />
                  <span>{formatPublishDateTime(post.publishedAt)}</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-gold" />
                  <span>{post.readTime}</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-1.5">
                  <Eye className="h-3.5 w-3.5 text-gold" />
                  <span>{(post.views || 0) + 1} views</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* 2-Column Layout Container: Left Content, Right Author & Related Blogs */}
        <div className="mx-auto max-w-[1400px] px-5 pt-12 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            
            {/* LEFT-SIDE CONTENT (8 cols) */}
            <main className="lg:col-span-8 space-y-8 min-w-0">
              {/* Featured Cover Image */}
              {post.coverImage && (
                <div className="overflow-hidden rounded-2xl border border-border shadow-lg bg-deep">
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="w-full max-h-[520px] object-cover"
                  />
                </div>
              )}

              {/* Floating Share Toolbar */}
              <div className="flex items-center justify-between border-y border-border py-3.5 text-xs text-muted-foreground flex-wrap gap-3">
                <span className="font-semibold text-foreground">Share this article:</span>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={shareOnTwitter}
                    title="Share on X / Twitter"
                    className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs text-foreground hover:border-gold hover:text-gold transition-colors cursor-pointer"
                  >
                    <span>Twitter / X</span>
                  </button>
                  <button
                    onClick={shareOnLinkedIn}
                    title="Share on LinkedIn"
                    className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs text-foreground hover:border-gold hover:text-gold transition-colors cursor-pointer"
                  >
                    <span>LinkedIn</span>
                  </button>
                  <button
                    onClick={shareOnWhatsApp}
                    title="Share on WhatsApp"
                    className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs text-foreground hover:border-gold hover:text-gold transition-colors cursor-pointer"
                  >
                    <span>WhatsApp</span>
                  </button>
                  <button
                    onClick={handleCopyLink}
                    title="Copy Article Link"
                    className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs text-foreground hover:border-gold hover:text-gold transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        <span className="text-emerald-500 font-semibold">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="h-3.5 w-3.5" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Editorial HTML Output from TipTap */}
              <div
                className="blog-content prose max-w-none text-foreground font-sans leading-relaxed"
                dangerouslySetInnerHTML={{ __html: post.content }}
              />

              {/* Article Tags */}
              {post.tags && post.tags.length > 0 && (
                <div className="pt-8 border-t border-border">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold uppercase text-muted-foreground">
                      Tags:
                    </span>
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-border bg-muted px-3.5 py-1 text-xs text-foreground/80 font-medium"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Back to Blog Navigation Footer */}
              <div className="pt-6 border-t border-border flex items-center justify-between">
                <Link
                  to="/blog"
                  className="inline-flex items-center gap-2 rounded-xl bg-deep text-gold px-5 py-2.5 text-xs font-semibold hover:bg-gold hover:text-ink transition-all shadow-sm"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back to All Articles</span>
                </Link>
                <button
                  onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                  className="text-xs font-medium text-muted-foreground hover:text-gold transition-colors cursor-pointer"
                >
                  Back to Top ↑
                </button>
              </div>
            </main>

            {/* RIGHT-SIDE SIDEBAR (4 cols): Author Box, then Related Blogs */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
              
              {/* 1. AUTHOR BOX (Top of Right Sidebar) */}
              <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="relative shrink-0">
                    <img
                      src={post.author.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"}
                      alt={post.author.name}
                      className="h-16 w-16 rounded-full object-cover border-2 border-gold/40 shadow-sm"
                    />
                    <span
                      className="absolute bottom-0 right-0 h-4 w-4 rounded-full border-2 border-card bg-emerald-500"
                      title="Available for projects"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-foreground">
                        {post.author.name}
                      </h3>
                      <span className="rounded bg-gold/15 px-2 py-0.5 text-[10px] font-semibold text-gold uppercase tracking-wider">
                        Author
                      </span>
                    </div>
                    <p className="text-xs text-gold font-medium mt-0.5">{post.author.role}</p>
                    <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-1">
                      <MapPin className="h-3 w-3 text-gold/70" />
                      <span>Coimbatore, Tamil Nadu</span>
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-xs text-muted-foreground leading-relaxed border-t border-border pt-4">
                  Website developer and digital growth specialist. Building sub-second WooCommerce stores, bespoke WordPress architectures, and high-converting B2B landing pages for brands worldwide.
                </p>

                <div className="mt-5 flex flex-col gap-2.5">
                  <Link
                    to="/contact"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-deep text-gold px-4 py-2.5 text-xs font-semibold hover:bg-gold hover:text-ink transition-all shadow-sm"
                  >
                    <span>Work Directly with Shanmu</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <a
                    href={`${contact.whatsapp}?text=Hi%20Shanmu,%20I%20read%20your%20article%20and%20would%20like%20to%20discuss%20a%20website%20project.`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-muted/60 px-4 py-2 text-xs font-semibold text-foreground hover:border-gold/50 hover:text-gold transition-colors"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Chat on WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* 2. RELATED BLOGS (Directly below Author Box) */}
              <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                <div className="flex items-center justify-between pb-3.5 border-b border-border mb-4">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-gold" />
                    <h3 className="font-display text-base font-bold text-foreground">
                      Related Articles
                    </h3>
                  </div>
                  <Link
                    to="/blog"
                    className="text-[11px] font-semibold text-primary hover:text-gold transition-colors flex items-center gap-1"
                  >
                    <span>All Articles</span>
                    <ChevronRight className="h-3 w-3" />
                  </Link>
                </div>

                {relatedPosts.length > 0 ? (
                  <div className="space-y-4">
                    {relatedPosts.map((rPost) => (
                      <Link
                        key={rPost.id}
                        to="/blog/$slug"
                        params={{ slug: rPost.slug }}
                        className="group flex gap-3.5 rounded-xl border border-transparent p-2 hover:border-border hover:bg-muted/40 transition-all"
                      >
                        {rPost.coverImage && (
                          <img
                            src={rPost.coverImage}
                            alt={rPost.title}
                            className="h-16 w-16 sm:h-20 sm:w-20 rounded-lg object-cover shrink-0 border border-border group-hover:scale-105 transition-transform duration-300"
                          />
                        )}
                        <div className="flex flex-col justify-between min-w-0">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-gold truncate">
                            {rPost.category}
                          </span>
                          <h4 className="font-display text-xs sm:text-sm font-semibold text-foreground group-hover:text-gold transition-colors line-clamp-2 leading-snug">
                            {rPost.title}
                          </h4>
                          <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-1">
                            <span className="flex items-center gap-1">
                              <Clock className="h-2.5 w-2.5 text-gold/70" />
                              {rPost.readTime}
                            </span>
                            <span>•</span>
                            <span>{formatPublishDateTime(rPost.publishedAt)}</span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="py-4 text-center">
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      More engineering case studies and performance optimization guides will appear here soon.
                    </p>
                    <Link
                      to="/blog"
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-gold hover:underline"
                    >
                      <span>Explore publications</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                )}
              </div>

              {/* 3. Quick Project Audit / Growth Callout Card */}
              <div className="rounded-2xl border border-gold/30 bg-gradient-to-br from-deep via-deep to-black p-6 text-cream shadow-md">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-gold/20 border border-gold/40 px-2.5 py-0.5 text-[10px] font-semibold text-gold uppercase tracking-wider mb-3">
                  <Sparkles className="h-3 w-3" />
                  <span>Free Audit</span>
                </div>
                <h4 className="font-display text-base sm:text-lg font-bold text-cream leading-snug">
                  Want a Sub-Second Website That Converts?
                </h4>
                <p className="mt-2 text-xs text-cream/70 leading-relaxed">
                  Get a complimentary speed, SEO, and checkout conversion audit tailored for your business.
                </p>
                <Link
                  to="/contact"
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gold text-ink px-4 py-2.5 text-xs font-bold hover:bg-gold/90 transition-all shadow-sm"
                >
                  <span>Claim Free Audit</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

            </aside>
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
}
