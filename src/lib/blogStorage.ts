import { supabase } from "@/utils/supabase/client";

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string; // HTML content from TipTap
  coverImage: string;
  category: string;
  tags: string[];
  author: {
    name: string;
    role: string;
    avatar: string;
  };
  publishedAt: string;
  readTime: string;
  status: "published" | "scheduled" | "draft";
  views: number;
  featured: boolean;
  seoTitle: string;
  seoDescription: string;
}

export interface SaveBlogResult {
  post: BlogPost;
  success: boolean;
  syncedToCloud: boolean;
  error?: string;
}

export const BLOG_CATEGORIES = [
  "Web Development",
  "WordPress & WooCommerce",
  "Speed Optimization",
  "SEO & Growth",
  "UI/UX & Branding",
  "Case Studies",
] as const;

export const DEFAULT_AUTHOR_AVATAR = "/favicon.png";

/**
 * Ensures blog authors use the brand favicon image by default
 * and automatically upgrades any legacy stock Unsplash avatar URLs.
 */
export function resolveAuthorAvatar(avatar?: string): string {
  const clean = (avatar || "").trim();
  if (!clean || clean.includes("photo-1534528741775")) {
    return DEFAULT_AUTHOR_AVATAR;
  }
  return clean;
}

const CUSTOM_CATEGORIES_KEY = "shanmu_custom_blog_categories_v1";

/**
 * Retrieves admin-created custom blog categories from localStorage.
 */
export function getStoredCustomCategories(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CUSTOM_CATEGORIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.map((c) => String(c).trim()).filter(Boolean)
      : [];
  } catch {
    return [];
  }
}

/**
 * Returns the full deduplicated list of blog categories:
 * defaults + local custom categories + any categories discovered in posts.
 */
export function getAllBlogCategories(posts?: BlogPost[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  const pushUnique = (cat: string) => {
    const clean = cat.trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
  };

  BLOG_CATEGORIES.forEach(pushUnique);
  getStoredCustomCategories().forEach(pushUnique);

  const postList = posts ?? (typeof window !== "undefined" ? getStoredBlogs() : []);
  postList.forEach((p) => {
    if (p?.category) pushUnique(p.category);
  });

  return result;
}

/**
 * Adds a new custom blog category, saves it to localStorage, and notifies listeners.
 */
export function addCustomBlogCategory(name: string): {
  added: boolean;
  category: string;
  categories: string[];
  reason?: string;
} {
  const clean = name.trim().replace(/\s+/g, " ");
  if (!clean) {
    return {
      added: false,
      category: "",
      categories: getAllBlogCategories(),
      reason: "Category name cannot be empty.",
    };
  }
  if (clean.length > 48) {
    return {
      added: false,
      category: clean,
      categories: getAllBlogCategories(),
      reason: "Category name must be 48 characters or less.",
    };
  }

  const existing = getAllBlogCategories();
  const duplicate = existing.find((c) => c.toLowerCase() === clean.toLowerCase());
  if (duplicate) {
    return {
      added: false,
      category: duplicate,
      categories: existing,
      reason: `"${duplicate}" already exists.`,
    };
  }

  const updatedCustom = [...getStoredCustomCategories(), clean];
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(CUSTOM_CATEGORIES_KEY, JSON.stringify(updatedCustom));
      window.dispatchEvent(new Event("shanmu-blog-categories-updated"));
    } catch (e) {
      console.error("Failed to save custom category:", e);
    }
  }

  return {
    added: true,
    category: clean,
    categories: getAllBlogCategories(),
  };
}

/**
 * Removes an admin-created custom category (default categories are preserved).
 */
export function removeCustomBlogCategory(name: string): string[] {
  const target = name.trim().toLowerCase();
  const nextCustom = getStoredCustomCategories().filter(
    (c) => c.toLowerCase() !== target
  );
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(CUSTOM_CATEGORIES_KEY, JSON.stringify(nextCustom));
      window.dispatchEvent(new Event("shanmu-blog-categories-updated"));
    } catch (e) {
      console.error("Failed to remove custom category:", e);
    }
  }
  return getAllBlogCategories();
}

/**
 * 100% Dynamic & Real:
 * No hardcoded demo articles. All articles are created and deleted dynamically
 * via the Admin Dashboard and synchronized with Supabase.
 */
export const INITIAL_BLOG_POSTS: BlogPost[] = [];

const STORAGE_KEY = "shanmu_blog_posts_v1";
const DELETED_IDS_KEY = "shanmu_deleted_blog_ids";
const STORAGE_INIT_KEY = "shanmu_blog_storage_initialized";

/**
 * Retrieves the set of IDs and slugs that the admin has permanently deleted.
 */
export function getDeletedBlogIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(DELETED_IDS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

/**
 * Adds an article's ID and slug to the permanent tombstone registry.
 */
export function markBlogAsDeleted(id: string, slug?: string): void {
  if (typeof window === "undefined") return;
  try {
    const set = getDeletedBlogIds();
    if (id) set.add(id);
    if (slug) set.add(slug);
    localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(Array.from(set)));
  } catch (e) {
    console.error("Error saving deleted blog ID:", e);
  }
}

/**
 * Checks whether an article has been deleted by ID or slug.
 */
export function isBlogDeleted(idOrSlug: string): boolean {
  if (!idOrSlug) return false;
  return getDeletedBlogIds().has(idOrSlug);
}

/**
 * Parses a publishedAt string into epoch milliseconds.
 * Supports ISO timestamps (e.g. "2026-12-13T14:30:00.000Z") and YYYY-MM-DD dates.
 */
export function getPublishTimestamp(publishedAt: string): number {
  if (!publishedAt) return 0;
  // Date-only strings like "2026-12-15" should evaluate cleanly
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(publishedAt.trim())
    ? `${publishedAt.trim()}T00:00:00`
    : publishedAt;
  const ms = Date.parse(normalized);
  return Number.isNaN(ms) ? 0 : ms;
}

/**
 * Returns true if the article should be publicly visible right now.
 * - "published": always live (unless tombstoned/deleted)
 * - "scheduled": automatically goes live once current time >= scheduled publishedAt
 * - "draft": never visible publicly
 */
export function isPostPubliclyLive(post: BlogPost, nowMs = Date.now()): boolean {
  if (!post || isBlogDeleted(post.id) || isBlogDeleted(post.slug)) return false;
  if (post.status === "published") return true;
  if (post.status === "scheduled") {
    const targetMs = getPublishTimestamp(post.publishedAt);
    return targetMs > 0 && nowMs >= targetMs;
  }
  return false;
}

/**
 * Converts a stored ISO or YYYY-MM-DD string into local `YYYY-MM-DDTHH:mm` for <input type="datetime-local">
 */
export function toLocalDateTimeInputValue(value: string): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  let date: Date;
  if (!value) {
    date = new Date();
  } else if (/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    return `${value.trim()}T09:00`;
  } else {
    date = new Date(value);
    if (Number.isNaN(date.getTime())) date = new Date();
  }
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

/**
 * Converts a local `YYYY-MM-DDTHH:mm` input string to an ISO UTC timestamp string
 */
export function fromLocalDateTimeInputValue(localVal: string): string {
  if (!localVal) return new Date().toISOString();
  const dt = new Date(localVal);
  if (Number.isNaN(dt.getTime())) return new Date().toISOString();
  return dt.toISOString();
}

/**
 * Formats stored publishedAt nicely for cards, headers, and admin tables
 */
export function formatPublishDateTime(value: string): string {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    const dt = new Date(`${value.trim()}T00:00:00`);
    if (Number.isNaN(dt.getTime())) return value;
    return dt.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return value;
  return dt.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * Maps Supabase DB row to BlogPost object
 */
export function mapRowToBlogPost(row: any): BlogPost {
  return {
    id: String(row.id),
    title: row.title || "",
    slug: row.slug || "",
    excerpt: row.excerpt || "",
    content: row.content || "",
    coverImage: row.cover_image || "",
    category: row.category || "Web Development",
    tags: Array.isArray(row.tags) ? row.tags : [],
    author:
      typeof row.author === "object" && row.author !== null
        ? {
            name: row.author.name || "Shanmugavel",
            role: row.author.role || "Website Developer & Growth Specialist",
            avatar: resolveAuthorAvatar(row.author.avatar),
          }
        : {
            name: "Shanmugavel",
            role: "Website Developer & Growth Specialist",
            avatar: DEFAULT_AUTHOR_AVATAR,
          },
    publishedAt: row.published_at || new Date().toISOString().slice(0, 10),
    readTime: row.read_time || "5 min read",
    status:
      row.status === "draft"
        ? "draft"
        : row.status === "scheduled"
        ? "scheduled"
        : "published",
    views: Number(row.views) || 0,
    featured: Boolean(row.featured),
    seoTitle: row.seo_title || row.title || "",
    seoDescription: row.seo_description || row.excerpt || "",
  };
}

/**
 * Maps BlogPost object to Supabase DB row format
 */
export function mapBlogPostToRow(post: BlogPost): any {
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt || "",
    content: post.content || "",
    cover_image: post.coverImage || "",
    category: post.category || "Web Development",
    tags: post.tags || [],
    author: post.author,
    published_at: post.publishedAt,
    read_time: post.readTime,
    status: post.status,
    views: post.views || 0,
    featured: post.featured || false,
    seo_title: post.seoTitle || post.title,
    seo_description: post.seoDescription || post.excerpt || "",
    updated_at: new Date().toISOString(),
  };
}

/**
 * Synchronous local retrieval for instant client-side rendering
 */
export function getStoredBlogs(): BlogPost[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const deleted = getDeletedBlogIds();
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .filter(
          (b) => b && typeof b === "object" && !deleted.has(b.id) && !deleted.has(b.slug)
        )
        .map((b) => ({
          ...b,
          author: b.author
            ? { ...b.author, avatar: resolveAuthorAvatar(b.author.avatar) }
            : {
                name: "Shanmugavel",
                role: "Website Developer & Growth Specialist",
                avatar: DEFAULT_AUTHOR_AVATAR,
              },
        }));
    }
    return [];
  } catch (e) {
    console.error("Error reading blog posts from storage:", e);
    return [];
  }
}

export function saveStoredBlogs(blogs: BlogPost[]): void {
  if (typeof window === "undefined") return;
  try {
    const deleted = getDeletedBlogIds();
    const clean = (Array.isArray(blogs) ? blogs : []).filter(
      (b) => b && !deleted.has(b.id) && !deleted.has(b.slug)
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    localStorage.setItem(STORAGE_INIT_KEY, "true");
  } catch (e) {
    console.error("Error saving blog posts to storage:", e);
  }
}

/**
 * Verifies live connection to Supabase and checks if the blogs table exists
 */
export async function checkSupabaseConnection(): Promise<{
  connected: boolean;
  tableExists: boolean;
  count: number;
  error?: string;
}> {
  try {
    const { count, error } = await supabase
      .from("blogs")
      .select("*", { count: "exact", head: true });

    if (error) {
      return {
        connected: false,
        tableExists: false,
        count: 0,
        error: error.message,
      };
    }

    return {
      connected: true,
      tableExists: true,
      count: count ?? 0,
    };
  } catch (err: any) {
    return {
      connected: false,
      tableExists: false,
      count: 0,
      error: err?.message || "Connection failed",
    };
  }
}

/**
 * Dynamically fetches all blogs from Supabase Database.
 * Authoritative: updates localStorage cache in background.
 */
export async function fetchBlogsFromSupabase(): Promise<BlogPost[]> {
  const deleted = getDeletedBlogIds();

  try {
    const { data, error } = await supabase
      .from("blogs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.warn("Supabase fetch notice:", error.message);
      return getStoredBlogs();
    }

    if (Array.isArray(data)) {
      const remoteBlogs = data
        .map(mapRowToBlogPost)
        .filter((b) => !deleted.has(b.id) && !deleted.has(b.slug));

      // Preserve any local uncommitted drafts or scheduled posts not yet synced and not deleted
      const localBlogs = getStoredBlogs();
      const remoteIds = new Set(remoteBlogs.map((b) => b.id));
      const localUncommitted = localBlogs.filter(
        (b) =>
          (b.status === "draft" || b.status === "scheduled") &&
          !remoteIds.has(b.id) &&
          !deleted.has(b.id) &&
          !deleted.has(b.slug)
      );

      const combined = [...remoteBlogs, ...localUncommitted];
      saveStoredBlogs(combined);
      return combined;
    }

    return getStoredBlogs();
  } catch (err) {
    console.warn("Could not query Supabase blogs table, using cached data:", err);
    return getStoredBlogs();
  }
}

export function getBlogBySlug(slug: string): BlogPost | undefined {
  if (isBlogDeleted(slug)) return undefined;
  const blogs = getStoredBlogs();
  return blogs.find((b) => (b.slug === slug || b.id === slug) && !isBlogDeleted(b.id));
}

export function getBlogById(id: string): BlogPost | undefined {
  if (isBlogDeleted(id)) return undefined;
  const blogs = getStoredBlogs();
  return blogs.find((b) => b.id === id);
}

/**
 * Asynchronously retrieves a blog post by slug or ID with fallback to Supabase
 */
export async function getBlogBySlugAsync(slug: string): Promise<BlogPost | null> {
  if (isBlogDeleted(slug)) return null;

  const cached = getBlogBySlug(slug);
  if (cached && isPostPubliclyLive(cached)) return cached;

  try {
    const { data: bySlug, error: slugError } = await supabase
      .from("blogs")
      .select("*")
      .eq("slug", slug)
      .in("status", ["published", "scheduled"])
      .maybeSingle();

    let row = !slugError ? bySlug : null;

    if (!row) {
      const { data: byId, error: idError } = await supabase
        .from("blogs")
        .select("*")
        .eq("id", slug)
        .in("status", ["published", "scheduled"])
        .maybeSingle();

      if (!idError) {
        row = byId;
      }
    }

    if (!row) return null;
    const post = mapRowToBlogPost(row);
    if (!isPostPubliclyLive(post)) return null;
    return post;
  } catch {
    return null;
  }
}

/**
 * Creates or updates a blog post dynamically both in Supabase and local cache
 */
export async function saveOrUpdateBlogPost(
  post: Partial<BlogPost> & { title: string }
): Promise<SaveBlogResult> {
  const blogs = getStoredBlogs();
  const slug =
    post.slug?.trim() ||
    post.title
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");

  const existingIndex = blogs.findIndex((b) => b.id === post.id);
  const nowStr = new Date().toISOString().slice(0, 10);

  let targetPost: BlogPost;

  if (existingIndex >= 0 && blogs[existingIndex]) {
    const existing = blogs[existingIndex];
    targetPost = {
      id: existing.id,
      title: post.title ?? existing.title,
      slug,
      excerpt: post.excerpt ?? existing.excerpt,
      content: post.content ?? existing.content,
      coverImage: post.coverImage ?? existing.coverImage,
      category: post.category ?? existing.category,
      tags: post.tags ?? existing.tags,
      author: post.author ?? existing.author,
      publishedAt: post.publishedAt ?? existing.publishedAt,
      readTime: post.readTime ?? existing.readTime,
      status: post.status ?? existing.status,
      views: post.views ?? existing.views,
      featured: post.featured ?? existing.featured,
      seoTitle: post.seoTitle ?? existing.seoTitle ?? post.title,
      seoDescription: post.seoDescription ?? existing.seoDescription ?? post.excerpt ?? "",
    };
    blogs[existingIndex] = targetPost;
  } else {
    targetPost = {
      id: post.id || `post-${Date.now()}`,
      title: post.title,
      slug,
      excerpt: post.excerpt || "",
      content: post.content || "<p>Write your article here...</p>",
      coverImage:
        post.coverImage ||
        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=80",
      category: post.category || "Web Development",
      tags: post.tags && post.tags.length > 0 ? post.tags : ["Engineering"],
      author: post.author
        ? { ...post.author, avatar: resolveAuthorAvatar(post.author.avatar) }
        : {
            name: "Shanmugavel",
            role: "Website Developer & Growth Specialist",
            avatar: DEFAULT_AUTHOR_AVATAR,
          },
      publishedAt: post.publishedAt || nowStr,
      readTime: post.readTime || `${Math.max(1, Math.ceil((post.content?.split(/\s+/).length || 50) / 200))} min read`,
      status: post.status || "published",
      views: post.views ?? 0,
      featured: post.featured ?? false,
      seoTitle: post.seoTitle || post.title,
      seoDescription: post.seoDescription || post.excerpt || "",
    };
    blogs.unshift(targetPost);
  }

  // If un-deleting or updating, remove from tombstone
  if (typeof window !== "undefined") {
    const deleted = getDeletedBlogIds();
    if (deleted.has(targetPost.id) || deleted.has(targetPost.slug)) {
      deleted.delete(targetPost.id);
      deleted.delete(targetPost.slug);
      localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(Array.from(deleted)));
    }
  }

  // Update local cache immediately
  saveStoredBlogs(blogs);

  // Sync dynamically to Supabase
  let syncedToCloud = false;
  let supabaseError: string | undefined = undefined;

  try {
    const row = mapBlogPostToRow(targetPost);
    const { error } = await supabase.from("blogs").upsert(row);
    if (error) {
      console.warn("Supabase upsert warning:", error.message);
      supabaseError = error.message;
    } else {
      syncedToCloud = true;
    }
  } catch (err: any) {
    console.warn("Could not upsert to Supabase:", err);
    supabaseError = err?.message || "Failed to reach Supabase database.";
  }

  // Dispatch real-time update event
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("shanmu_blogs_updated", {
        detail: { action: "save", id: targetPost.id, slug: targetPost.slug },
      })
    );
    try {
      localStorage.setItem("shanmu_blog_last_sync", String(Date.now()));
    } catch {}
  }

  return {
    post: targetPost,
    success: true,
    syncedToCloud,
    error: supabaseError,
  };
}

/**
 * Permanently deletes blog post from Supabase and local cache.
 * Records in tombstone to prevent resurrection.
 */
export async function deleteBlogPost(id: string): Promise<boolean> {
  const blogs = getStoredBlogs();
  const target = blogs.find((b) => b.id === id || b.slug === id);
  const slug = target?.slug;

  // 1. Mark in tombstone registry so neither cache nor background fetches restore it
  markBlogAsDeleted(id, slug);

  // 2. Remove immediately from local cached storage
  const filtered = blogs.filter((b) => b.id !== id && b.slug !== id);
  saveStoredBlogs(filtered);

  // 3. Delete from Supabase Database (by ID and by slug)
  try {
    const { error: errById } = await supabase.from("blogs").delete().eq("id", id);
    if (errById) {
      console.warn("Supabase delete by ID error:", errById.message);
    }
    if (slug) {
      const { error: errBySlug } = await supabase.from("blogs").delete().eq("slug", slug);
      if (errBySlug) {
        console.warn("Supabase delete by slug error:", errBySlug.message);
      }
    }
  } catch (err) {
    console.warn("Could not delete from Supabase:", err);
  }

  // 4. Broadcast deletion to all components and open tabs
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("shanmu_blogs_updated", {
        detail: { action: "delete", id, slug },
      })
    );
    try {
      localStorage.setItem("shanmu_blog_last_sync", String(Date.now()));
    } catch {}
  }

  return true;
}

/**
 * Promotes any due scheduled blog posts whose scheduled timestamp has arrived
 * to "published" in both local cache and Supabase.
 */
export async function publishDueScheduledBlogs(sourceBlogs?: BlogPost[]): Promise<BlogPost[]> {
  const blogs = sourceBlogs ? [...sourceBlogs] : getStoredBlogs();
  const now = Date.now();
  const promotedIds: string[] = [];

  const updated = blogs.map((b) => {
    if (b.status === "scheduled" && getPublishTimestamp(b.publishedAt) > 0 && now >= getPublishTimestamp(b.publishedAt)) {
      promotedIds.push(b.id);
      return { ...b, status: "published" as const };
    }
    return b;
  });

  if (promotedIds.length > 0) {
    saveStoredBlogs(updated);
    try {
      await supabase
        .from("blogs")
        .update({ status: "published", updated_at: new Date().toISOString() })
        .in("id", promotedIds);
    } catch (err) {
      console.warn("Could not auto-promote scheduled posts on Supabase:", err);
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("shanmu_blogs_updated", {
          detail: { action: "autoPublishScheduled", ids: promotedIds },
        })
      );
    }
  }

  return updated;
}

/**
 * Toggles status (published / draft; scheduled promotes to published immediately) dynamically in Supabase and cache
 */
export async function toggleBlogPublishStatus(id: string): Promise<BlogPost | undefined> {
  const blogs = getStoredBlogs();
  const target = blogs.find((b) => b.id === id);
  if (target) {
    target.status = target.status === "published" ? "draft" : "published";
    saveStoredBlogs(blogs);

    try {
      await supabase.from("blogs").update({ status: target.status }).eq("id", id);
    } catch (err) {
      console.warn("Could not update status on Supabase:", err);
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("shanmu_blogs_updated", {
          detail: { action: "toggleStatus", id, status: target.status },
        })
      );
    }

    return target;
  }
  return undefined;
}

/**
 * Toggles featured flag dynamically in Supabase and cache
 */
export async function toggleBlogFeatured(id: string): Promise<BlogPost | undefined> {
  const blogs = getStoredBlogs();
  const target = blogs.find((b) => b.id === id);
  if (target) {
    target.featured = !target.featured;
    saveStoredBlogs(blogs);

    try {
      await supabase.from("blogs").update({ featured: target.featured }).eq("id", id);
    } catch (err) {
      console.warn("Could not update featured flag on Supabase:", err);
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("shanmu_blogs_updated", {
          detail: { action: "toggleFeatured", id, featured: target.featured },
        })
      );
    }

    return target;
  }
  return undefined;
}

/**
 * Increments view counter dynamically
 */
export async function incrementBlogViews(id: string): Promise<void> {
  const blogs = getStoredBlogs();
  const target = blogs.find((b) => b.id === id);
  if (target) {
    target.views = (target.views || 0) + 1;
    saveStoredBlogs(blogs);

    try {
      await supabase.from("blogs").update({ views: target.views }).eq("id", id);
    } catch {
      // Ignore background view increment error
    }
  }
}

/**
 * Synchronizes local non-deleted blog articles to Supabase database
 */
export async function syncLocalBlogsToSupabase(): Promise<{ success: boolean; count: number; error?: string }> {
  try {
    const blogs = getStoredBlogs();
    if (blogs.length === 0) {
      return { success: true, count: 0 };
    }
    const rows = blogs.map(mapBlogPostToRow);

    const { error } = await supabase.from("blogs").upsert(rows);
    if (error) {
      return { success: false, count: 0, error: error.message };
    }

    return { success: true, count: rows.length };
  } catch (err: any) {
    return { success: false, count: 0, error: err.message || "Failed to sync to Supabase." };
  }
}
