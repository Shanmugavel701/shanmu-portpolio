import { useState, useEffect, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import {
  BlogPost,
  BLOG_CATEGORIES,
  getAllBlogCategories,
  getStoredCustomCategories,
  addCustomBlogCategory,
  removeCustomBlogCategory,
  getStoredBlogs,
  fetchBlogsFromSupabase,
  saveOrUpdateBlogPost,
  deleteBlogPost,
  toggleBlogPublishStatus,
  toggleBlogFeatured,
  syncLocalBlogsToSupabase,
  checkSupabaseConnection,
  publishDueScheduledBlogs,
  getPublishTimestamp,
  formatPublishDateTime,
  toLocalDateTimeInputValue,
  fromLocalDateTimeInputValue,
} from "@/lib/blogStorage";
import { isAdminAuthenticated, adminLogout } from "@/lib/adminAuth";
import { AdminLogin } from "@/components/blog/AdminLogin";
import { AdminSidebar } from "@/components/blog/AdminSidebar";
import { TiptapEditor } from "@/components/blog/TiptapEditor";
import { SeoAnalysisPanel } from "@/components/blog/SeoAnalysisPanel";
import { ClaudeBlogWriter } from "@/components/blog/ClaudeBlogWriter";
import { analyzeBlogPostSeo, autoFixBlogPostSeo } from "@/lib/seoAnalyzer";
import { analyzeClaudeBlogQuality } from "@/lib/claudeBlogEngine";
import { uploadImageToCloudinary, isCloudinaryConfigured } from "@/lib/cloudinary";
import { optimizeImageToWebP, OptimizationResult } from "@/lib/imageOptimizer";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  CheckCircle2,
  Clock,
  Star,
  FileText,
  Copy,
  ExternalLink,
  Globe,
  X,
  Image as ImageIcon,
  BookOpen,
  Menu,
  TrendingUp,
  Sparkles,
  RefreshCw,
  FolderTree,
  Sliders,
  Check,
  Calendar,
  AlertTriangle,
  Database,
  Code,
} from "lucide-react";

const COVER_PRESETS = [
  {
    name: "Speed & Performance",
    url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=80",
  },
  {
    name: "Web Architecture",
    url: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1400&q=80",
  },
  {
    name: "SEO & Lead Gen",
    url: "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1400&q=80",
  },
  {
    name: "UI/UX & Editorial",
    url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1400&q=80",
  },
  {
    name: "Modern Technology Studio",
    url: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1400&q=80",
  },
];

export function BlogAdminDashboard() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [currentTab, setCurrentTab] = useState<"dashboard" | "posts" | "categories" | "seo">("posts");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Blogs Data
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "scheduled" | "draft">("all");
  const [notification, setNotification] = useState<string | null>(null);
  const [categoryRefreshKey, setCategoryRefreshKey] = useState(0);
  const [newCategoryInput, setNewCategoryInput] = useState("");
  const [showInlineCategoryAdd, setShowInlineCategoryAdd] = useState(false);
  const [inlineCategoryInput, setInlineCategoryInput] = useState("");

  // Cloud Database Status
  const [dbStatus, setDbStatus] = useState<{
    checked: boolean;
    connected: boolean;
    count: number;
    error?: string;
  }>({
    checked: false,
    connected: false,
    count: 0,
  });
  const [isCheckingDb, setIsCheckingDb] = useState(false);
  const [isSyncingDb, setIsSyncingDb] = useState(false);
  const [isSqlModalOpen, setIsSqlModalOpen] = useState(false);
  const [sqlCopied, setSqlCopied] = useState(false);

  // Editor Modal State
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [activeTab, setActiveTab] = useState<"content" | "writer" | "seo" | "preview">("content");
  const [tagInput, setTagInput] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [coverOptimizationInfo, setCoverOptimizationInfo] = useState<OptimizationResult | null>(null);
  const [coverQuality, setCoverQuality] = useState<number>(0.82);

  // Delete confirmation
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const verifyDatabase = async () => {
    setIsCheckingDb(true);
    const status = await checkSupabaseConnection();
    setDbStatus({
      checked: true,
      connected: status.tableExists,
      count: status.count,
      error: status.error,
    });
    setIsCheckingDb(false);
    return status;
  };

  useEffect(() => {
    setAuthenticated(isAdminAuthenticated());
    setBlogs(getStoredBlogs());
    verifyDatabase();

    // Dynamically fetch from Supabase and auto-promote any due scheduled posts
    fetchBlogsFromSupabase().then(async (remoteBlogs) => {
      if (Array.isArray(remoteBlogs)) {
        const promoted = await publishDueScheduledBlogs(remoteBlogs);
        setBlogs(promoted);
      }
    });

    // Check every 30s if any scheduled post has reached its publish time
    const scheduleTicker = window.setInterval(async () => {
      const updated = await publishDueScheduledBlogs();
      setBlogs(updated);
    }, 30000);

    // Cross-tab and real-time synchronization listener
    const handleSync = () => {
      setBlogs(getStoredBlogs());
    };
    window.addEventListener("shanmu_blogs_updated", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.clearInterval(scheduleTicker);
      window.removeEventListener("shanmu_blogs_updated", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const loadBlogs = async () => {
    setBlogs(getStoredBlogs());
    const remote = await fetchBlogsFromSupabase();
    if (Array.isArray(remote)) {
      const promoted = await publishDueScheduledBlogs(remote);
      setBlogs(promoted);
    }
  };

  const handleLogout = () => {
    adminLogout();
    setAuthenticated(false);
  };

  const allCategories = useMemo(
    () => getAllBlogCategories(blogs),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [blogs, categoryRefreshKey]
  );

  const customCategorySet = useMemo(() => {
    void categoryRefreshKey;
    return new Set(getStoredCustomCategories().map((c) => c.toLowerCase()));
  }, [categoryRefreshKey]);

  // If checking authentication
  if (authenticated === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-500">
        <Sparkles className="h-6 w-6 animate-spin text-emerald-600" />
      </div>
    );
  }

  // If Not Authenticated -> Show White Login Screen
  if (!authenticated) {
    return <AdminLogin onSuccess={() => setAuthenticated(true)} />;
  }

  // Filtered list
  const filteredBlogs = blogs.filter((post) => {
    const matchesSearch =
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === "all" || post.category === selectedCategory;
    const matchesStatus = statusFilter === "all" || post.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Metrics
  const totalPosts = blogs.length;
  const publishedCount = blogs.filter((b) => b.status === "published").length;
  const scheduledCount = blogs.filter((b) => b.status === "scheduled").length;
  const draftCount = blogs.filter((b) => b.status === "draft").length;
  const totalViews = blogs.reduce((acc, curr) => acc + (curr.views || 0), 0);

  const handleOpenNewPost = () => {
    const nowIso = new Date().toISOString();
    const defaultCover = COVER_PRESETS[0]?.url ?? "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=80";

    setEditingPost({
      id: `post-${Date.now()}`,
      title: "",
      slug: "",
      excerpt: "",
      content: "<h2>Overview</h2><p>Write your detailed article, tutorial or case study analysis here...</p>",
      coverImage: defaultCover,
      category: BLOG_CATEGORIES[0],
      tags: ["Web Engineering"],
      author: {
        name: "Shanmugavel",
        role: "Website Developer & Growth Specialist",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
      },
      publishedAt: nowIso,
      readTime: "5 min read",
      status: "published",
      views: 0,
      featured: false,
      seoTitle: "",
      seoDescription: "",
    });
    setTagInput("");
    setActiveTab("content");
    setIsEditorOpen(true);
  };

  const handleEditPost = (post: BlogPost) => {
    setEditingPost({ ...post });
    setTagInput("");
    setActiveTab("content");
    setIsEditorOpen(true);
  };

  const SQL_SETUP_SCRIPT = `-- 1. Create the blogs table
create table if not exists public.blogs (
  id text primary key,
  title text not null,
  slug text unique not null,
  excerpt text default '',
  content text default '',
  cover_image text default '',
  category text default 'Web Development',
  tags text[] default '{}',
  author jsonb default '{"name":"Shanmugavel","role":"Website Developer & Growth Specialist","avatar":"https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"}'::jsonb,
  published_at text default '',
  read_time text default '5 min read',
  status text default 'published',
  views integer default 0,
  featured boolean default false,
  seo_title text default '',
  seo_description text default '',
  created_at timestamptz default timezone('utc'::text, now()),
  updated_at timestamptz default timezone('utc'::text, now())
);

-- 2. Performance indexes
create index if not exists idx_blogs_slug on public.blogs (slug);
create index if not exists idx_blogs_status on public.blogs (status);
create index if not exists idx_blogs_category on public.blogs (category);
create index if not exists idx_blogs_published_at on public.blogs (published_at desc);

-- 3. Enable RLS
alter table public.blogs enable row level security;

-- 4. Clean previous policies
drop policy if exists "Allow public read access" on public.blogs;
drop policy if exists "Allow full public and admin access" on public.blogs;

-- 5. Read Policy: Normal visitors & Incognito mode can view
create policy "Allow public read access" on public.blogs for select using (true);

-- 6. Write Policy: Admin dashboard can save & edit posts
create policy "Allow full public and admin access" on public.blogs for all using (true) with check (true);

-- 7. Grant permissions
grant all on public.blogs to anon;
grant all on public.blogs to authenticated;
grant all on public.blogs to service_role;`;

  const handleCopySql = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(SQL_SETUP_SCRIPT);
      setSqlCopied(true);
      showToast("SQL script copied! Paste it into Supabase SQL Editor and click RUN.");
      setTimeout(() => setSqlCopied(false), 3000);
    }
  };

  const handleSavePost = async () => {
    if (!editingPost || !editingPost.title?.trim()) {
      showToast("Please enter a blog post title");
      return;
    }

    const res = await saveOrUpdateBlogPost(editingPost);
    await loadBlogs();
    await verifyDatabase();
    setIsEditorOpen(false);

    if (res.syncedToCloud) {
      if (res.post.status === "scheduled") {
        showToast(
          `🕒 "${res.post.title.slice(0, 25)}..." scheduled for ${formatPublishDateTime(res.post.publishedAt)}!`
        );
      } else if (res.post.status === "draft") {
        showToast(`📝 "${res.post.title.slice(0, 25)}..." saved as draft.`);
      } else {
        showToast(`✅ "${res.post.title.slice(0, 25)}..." published live! Visible to all users & Incognito.`);
      }
    } else {
      showToast(`⚠️ Saved locally: Cloud database table is missing. Click "View 1-Minute SQL Fix" to activate.`);
    }
  };

  const handleDeletePost = async (id: string) => {
    // Optimistically remove from state immediately
    setBlogs((prev) => prev.filter((b) => b.id !== id));
    setDeleteConfirmId(null);
    showToast("Deleting article permanently...");

    await deleteBlogPost(id);
    await loadBlogs();
    await verifyDatabase();
    showToast("Post permanently deleted from database & website");
  };

  const handleToggleStatus = async (id: string) => {
    const updated = await toggleBlogPublishStatus(id);
    if (updated) {
      await loadBlogs();
      showToast(`Post marked as ${updated.status}`);
    }
  };

  const handleToggleFeatured = async (id: string) => {
    const updated = await toggleBlogFeatured(id);
    if (updated) {
      await loadBlogs();
      showToast(updated.featured ? "Marked as Featured" : "Removed from Featured");
    }
  };

  const handleDuplicatePost = async (post: BlogPost) => {
    const today = new Date().toISOString().slice(0, 10);
    const dup: BlogPost = {
      ...post,
      id: `post-${Date.now()}`,
      title: `${post.title} (Copy)`,
      slug: `${post.slug}-copy-${Math.floor(Math.random() * 1000)}`,
      status: "draft",
      views: 0,
      publishedAt: today,
    };
    await saveOrUpdateBlogPost(dup);
    await loadBlogs();
    showToast("Post duplicated as draft");
  };

  const handleSyncDatabase = async () => {
    setIsSyncingDb(true);
    showToast("Connecting and synchronizing database articles...");
    const res = await syncLocalBlogsToSupabase();
    await verifyDatabase();
    await loadBlogs();
    setIsSyncingDb(false);
    if (res.success) {
      showToast(`✅ Database synchronized: ${res.count} articles live in cloud for all visitors!`);
    } else {
      showToast(`⚠️ Sync notice: ${res.error || "Please run SQL setup in Supabase first."}`);
    }
  };

  const handleAddTag = () => {
    if (!tagInput.trim() || !editingPost) return;
    const currentTags = editingPost.tags || [];
    if (!currentTags.includes(tagInput.trim())) {
      setEditingPost({ ...editingPost, tags: [...currentTags, tagInput.trim()] });
    }
    setTagInput("");
  };

  const handleRemoveTag = (tagToRemove: string) => {
    if (!editingPost) return;
    setEditingPost({
      ...editingPost,
      tags: (editingPost.tags || []).filter((t) => t !== tagToRemove),
    });
  };

  const handleCreateCategory = (rawName: string, assignToPost = false) => {
    const res = addCustomBlogCategory(rawName);
    if (!res.category) {
      showToast(res.reason || "Please enter a valid category name.");
      return;
    }

    setCategoryRefreshKey((k) => k + 1);
    if (assignToPost && editingPost) {
      setEditingPost({ ...editingPost, category: res.category });
      setInlineCategoryInput("");
      setShowInlineCategoryAdd(false);
    } else {
      setNewCategoryInput("");
    }

    if (res.added) {
      showToast(`Added category "${res.category}"!`);
    } else if (assignToPost) {
      showToast(`Selected existing category "${res.category}".`);
    } else {
      showToast(res.reason || `Category "${res.category}" already exists.`);
    }
  };

  const handleDeleteCustomCategory = (catName: string) => {
    removeCustomBlogCategory(catName);
    setCategoryRefreshKey((k) => k + 1);
    if (selectedCategory === catName) {
      setSelectedCategory("all");
    }
    showToast(`Removed custom category "${catName}".`);
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-slate-800 font-sans selection:bg-emerald-100 selection:text-emerald-900">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-xs font-semibold text-slate-800 shadow-2xl shadow-slate-300 animate-in slide-in-from-bottom-3">
          <Sparkles className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Left Sidebar (White Theme) */}
      <AdminSidebar
        currentTab={currentTab}
        onTabChange={(tab) => setCurrentTab(tab)}
        onNewPost={handleOpenNewPost}
        onLogout={handleLogout}
        postCount={blogs.length}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Content Area (White Theme) */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        {/* Top Sticky Header */}
        <header className="sticky top-0 z-30 flex h-18 items-center justify-between border-b border-slate-200/80 bg-white/90 px-6 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div>
              <h1 className="font-display text-xl font-bold text-slate-900">
                {currentTab === "dashboard" && "Dashboard Overview"}
                {currentTab === "posts" && "Blog Articles & Case Studies"}
                {currentTab === "categories" && "Content Categories"}
                {currentTab === "seo" && "Search Engine Optimization (SEO)"}
              </h1>
              <p className="hidden sm:block text-[11px] text-slate-500">
                Manage your digital portfolio editorial content and conversions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <Eye className="h-3.5 w-3.5 text-slate-500" />
              <span className="hidden sm:inline">View Public Blog</span>
              <ExternalLink className="h-3 w-3 text-slate-400" />
            </Link>

            <button
              type="button"
              onClick={handleSyncDatabase}
              title="Synchronize database articles"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5 text-emerald-600" />
              <span className="hidden md:inline">Sync Database</span>
            </button>

            <button
              type="button"
              onClick={handleOpenNewPost}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-slate-900/10 hover:bg-slate-800 transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span className="hidden xs:inline">New Post</span>
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-6 md:p-8 max-w-[1400px] w-full mx-auto space-y-8">
          {/* Tab 1: Dashboard Overview */}
          {currentTab === "dashboard" && (
            <div className="space-y-8">
              {/* Metric Overview Cards */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Total Articles
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <FileText className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="mt-4 font-display text-3xl font-bold text-slate-900">
                    {totalPosts}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">Total posts written</p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Live Published
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="mt-4 font-display text-3xl font-bold text-emerald-600">
                    {publishedCount}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">Publicly visible</p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Drafts
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                      <Clock className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="mt-4 font-display text-3xl font-bold text-amber-600">
                    {draftCount}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">Hidden from visitors</p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Total Reader Reads
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                      <TrendingUp className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="mt-4 font-display text-3xl font-bold text-slate-900">
                    {totalViews.toLocaleString()}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">Combined reader views</p>
                </div>
              </div>

              {/* Recent Articles Table */}
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Recent Articles
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCurrentTab("posts")}
                    className="text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    View all ({blogs.length}) →
                  </button>
                </div>
                <div className="divide-y divide-slate-100">
                  {blogs.slice(0, 4).map((post) => (
                    <div
                      key={post.id}
                      className="flex items-center justify-between p-4 px-6 hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <img
                          src={post.coverImage}
                          alt=""
                          className="h-10 w-14 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-slate-900 truncate">
                            {post.title}
                          </h4>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {post.category} • {formatPublishDateTime(post.publishedAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditPost(post)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Blog Posts Manager */}
          {currentTab === "posts" && (
            <div className="space-y-6">
              {/* Cloud Database Connection Alert Banner */}
              {dbStatus.checked && !dbStatus.connected && (
                <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/95 p-5 shadow-sm animate-in fade-in-50">
                  <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <div className="rounded-xl bg-amber-200/80 p-2.5 text-amber-900 mt-0.5 shrink-0">
                        <AlertTriangle className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-bold text-amber-950">
                            Cloud Database Not Activated — Posts Visible Only In This Browser
                          </h3>
                          <span className="rounded-full bg-amber-200 border border-amber-300 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-900">
                            Action Required
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-amber-900/80 leading-relaxed max-w-2xl">
                          Your blog articles are currently stored only in this browser's local cache.{" "}
                          <strong>Normal website visitors and Incognito mode cannot view your blog posts</strong> until the Supabase database <code className="bg-amber-200/70 px-1.5 py-0.5 rounded font-mono font-bold text-amber-950">blogs</code> table is created.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto shrink-0">
                      <button
                        type="button"
                        onClick={() => setIsSqlModalOpen(true)}
                        className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-slate-800 transition-all flex items-center gap-2 cursor-pointer"
                      >
                        <Code className="h-3.5 w-3.5 text-amber-400" />
                        <span>View 1-Minute SQL Fix</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleSyncDatabase}
                        disabled={isSyncingDb}
                        className="rounded-xl border border-amber-300 bg-white px-3.5 py-2.5 text-xs font-bold text-amber-900 hover:bg-amber-100 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                      >
                        <RefreshCw className={`h-3.5 w-3.5 ${isSyncingDb ? "animate-spin" : ""}`} />
                        <span>Check & Sync Now</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Cloud Database Connected Banner */}
              {dbStatus.checked && dbStatus.connected && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 px-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-emerald-900 shadow-xs">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-bold">Cloud Database Active: </span>
                      <span>
                        Articles sync live to Supabase. All normal visitors and Incognito mode can view your blogs ({dbStatus.count} articles live in cloud).
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSyncDatabase}
                    disabled={isSyncingDb}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-900 hover:underline shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isSyncingDb ? "animate-spin" : ""}`} />
                    <span>Sync Local to Cloud</span>
                  </button>
                </div>
              )}

              {/* Quick Stat Pill Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Posts</span>
                  <div className="text-2xl font-bold font-display text-slate-900 mt-1">{totalPosts}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Published</span>
                  <div className="text-2xl font-bold font-display text-emerald-600 mt-1">{publishedCount}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">Scheduled</span>
                  <div className="text-2xl font-bold font-display text-indigo-600 mt-1">{scheduledCount}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600">Drafts</span>
                  <div className="text-2xl font-bold font-display text-amber-600 mt-1">{draftCount}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 col-span-2 sm:col-span-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Reads</span>
                  <div className="text-2xl font-bold font-display text-slate-900 mt-1">{totalViews.toLocaleString()}</div>
                </div>
              </div>

              {/* Filters Toolbar */}
              <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between shadow-sm">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search posts by title or keyword..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-8 text-xs text-slate-800 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/10"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Status Filter */}
                  <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setStatusFilter("all")}
                      className={`rounded-lg px-3 py-1.5 font-semibold transition-all cursor-pointer ${
                        statusFilter === "all"
                          ? "bg-white text-slate-900 shadow-sm"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      All ({blogs.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatusFilter("published")}
                      className={`rounded-lg px-3 py-1.5 font-semibold transition-all cursor-pointer ${
                        statusFilter === "published"
                          ? "bg-white text-emerald-700 shadow-sm"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Published ({publishedCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatusFilter("scheduled")}
                      className={`rounded-lg px-3 py-1.5 font-semibold transition-all cursor-pointer ${
                        statusFilter === "scheduled"
                          ? "bg-white text-indigo-700 shadow-sm"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Scheduled ({scheduledCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatusFilter("draft")}
                      className={`rounded-lg px-3 py-1.5 font-semibold transition-all cursor-pointer ${
                        statusFilter === "draft"
                          ? "bg-white text-amber-700 shadow-sm"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Drafts ({draftCount})
                    </button>
                  </div>

                  {/* Category Filter */}
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-emerald-600 focus:outline-none"
                  >
                    <option value="all">All Categories</option>
                    {allCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Table */}
              {filteredBlogs.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white py-20 text-center">
                  <BookOpen className="h-12 w-12 text-slate-300 mb-3" />
                  <h3 className="font-display text-xl font-bold text-slate-800">
                    No articles found
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 max-w-sm">
                    {searchQuery
                      ? "No posts match your search keywords. Clear the search query to see all articles."
                      : "Start writing your first case study or article."}
                  </p>
                  <button
                    type="button"
                    onClick={handleOpenNewPost}
                    className="mt-5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white uppercase tracking-wider"
                  >
                    Create Post
                  </button>
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-600">
                      <thead className="border-b border-slate-100 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <tr>
                          <th scope="col" className="px-6 py-4">
                            Article &amp; Summary
                          </th>
                          <th scope="col" className="px-6 py-4">
                            Category
                          </th>
                          <th scope="col" className="px-6 py-4">
                            Status
                          </th>
                          <th scope="col" className="px-6 py-4">
                            Published Date
                          </th>
                          <th scope="col" className="px-6 py-4">
                            Views
                          </th>
                          <th scope="col" className="px-6 py-4 text-right">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-normal">
                        {filteredBlogs.map((post) => (
                          <tr
                            key={post.id}
                            className="group transition-colors hover:bg-slate-50/60"
                          >
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3.5 max-w-md">
                                <img
                                  src={post.coverImage}
                                  alt=""
                                  className="h-11 w-16 rounded-lg object-cover border border-slate-200 shrink-0 shadow-xs"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors truncate">
                                      {post.title}
                                    </h4>
                                    {post.featured && (
                                      <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[9px] font-bold text-amber-800 shrink-0">
                                        <Star className="h-2.5 w-2.5 fill-amber-500 text-amber-500" /> Featured
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                                    /blog/{post.slug}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700">
                                {post.category}
                              </span>
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleToggleStatus(post.id)}
                                title={
                                  post.status === "scheduled"
                                    ? "Click to publish immediately"
                                    : "Click to toggle status"
                                }
                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold cursor-pointer transition-all hover:scale-105 ${
                                  post.status === "published"
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                    : post.status === "scheduled"
                                    ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                                    : "bg-amber-50 text-amber-700 border border-amber-200"
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    post.status === "published"
                                      ? "bg-emerald-500"
                                      : post.status === "scheduled"
                                      ? "bg-indigo-500 animate-pulse"
                                      : "bg-amber-500"
                                  }`}
                                />
                                {post.status === "published"
                                  ? "Published"
                                  : post.status === "scheduled"
                                  ? "Scheduled"
                                  : "Draft"}
                              </button>
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap text-slate-500">
                              <div className="flex flex-col">
                                <span>{formatPublishDateTime(post.publishedAt)}</span>
                                {post.status === "scheduled" && (
                                  <span className="text-[10px] font-semibold text-indigo-600">
                                    Auto-publishes on schedule
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-700">
                              <div className="flex items-center gap-1">
                                <Eye className="h-3.5 w-3.5 text-slate-400" />
                                <span>{(post.views || 0).toLocaleString()}</span>
                              </div>
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <Link
                                  to="/blog/$slug"
                                  params={{ slug: post.slug }}
                                  title="View Public Page"
                                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </Link>

                                <button
                                  type="button"
                                  onClick={() => handleToggleFeatured(post.id)}
                                  title={post.featured ? "Remove from Featured" : "Mark as Featured"}
                                  className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                                    post.featured
                                      ? "border-amber-200 bg-amber-50 text-amber-600"
                                      : "border-slate-200 bg-white text-slate-400 hover:text-amber-600"
                                  }`}
                                >
                                  <Star className={`h-3.5 w-3.5 ${post.featured ? "fill-amber-500" : ""}`} />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDuplicatePost(post)}
                                  title="Duplicate as draft"
                                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                                >
                                  <Copy className="h-3.5 w-3.5" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleEditPost(post)}
                                  title="Edit Post in TipTap"
                                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white transition-colors cursor-pointer"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </button>

                                {deleteConfirmId === post.id ? (
                                  <div className="flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 p-1">
                                    <button
                                      type="button"
                                      onClick={() => handleDeletePost(post.id)}
                                      className="rounded bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-red-700"
                                    >
                                      Delete
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setDeleteConfirmId(null)}
                                      className="px-1 text-[10px] text-slate-500 hover:text-slate-800"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setDeleteConfirmId(post.id)}
                                    title="Delete Post"
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Categories Manager */}
          {currentTab === "categories" && (
            <div className="space-y-6">
              {/* Create New Category Card */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                      <FolderTree className="h-4 w-4 text-emerald-700" />
                      Add New Blog Category
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Create custom topic categories. New categories immediately appear in the article editor and on the public /blog filter bar.
                    </p>
                  </div>

                  <div className="flex w-full md:w-auto items-center gap-2">
                    <input
                      type="text"
                      value={newCategoryInput}
                      onChange={(e) => setNewCategoryInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleCreateCategory(newCategoryInput, false);
                        }
                      }}
                      placeholder="e.g. AI Agents, E-Commerce..."
                      className="w-full md:w-64 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleCreateCategory(newCategoryInput, false)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-colors cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Category</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {allCategories.map((cat) => {
                  const count = blogs.filter((b) => b.category === cat).length;
                  const isCustom = customCategorySet.has(cat.toLowerCase());
                  return (
                    <div
                      key={cat}
                      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                              isCustom
                                ? "bg-indigo-50 border-indigo-200 text-indigo-800"
                                : "bg-emerald-50 border-emerald-200 text-emerald-800"
                            }`}
                          >
                            {isCustom ? "Custom Category" : "Default Category"}
                          </span>
                          <span className="text-xs font-bold text-slate-400">
                            {count} {count === 1 ? "Article" : "Articles"}
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-bold text-slate-900 mt-3">
                          {cat}
                        </h3>
                      </div>

                      <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCategory(cat);
                            setCurrentTab("posts");
                          }}
                          className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                        >
                          Filter posts by this category →
                        </button>

                        {isCustom && (
                          <button
                            type="button"
                            onClick={() => handleDeleteCustomCategory(cat)}
                            title="Remove custom category"
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab 4: SEO Settings */}
          {currentTab === "seo" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-6">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Global Blog SEO &amp; Rich Snippets
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Each blog post includes custom Google SERP snippet previews and automated schema markup for search engines and AI generative engines.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                      Author Default
                    </label>
                    <input
                      type="text"
                      disabled
                      value="Shanmugavel (Website Developer & Growth Specialist)"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                      Indexing Strategy
                    </label>
                    <input
                      type="text"
                      disabled
                      value="Index, Follow, Max-Snippet:-1, Max-Image-Preview:Large"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700"
                    />
                  </div>
                </div>

                {/* Google SERP Snippet Preview Box */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-3">
                    Google Search Snippet Example
                  </span>
                  <div className="space-y-1 font-sans">
                    <div className="text-xs text-emerald-800 flex items-center gap-1.5 truncate">
                      <span>https://www.velzx.com/blog/{blogs[0]?.slug || "your-article-slug"}</span>
                    </div>
                    <h4 className="text-base text-blue-700 hover:underline font-medium">
                      {blogs[0]?.seoTitle || blogs[0]?.title || "Your High-Performance Article Title"} | Shanmu
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                      {blogs[0]?.seoDescription || blogs[0]?.excerpt || "Discover actionable web engineering blueprints, speed optimization case studies, and conversion strategies by Shanmu."}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Dedicated Full-Page View Editor */}
      {isEditorOpen && editingPost && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[#f8fafc] overflow-hidden animate-in fade-in-50 duration-200">
          {/* Fullpage Top Navigation Header */}
          <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 shadow-xs z-20">
            <div className="flex items-center gap-4 min-w-0">
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <span>← Back to Articles</span>
              </button>

              <div className="hidden sm:flex items-center gap-2 border-l border-slate-200 pl-4 min-w-0">
                <span className="text-xs font-bold text-slate-900 truncate max-w-xs md:max-w-md">
                  {editingPost.title || "Untitled Article"}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    editingPost.status === "published"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : editingPost.status === "scheduled"
                      ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                      : "bg-amber-50 text-amber-700 border border-amber-200"
                  }`}
                >
                  {editingPost.status === "published"
                    ? "Published"
                    : editingPost.status === "scheduled"
                    ? "Scheduled"
                    : "Draft"}
                </span>

                {/* Live SEO + claude-blog Quality Pills */}
                {(() => {
                  const seoScore = analyzeBlogPostSeo(editingPost).totalScore;
                  const claudeQuality = analyzeClaudeBlogQuality(editingPost);
                  return (
                    <>
                      <button
                        type="button"
                        onClick={() => setActiveTab("seo")}
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold border transition-transform hover:scale-105 cursor-pointer ${
                          seoScore >= 80
                            ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                            : seoScore >= 60
                            ? "bg-amber-50 text-amber-700 border-amber-300"
                            : "bg-red-50 text-red-700 border-red-300"
                        }`}
                      >
                        <Sparkles className="h-3 w-3" />
                        <span>SEO: {seoScore}/100</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab("seo")}
                        className={`hidden md:inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold border transition-transform hover:scale-105 cursor-pointer ${
                          claudeQuality.overallScore >= 90
                            ? "bg-emerald-600 text-white border-emerald-700"
                            : claudeQuality.overallScore >= 70
                            ? "bg-teal-50 text-teal-800 border-teal-300"
                            : "bg-amber-50 text-amber-800 border-amber-300"
                        }`}
                        title="claude-blog 100-Point Editorial Quality & GEO Score"
                      >
                        <span>Quality: {claudeQuality.overallScore}/100 ({claudeQuality.band})</span>
                      </button>
                    </>
                  );
                })()}
              </div>
            </div>

            {/* Navigation Tabs (Center) */}
            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab("content")}
                className={`rounded-lg px-3.5 py-1.5 font-semibold transition-all cursor-pointer ${
                  activeTab === "content"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Editor
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("writer")}
                className={`rounded-lg px-3.5 py-1.5 font-semibold transition-all cursor-pointer ${
                  activeTab === "writer"
                    ? "bg-emerald-700 text-white shadow-sm"
                    : "text-emerald-800 hover:text-emerald-950"
                }`}
              >
                Writing Studio
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("seo")}
                className={`rounded-lg px-3.5 py-1.5 font-semibold transition-all cursor-pointer ${
                  activeTab === "seo"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                SEO &amp; Quality
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("preview")}
                className={`rounded-lg px-3.5 py-1.5 font-semibold transition-all cursor-pointer ${
                  activeTab === "preview"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Live Preview
              </button>
            </div>

            {/* Action Buttons (Right) */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="hidden sm:inline-flex rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditingPost({ ...editingPost, status: "draft" });
                  const draftPost = { ...editingPost, status: "draft" as const };
                  saveOrUpdateBlogPost(draftPost);
                  loadBlogs();
                  setIsEditorOpen(false);
                  showToast("Post saved as draft");
                }}
                className="hidden md:inline-flex rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Save as Draft
              </button>

              <button
                type="button"
                onClick={handleSavePost}
                className={`inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-md transition-all cursor-pointer ${
                  editingPost.status === "scheduled"
                    ? "bg-indigo-700 hover:bg-indigo-800 shadow-indigo-900/10"
                    : "bg-slate-900 hover:bg-slate-800 shadow-slate-900/10"
                }`}
              >
                {editingPost.status === "scheduled" && <Calendar className="h-3.5 w-3.5" />}
                <span>
                  {editingPost.status === "scheduled"
                    ? "Schedule Post"
                    : editingPost.status === "draft"
                    ? "Save Draft"
                    : "Publish Post"}
                </span>
              </button>
            </div>
          </header>

          {/* Fullpage Content Workspace */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-8">
            {activeTab === "content" && (
              <div className="mx-auto max-w-[1500px] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Main Article Canvas (Col 8) */}
                <div className="lg:col-span-8 space-y-6">
                  {/* Article Title Card */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-xs space-y-4">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                        Article Title
                      </label>
                      <input
                        type="text"
                        value={editingPost.title}
                        onChange={(e) => {
                          const newTitle = e.target.value;
                          const autoSlug = newTitle
                            .toLowerCase()
                            .replace(/[^\w\s-]/g, "")
                            .replace(/[\s_-]+/g, "-")
                            .replace(/^-+|-+$/g, "");
                          setEditingPost({
                            ...editingPost,
                            title: newTitle,
                            slug: editingPost.slug && !editingPost.slug.includes("-copy-") ? autoSlug : editingPost.slug || autoSlug,
                          });
                        }}
                        placeholder="Enter article title here..."
                        className="w-full text-2xl sm:text-3xl md:text-4xl font-display font-bold text-slate-900 placeholder:text-slate-300 focus:outline-none border-none p-0"
                        autoFocus
                      />
                    </div>

                    <div className="pt-3 border-t border-slate-100">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                        Excerpt / Subtitle (Card Preview)
                      </label>
                      <textarea
                        rows={2}
                        value={editingPost.excerpt}
                        onChange={(e) =>
                          setEditingPost({ ...editingPost, excerpt: e.target.value })
                        }
                        placeholder="Write a brief overview for blog cards and summary snippets..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Rich TipTap Editor Full Canvas */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-xs space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Article Body Content
                      </label>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setActiveTab("writer")}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 transition-colors cursor-pointer"
                        >
                          <Sparkles className="h-3 w-3" />
                          Templates &amp; AI-Slop Cleaner
                        </button>
                        <span className="text-[11px] text-slate-400">
                          TipTap Pro 2.x • Rich Typography
                        </span>
                      </div>
                    </div>
                    <TiptapEditor
                      content={editingPost.content}
                      onChange={(html) =>
                        setEditingPost({ ...editingPost, content: html })
                      }
                      minHeight="520px"
                      theme="light"
                      placeholder="Start writing your article, code snippets, lists, and case study details..."
                    />
                  </div>
                </div>

                {/* Right Settings Sidebar (Col 4) */}
                <div className="lg:col-span-4 space-y-6">
                  {/* SEO Health & Auto-Fix Sidebar Widget */}
                  {(() => {
                    const seoAnalysis = analyzeBlogPostSeo(editingPost);
                    return (
                      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="font-display text-sm font-bold text-slate-900 flex items-center gap-1.5">
                            <Sparkles className="h-3.5 w-3.5 text-emerald-600" /> SEO Optimization Score
                          </h4>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              seoAnalysis.totalScore >= 80
                                ? "bg-emerald-100 text-emerald-800"
                                : seoAnalysis.totalScore >= 60
                                ? "bg-amber-100 text-amber-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {seoAnalysis.totalScore}/100 • {seoAnalysis.rating}
                          </span>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 ${
                              seoAnalysis.totalScore >= 80
                                ? "bg-emerald-500"
                                : seoAnalysis.totalScore >= 60
                                ? "bg-amber-500"
                                : "bg-red-500"
                            }`}
                            style={{ width: `${seoAnalysis.totalScore}%` }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                          <span>{seoAnalysis.passedCount} checks passed</span>
                          <span>{seoAnalysis.warningCount + seoAnalysis.failedCount} issues</span>
                        </div>

                        <div className="pt-2 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const { updatedPost, fixedItems } = autoFixBlogPostSeo(editingPost);
                              setEditingPost(updatedPost);
                              showToast(`Auto-Fixed ${fixedItems.length} SEO items!`);
                            }}
                            className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 py-2 text-xs font-bold text-white hover:bg-emerald-800 transition-all cursor-pointer shadow-xs"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>⚡ 1-Click Auto-Fix</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setActiveTab("seo")}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                          >
                            Inspect →
                          </button>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Publication Settings Card */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                    <h4 className="font-display text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
                      Publishing Settings
                    </h4>

                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                        Publish Mode / Status
                      </label>
                      <select
                        value={editingPost.status}
                        onChange={(e) => {
                          const nextStatus = e.target.value as "published" | "scheduled" | "draft";
                          let nextPublishedAt = editingPost.publishedAt;
                          // If switching to schedule and existing date is in the past/date-only, default to +1 hour
                          if (
                            nextStatus === "scheduled" &&
                            getPublishTimestamp(nextPublishedAt) <= Date.now()
                          ) {
                            nextPublishedAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
                          }
                          setEditingPost({
                            ...editingPost,
                            status: nextStatus,
                            publishedAt: nextPublishedAt,
                          });
                        }}
                        className={`w-full rounded-xl border p-2.5 text-xs font-bold focus:outline-none cursor-pointer ${
                          editingPost.status === "published"
                            ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                            : editingPost.status === "scheduled"
                            ? "border-indigo-300 bg-indigo-50 text-indigo-800"
                            : "border-amber-300 bg-amber-50 text-amber-800"
                        }`}
                      >
                        <option value="published">Live Published (Immediate)</option>
                        <option value="scheduled">Schedule for Date &amp; Time</option>
                        <option value="draft">Hidden Draft</option>
                      </select>
                    </div>

                    {/* Publish / Schedule Date & Time Picker */}
                    <div
                      className={`rounded-xl border p-3.5 space-y-2.5 ${
                        editingPost.status === "scheduled"
                          ? "border-indigo-200 bg-indigo-50/70"
                          : "border-slate-200/80 bg-slate-50/70"
                      }`}
                    >
                      <label className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-700">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-indigo-600" />
                          {editingPost.status === "scheduled" ? "Schedule Publish Date & Time" : "Publish Date & Time"}
                        </span>
                      </label>
                      <input
                        type="datetime-local"
                        value={toLocalDateTimeInputValue(editingPost.publishedAt)}
                        onChange={(e) => {
                          if (!e.target.value) return;
                          setEditingPost({
                            ...editingPost,
                            publishedAt: fromLocalDateTimeInputValue(e.target.value),
                          });
                        }}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-indigo-600 focus:outline-none"
                      />

                      {editingPost.status === "scheduled" && (
                        <>
                          {/* Quick Schedule Presets */}
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {[
                              {
                                label: "+1 Hour",
                                getIso: () => new Date(Date.now() + 3600000).toISOString(),
                              },
                              {
                                label: "Tomorrow 9 AM",
                                getIso: () => {
                                  const d = new Date();
                                  d.setDate(d.getDate() + 1);
                                  d.setHours(9, 0, 0, 0);
                                  return d.toISOString();
                                },
                              },
                              {
                                label: "Next Week",
                                getIso: () => {
                                  const d = new Date();
                                  d.setDate(d.getDate() + 7);
                                  d.setHours(9, 0, 0, 0);
                                  return d.toISOString();
                                },
                              },
                            ].map((preset) => (
                              <button
                                key={preset.label}
                                type="button"
                                onClick={() =>
                                  setEditingPost({
                                    ...editingPost,
                                    publishedAt: preset.getIso(),
                                  })
                                }
                                className="rounded-md border border-indigo-200 bg-white px-2 py-1 text-[10px] font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                              >
                                {preset.label}
                              </button>
                            ))}
                          </div>

                          <p className="text-[11px] font-medium text-indigo-800 leading-snug">
                            {getPublishTimestamp(editingPost.publishedAt) > Date.now()
                              ? `🕒 Will automatically publish on ${formatPublishDateTime(editingPost.publishedAt)}.`
                              : "⚡ Selected time is now/past — will go live immediately upon saving."}
                          </p>
                        </>
                      )}
                    </div>

                    <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3.5 border border-slate-200/60">
                      <div>
                        <div className="text-xs font-bold text-slate-900">Featured Article</div>
                        <div className="text-[11px] text-slate-400">Highlight at top of blog</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={editingPost.featured}
                        onChange={(e) =>
                          setEditingPost({ ...editingPost, featured: e.target.checked })
                        }
                        className="h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                        URL Slug
                      </label>
                      <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
                        <span>/blog/</span>
                        <input
                          type="text"
                          value={editingPost.slug}
                          onChange={(e) =>
                            setEditingPost({ ...editingPost, slug: e.target.value })
                          }
                          placeholder="url-slug"
                          className="flex-1 bg-transparent text-slate-900 font-medium focus:outline-none pl-1 text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Category & Tags Card */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                    <h4 className="font-display text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
                      Taxonomy &amp; Tags
                    </h4>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-bold uppercase text-slate-700">
                          Category
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowInlineCategoryAdd((prev) => !prev)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                          <span>{showInlineCategoryAdd ? "Cancel" : "Add New Category"}</span>
                        </button>
                      </div>

                      <select
                        value={editingPost.category}
                        onChange={(e) =>
                          setEditingPost({ ...editingPost, category: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-800 focus:border-emerald-600 focus:outline-none"
                      >
                        {allCategories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>

                      {showInlineCategoryAdd && (
                        <div className="mt-2.5 flex gap-2">
                          <input
                            type="text"
                            value={inlineCategoryInput}
                            onChange={(e) => setInlineCategoryInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleCreateCategory(inlineCategoryInput, true);
                              }
                            }}
                            placeholder="New category name..."
                            className="flex-1 rounded-xl border border-emerald-200 bg-emerald-50/40 px-3 py-2 text-xs text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleCreateCategory(inlineCategoryInput, true)}
                            className="rounded-xl bg-emerald-700 hover:bg-emerald-800 px-3 py-2 text-xs font-bold text-white cursor-pointer"
                          >
                            Add
                          </button>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                        Tags
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={tagInput}
                          onChange={(e) => setTagInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleAddTag();
                            }
                          }}
                          placeholder="Type tag & enter..."
                          className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-emerald-600 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleAddTag}
                          className="rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        {(editingPost.tags || []).map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-700"
                          >
                            #{tag}
                            <button
                              type="button"
                              onClick={() => handleRemoveTag(tag)}
                              className="hover:text-red-500"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Cover Image Card */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <h4 className="font-display text-base font-bold text-slate-900">
                        Featured Cover Image
                      </h4>
                      <span className="text-[10px] text-slate-400 font-bold uppercase">
                        Upload or URL
                      </span>
                    </div>

                    {editingPost.coverImage && (
                      <div className="relative overflow-hidden rounded-xl border border-slate-200 aspect-[16/10] bg-slate-100 group shadow-xs">
                        <img
                          src={editingPost.coverImage}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setEditingPost({ ...editingPost, coverImage: "" })}
                          className="absolute top-2 right-2 rounded-full bg-slate-900/80 p-1.5 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 cursor-pointer"
                          title="Remove Image"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

                    {/* File Upload Button (WebP Optimization & Cloudinary CDN Integration) */}
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        id="cover-file-upload"
                        disabled={isUploadingImage}
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          if (!file.type.startsWith("image/")) {
                            alert("Please select a valid image file.");
                            return;
                          }

                          setIsUploadingImage(true);
                          try {
                            // 1. Optimize & Convert to WebP format using client-side engine
                            const opt = await optimizeImageToWebP(file, {
                              quality: coverQuality,
                              maxWidth: 1920,
                              maxHeight: 1080,
                            });
                            setCoverOptimizationInfo(opt);

                            // 2. If Cloudinary is configured, upload the optimized WebP to CDN
                            if (isCloudinaryConfigured()) {
                              const res = await uploadImageToCloudinary(opt.file);
                              if (res.success && res.url) {
                                setEditingPost({ ...editingPost, coverImage: res.url });
                                showToast(`✨ Converted to WebP! Reduced from ${opt.originalFormatted} to ${opt.optimizedFormatted} (${opt.savedPercent}% saved) & saved to CDN!`);
                              } else {
                                // Fallback to optimized WebP dataUrl
                                setEditingPost({ ...editingPost, coverImage: opt.dataUrl });
                                alert(`Cloudinary upload failed: ${res.error}\nSaved optimized WebP locally.`);
                              }
                            } else {
                              // Local fallback with tiny optimized WebP dataUrl
                              setEditingPost({ ...editingPost, coverImage: opt.dataUrl });
                              showToast(`✨ Converted to WebP! Reduced from ${opt.originalFormatted} to ${opt.optimizedFormatted} (${opt.savedPercent}% saved).`);
                            }
                          } catch (err: any) {
                            alert(`Image optimization error: ${err.message || String(err)}`);
                          } finally {
                            setIsUploadingImage(false);
                            if (e.target) e.target.value = "";
                          }
                        }}
                      />
                      <label
                        htmlFor="cover-file-upload"
                        className={`flex items-center justify-center gap-2 rounded-xl border-2 border-dashed p-3 text-xs font-bold transition-all shadow-xs ${
                          isUploadingImage
                            ? "border-emerald-400 bg-emerald-50 text-emerald-600 cursor-wait opacity-80"
                            : "border-emerald-300 bg-emerald-50/50 text-emerald-800 hover:bg-emerald-100/60 hover:border-emerald-500 cursor-pointer"
                        }`}
                      >
                        {isUploadingImage ? (
                          <>
                            <RefreshCw className="h-4 w-4 text-emerald-700 animate-spin" />
                            <span>Optimizing &amp; Converting to WebP...</span>
                          </>
                        ) : (
                          <>
                            <ImageIcon className="h-4 w-4 text-emerald-700" />
                            <span>
                              {isCloudinaryConfigured()
                                ? "Auto-Convert & Upload WebP (CDN)"
                                : "Auto-Convert to WebP & Use Image"}
                            </span>
                          </>
                        )}
                      </label>

                      {/* WebP Quality Control Selector */}
                      <div className="flex items-center justify-between text-[11px] pt-2 text-slate-500">
                        <span className="font-semibold text-slate-700 flex items-center gap-1">
                          <span>WebP Quality:</span>
                        </span>
                        <div className="flex items-center gap-1 text-[11px]">
                          {[
                            { label: "Ultra (72%)", val: 0.72 },
                            { label: "Balanced (82%)", val: 0.82 },
                            { label: "High (90%)", val: 0.9 },
                          ].map((tier) => (
                            <button
                              key={tier.val}
                              type="button"
                              onClick={() => setCoverQuality(tier.val)}
                              className={`rounded px-2 py-0.5 font-bold transition-all cursor-pointer ${
                                coverQuality === tier.val
                                  ? "bg-emerald-700 text-white shadow-2xs"
                                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                              }`}
                            >
                              {tier.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Optimization Live Stats Banner */}
                      {coverOptimizationInfo && (
                        <div className="mt-2.5 rounded-xl border border-emerald-300 bg-emerald-50/90 p-2.5 text-xs text-emerald-900 shadow-2xs space-y-1">
                          <div className="flex items-center justify-between font-bold text-emerald-800">
                            <span className="flex items-center gap-1.5">
                              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                              Auto-Converted to .WebP
                            </span>
                            <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] text-white font-extrabold">
                              {coverOptimizationInfo.savedPercent}% smaller
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-emerald-700">
                            <span>
                              Original: <strong>{coverOptimizationInfo.originalFormatted}</strong>
                            </span>
                            <span>➔</span>
                            <span>
                              WebP: <strong>{coverOptimizationInfo.optimizedFormatted}</strong> ({coverOptimizationInfo.dimensions.width}×{coverOptimizationInfo.dimensions.height}px)
                            </span>
                          </div>
                        </div>
                      )}

                      {isCloudinaryConfigured() && (
                        <p className="mt-1 text-[10px] text-emerald-600 font-medium">
                          ✓ Cloudinary CDN connected: WebP images are cached &amp; delivered globally.
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                        Or Paste Web Image URL
                      </label>
                      <input
                        type="url"
                        value={editingPost.coverImage}
                        onChange={(e) =>
                          setEditingPost({ ...editingPost, coverImage: e.target.value })
                        }
                        placeholder="https://images.unsplash.com/..."
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-emerald-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                        Quick Stock Presets
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {COVER_PRESETS.map((preset) => (
                          <button
                            key={preset.name}
                            type="button"
                            onClick={() =>
                              setEditingPost({ ...editingPost, coverImage: preset.url })
                            }
                            className={`flex items-center gap-1.5 rounded-lg border p-1.5 text-[10px] font-medium transition-all cursor-pointer ${
                              editingPost.coverImage === preset.url
                                ? "border-emerald-600 bg-emerald-50 text-emerald-800 font-bold"
                                : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            <img
                              src={preset.url}
                              alt=""
                              className="h-4 w-5 rounded object-cover"
                            />
                            <span>{preset.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Writing Studio (claude-blog Templates & Prose Hygiene) */}
            {activeTab === "writer" && (
              <ClaudeBlogWriter
                post={editingPost}
                onUpdatePost={(updated) => setEditingPost(updated)}
                onToast={showToast}
                onJumpToSeo={() => setActiveTab("seo")}
              />
            )}

            {/* Tab: SEO & Meta (with Full SeoAnalysisPanel) */}
            {activeTab === "seo" && (
              <div className="mx-auto max-w-5xl space-y-8">
                {/* Real-time SEO Analysis Suite & Auto-Fix Engine */}
                <SeoAnalysisPanel
                  post={editingPost}
                  onUpdatePost={(updated) => setEditingPost(updated)}
                  onToast={showToast}
                />

                {/* Custom Metadata Fields */}
                <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-6">
                  <div>
                    <h3 className="font-display text-xl font-bold text-slate-900">
                      Metadata &amp; Search Appearance Customization
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Customize how search engines and AI agents index and format your article snippet.
                    </p>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-slate-100">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                        Custom SEO Title (Max 65 chars recommended)
                      </label>
                      <input
                        type="text"
                        value={editingPost.seoTitle}
                        onChange={(e) =>
                          setEditingPost({ ...editingPost, seoTitle: e.target.value })
                        }
                        placeholder={editingPost.title || "Meta title for search engines..."}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-800 focus:border-emerald-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                        Meta Description (Optimal: 120-160 characters)
                      </label>
                      <textarea
                        rows={3}
                        value={editingPost.seoDescription}
                        onChange={(e) =>
                          setEditingPost({ ...editingPost, seoDescription: e.target.value })
                        }
                        placeholder={editingPost.excerpt || "Description under 160 characters..."}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-800 focus:border-emerald-600 focus:outline-none"
                      />
                    </div>

                    {/* Google SERP Card Preview */}
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 mt-6">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-3">
                        Google Search Result Snippet Preview
                      </span>
                      <div className="space-y-1 font-sans">
                        <div className="text-xs text-emerald-800 flex items-center gap-1.5 truncate">
                          <span>https://www.velzx.com/blog/{editingPost.slug || "url-slug"}</span>
                        </div>
                        <h4 className="text-base text-blue-700 hover:underline font-medium cursor-pointer">
                          {editingPost.seoTitle || editingPost.title || "Article Title Preview"} | Shanmu
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                          {editingPost.seoDescription ||
                            editingPost.excerpt ||
                            "This is how your post meta description will appear in search results."}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Live Preview */}
            {activeTab === "preview" && (
              <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-8 md:p-12 shadow-xs space-y-8">
                <div className="space-y-3">
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
                    {editingPost.category}
                  </span>
                  <h1 className="font-display text-3xl md:text-5xl font-bold text-slate-900 leading-tight">
                    {editingPost.title || "Your Article Title"}
                  </h1>
                  <p className="text-base text-slate-600 italic leading-relaxed">
                    {editingPost.excerpt || "Your article excerpt summary will render here..."}
                  </p>
                  <div className="flex items-center gap-3 pt-3 text-xs text-slate-400 border-t border-slate-100">
                    <span>By Shanmugavel</span>
                    <span>•</span>
                    <span>{formatPublishDateTime(editingPost.publishedAt)}</span>
                    <span>•</span>
                    <span>5 min read</span>
                  </div>
                </div>

                {editingPost.coverImage && (
                  <img
                    src={editingPost.coverImage}
                    alt=""
                    className="w-full max-h-[450px] rounded-2xl object-cover border border-slate-200 shadow-md"
                  />
                )}

                <div
                  className="blog-content prose max-w-none text-slate-800 font-sans"
                  dangerouslySetInnerHTML={{
                    __html: editingPost.content || "<p>No content written yet.</p>",
                  }}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* 1-Minute SQL Fix Setup Modal */}
      {isSqlModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in-50">
          <div className="relative w-full max-w-3xl rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xl max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-amber-100 p-2 text-amber-800">
                  <Database className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900 font-display">
                    Activate Cloud Database (1-Minute Fix)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Create the <code className="font-mono text-emerald-700 bg-emerald-50 px-1 py-0.5 rounded">blogs</code> table so your articles load for normal users and Incognito mode.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSqlModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Steps & Content */}
            <div className="flex-1 overflow-y-auto py-5 space-y-5 scrollbar-thin">
              {/* 3 Step Guide */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">1</span>
                    <span className="text-xs font-bold text-slate-800">Copy Script</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Click the "Copy SQL Code" button below to copy the complete schema.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">2</span>
                    <span className="text-xs font-bold text-slate-800">Paste in Supabase</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Open Supabase SQL Editor, paste this code, and click <strong>RUN</strong>.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">3</span>
                    <span className="text-xs font-bold text-slate-800">Sync Articles</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Click "Test & Sync Now". All your created posts go live immediately!
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="https://supabase.com/dashboard/project/vbvcqjcpdngfhvbvecfh/sql/new"
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition-colors flex items-center gap-1.5 shadow-sm"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>Open Supabase SQL Editor ↗</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopySql}
                  className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  {sqlCopied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  <span>{sqlCopied ? "Copied to Clipboard!" : "Copy SQL Code"}</span>
                </button>
              </div>

              {/* SQL Code Box */}
              <div>
                <div className="flex items-center justify-between pb-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    SQL Script (<code className="font-mono text-slate-700">supabase_schema.sql</code>)
                  </span>
                </div>
                <div className="relative">
                  <pre className="max-h-56 overflow-auto rounded-xl border border-slate-200 bg-slate-900 p-4 font-mono text-[11px] text-emerald-300 leading-relaxed select-all">
                    {SQL_SETUP_SCRIPT}
                  </pre>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                Project: <code className="font-mono text-slate-700">vbvcqjcpdngfhvbvecfh.supabase.co</code>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsSqlModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const status = await verifyDatabase();
                    if (status.tableExists) {
                      await handleSyncDatabase();
                      setIsSqlModalOpen(false);
                      showToast("🎉 Database connected and all articles synced live!");
                    } else {
                      showToast("Table not detected yet. Make sure you clicked RUN in Supabase SQL editor!");
                    }
                  }}
                  disabled={isCheckingDb}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isCheckingDb ? "animate-spin" : ""}`} />
                  <span>Test Connection &amp; Sync</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
