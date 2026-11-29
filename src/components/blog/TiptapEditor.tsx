import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import { Table, TableRow, TableCell, TableHeader } from "@tiptap/extension-table";
import { uploadImageToCloudinary, isCloudinaryConfigured } from "@/lib/cloudinary";
import { optimizeImageToWebP, OptimizationResult } from "@/lib/imageOptimizer";
import { useEffect, useState, useRef } from "react";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  Heading6,
  Pilcrow,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Quote,
  Minus,
  Link as LinkIcon,
  Unlink,
  Image as ImageIcon,
  Table as TableIcon,
  Plus,
  Trash2,
  Undo2,
  Redo2,
  RemoveFormatting,
  Sparkles,
  Upload,
  Link2,
  FileImage,
  Check,
  RefreshCw,
} from "lucide-react";

interface TiptapEditorProps {
  content: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: string;
  theme?: "light" | "dark";
}

export function TiptapEditor({
  content,
  onChange,
  placeholder = "Write your blog story, case study, or tutorial here...",
  minHeight = "360px",
  theme = "light",
}: TiptapEditorProps) {
  const [linkInputOpen, setLinkInputOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [imageInputOpen, setImageInputOpen] = useState(false);
  const [imageMode, setImageMode] = useState<"upload" | "url">("upload");
  const [imageUrl, setImageUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [inlineQuality, setInlineQuality] = useState(0.82);
  const [lastInlineOptimization, setLastInlineOptimization] = useState<OptimizationResult | null>(null);

  // Table options state
  const [tableInputOpen, setTableInputOpen] = useState(false);
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);
  const [withHeaderRow, setWithHeaderRow] = useState(true);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isLight = theme === "light";

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3, 4, 5, 6],
        },
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Underline,
      Table.configure({
        resizable: true,
        HTMLAttributes: {
          class: "tiptap-table",
        },
      }),
      TableRow,
      TableHeader,
      TableCell,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-emerald-700 underline underline-offset-4 hover:text-emerald-800 cursor-pointer font-medium",
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: "rounded-xl border border-slate-200 my-6 max-h-[500px] w-full object-cover shadow-md",
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content,
    editorProps: {
      attributes: {
        class: `focus:outline-none min-h-[${minHeight}] px-6 py-5 blog-content prose max-w-none ${
          isLight
            ? "text-slate-800 font-sans"
            : "text-cream/90 font-sans"
        }`,
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  if (!editor) {
    return (
      <div
        className={`flex h-64 items-center justify-center rounded-xl border ${
          isLight
            ? "border-slate-200 bg-slate-50 text-slate-500"
            : "border-white/10 bg-deep/40 text-cream/60"
        }`}
      >
        <span className="flex items-center gap-2 text-sm font-medium">
          <Sparkles className="h-4 w-4 animate-spin text-emerald-600" /> Loading Rich Editor...
        </span>
      </div>
    );
  }

  const setLink = () => {
    if (!linkUrl) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      setLinkInputOpen(false);
      return;
    }
    const formattedUrl = linkUrl.startsWith("http") ? linkUrl : `https://${linkUrl}`;
    editor.chain().focus().extendMarkRange("link").setLink({ href: formattedUrl }).run();
    setLinkUrl("");
    setLinkInputOpen(false);
  };

  const addImageUrl = () => {
    if (imageUrl) {
      editor.chain().focus().setImage({ src: imageUrl }).run();
      setImageUrl("");
      setImageInputOpen(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      return;
    }

    setIsUploading(true);
    setUploadStatus("⚡ Converting to WebP format & optimizing...");
    try {
      // 1. Convert to modern WebP with smart resolution clamping (max 1400px width)
      const opt = await optimizeImageToWebP(file, {
        quality: inlineQuality,
        maxWidth: 1400,
        maxHeight: 1000,
      });
      setLastInlineOptimization(opt);

      let targetUrl = opt.dataUrl;

      // 2. Upload to Cloudinary CDN if configured
      if (isCloudinaryConfigured()) {
        setUploadStatus(`Uploading optimized WebP to CDN (${opt.optimizedFormatted})...`);
        const cdnRes = await uploadImageToCloudinary(opt.file);
        if (cdnRes.success && cdnRes.url) {
          targetUrl = cdnRes.url;
        }
      }

      // 3. Insert WebP image directly into TipTap editor
      editor.chain().focus().setImage({ src: targetUrl }).run();
      setImageInputOpen(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err: any) {
      alert("Image conversion failed: " + (err.message || String(err)));
    } finally {
      setIsUploading(false);
      setUploadStatus("");
      if (e.target) e.target.value = "";
    }
  };

  const insertTable = (rows = tableRows, cols = tableCols, header = withHeaderRow) => {
    editor
      .chain()
      .focus()
      .insertTable({ rows: Math.max(1, rows), cols: Math.max(1, cols), withHeaderRow: header })
      .run();
    setTableInputOpen(false);
  };

  // Quick stats
  const text = editor.getText();
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const characterCount = text.length;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <div
      className={`flex flex-col rounded-xl border shadow-xs overflow-hidden ${
        isLight
          ? "border-slate-200 bg-white"
          : "border-white/10 bg-[#0c1410] shadow-2xl"
      }`}
    >
      {/* Sticky Toolbar */}
      <div
        className={`sticky top-0 z-20 flex flex-wrap items-center gap-1 border-b p-2 backdrop-blur-md ${
          isLight
            ? "border-slate-200 bg-slate-50/95 text-slate-700"
            : "border-white/10 bg-[#0f1b15]/95 text-cream"
        }`}
      >
        {/* Headings & Paragraph */}
        <div className="flex items-center gap-0.5 border-r border-slate-200 pr-1.5">
          <button
            type="button"
            title="Paragraph"
            onClick={() => editor.chain().focus().setParagraph().run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
              editor.isActive("paragraph")
                ? isLight
                  ? "bg-slate-900 text-white font-bold shadow-xs"
                  : "bg-gold text-ink font-bold"
                : isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <Pilcrow className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Heading 1"
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
              editor.isActive("heading", { level: 1 })
                ? isLight
                  ? "bg-slate-900 text-white font-bold shadow-xs"
                  : "bg-gold text-ink font-bold"
                : isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <Heading1 className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Heading 2"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
              editor.isActive("heading", { level: 2 })
                ? isLight
                  ? "bg-slate-900 text-white font-bold shadow-xs"
                  : "bg-gold text-ink font-bold"
                : isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <Heading2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Heading 3"
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
              editor.isActive("heading", { level: 3 })
                ? isLight
                  ? "bg-slate-900 text-white font-bold shadow-xs"
                  : "bg-gold text-ink font-bold"
                : isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <Heading3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Heading 4"
            onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
              editor.isActive("heading", { level: 4 })
                ? isLight
                  ? "bg-slate-900 text-white font-bold shadow-xs"
                  : "bg-gold text-ink font-bold"
                : isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <Heading4 className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Heading 5"
            onClick={() => editor.chain().focus().toggleHeading({ level: 5 }).run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
              editor.isActive("heading", { level: 5 })
                ? isLight
                  ? "bg-slate-900 text-white font-bold shadow-xs"
                  : "bg-gold text-ink font-bold"
                : isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <Heading5 className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Heading 6"
            onClick={() => editor.chain().focus().toggleHeading({ level: 6 }).run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
              editor.isActive("heading", { level: 6 })
                ? isLight
                  ? "bg-slate-900 text-white font-bold shadow-xs"
                  : "bg-gold text-ink font-bold"
                : isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <Heading6 className="h-4 w-4" />
          </button>
        </div>

        {/* Alignment */}
        <div className="flex items-center gap-0.5 border-r border-slate-200 px-1.5">
          <button
            type="button"
            title="Align Left"
            onClick={() => editor.chain().focus().setTextAlign("left").run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
              editor.isActive({ textAlign: "left" })
                ? isLight
                  ? "bg-slate-900 text-white font-bold shadow-xs"
                  : "bg-gold text-ink font-bold"
                : isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <AlignLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Align Center"
            onClick={() => editor.chain().focus().setTextAlign("center").run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
              editor.isActive({ textAlign: "center" })
                ? isLight
                  ? "bg-slate-900 text-white font-bold shadow-xs"
                  : "bg-gold text-ink font-bold"
                : isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <AlignCenter className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Align Right"
            onClick={() => editor.chain().focus().setTextAlign("right").run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
              editor.isActive({ textAlign: "right" })
                ? isLight
                  ? "bg-slate-900 text-white font-bold shadow-xs"
                  : "bg-gold text-ink font-bold"
                : isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <AlignRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Justify"
            onClick={() => editor.chain().focus().setTextAlign("justify").run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
              editor.isActive({ textAlign: "justify" })
                ? isLight
                  ? "bg-slate-900 text-white font-bold shadow-xs"
                  : "bg-gold text-ink font-bold"
                : isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <AlignJustify className="h-4 w-4" />
          </button>
        </div>

        {/* Formatting */}
        <div className="flex items-center gap-0.5 border-r border-slate-200 px-1.5">
          <button
            type="button"
            title="Bold (Ctrl+B)"
            onClick={() => editor.chain().focus().toggleBold().run()}
            disabled={!editor.can().chain().focus().toggleBold().run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
              editor.isActive("bold")
                ? isLight
                  ? "bg-slate-900 text-white font-bold shadow-xs"
                  : "bg-gold text-ink font-bold"
                : isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <Bold className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Italic (Ctrl+I)"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            disabled={!editor.can().chain().focus().toggleItalic().run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
              editor.isActive("italic")
                ? isLight
                  ? "bg-slate-900 text-white font-bold shadow-xs"
                  : "bg-gold text-ink font-bold"
                : isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <Italic className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Underline (Ctrl+U)"
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
              editor.isActive("underline")
                ? isLight
                  ? "bg-slate-900 text-white font-bold shadow-xs"
                  : "bg-gold text-ink font-bold"
                : isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <UnderlineIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Strikethrough"
            onClick={() => editor.chain().focus().toggleStrike().run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
              editor.isActive("strike")
                ? isLight
                  ? "bg-slate-900 text-white font-bold shadow-xs"
                  : "bg-gold text-ink font-bold"
                : isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <Strikethrough className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Inline Code"
            onClick={() => editor.chain().focus().toggleCode().run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
              editor.isActive("code")
                ? isLight
                  ? "bg-slate-900 text-white font-bold shadow-xs"
                  : "bg-gold text-ink font-bold"
                : isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <Code className="h-4 w-4" />
          </button>
        </div>

        {/* Lists & Quotes */}
        <div className="flex items-center gap-0.5 border-r border-slate-200 px-1.5">
          <button
            type="button"
            title="Bullet List"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
              editor.isActive("bulletList")
                ? isLight
                  ? "bg-slate-900 text-white font-bold shadow-xs"
                  : "bg-gold text-ink font-bold"
                : isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <List className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Numbered List"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
              editor.isActive("orderedList")
                ? isLight
                  ? "bg-slate-900 text-white font-bold shadow-xs"
                  : "bg-gold text-ink font-bold"
                : isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <ListOrdered className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Blockquote"
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
              editor.isActive("blockquote")
                ? isLight
                  ? "bg-slate-900 text-white font-bold shadow-xs"
                  : "bg-gold text-ink font-bold"
                : isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <Quote className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Horizontal Divider"
            onClick={() => editor.chain().focus().setHorizontalRule().run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer ${
              isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <Minus className="h-4 w-4" />
          </button>
        </div>

        {/* Links, Images & Tables */}
        <div className="flex items-center gap-0.5 border-r border-slate-200 px-1.5">
          <button
            type="button"
            title="Insert Link"
            onClick={() => {
              setLinkInputOpen((prev) => !prev);
              setImageInputOpen(false);
              setTableInputOpen(false);
              const previousUrl = editor.getAttributes("link")?.["href"];
              if (previousUrl) setLinkUrl(String(previousUrl));
            }}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
              editor.isActive("link")
                ? isLight
                  ? "bg-emerald-600 text-white font-bold shadow-xs"
                  : "bg-gold text-ink font-bold"
                : isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <LinkIcon className="h-4 w-4" />
          </button>
          {editor.isActive("link") && (
            <button
              type="button"
              title="Remove Link"
              onClick={() => editor.chain().focus().unsetLink().run()}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
            >
              <Unlink className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            title="Insert Image (Upload or URL)"
            onClick={() => {
              setImageInputOpen((prev) => !prev);
              setLinkInputOpen(false);
              setTableInputOpen(false);
            }}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
              imageInputOpen
                ? "bg-emerald-600 text-white font-bold"
                : isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <ImageIcon className="h-4 w-4" />
          </button>

          {/* Insert Table Button */}
          <button
            type="button"
            title="Insert Table (Rows & Columns)"
            onClick={() => {
              setTableInputOpen((prev) => !prev);
              setLinkInputOpen(false);
              setImageInputOpen(false);
            }}
            className={`flex h-8 items-center gap-1.5 px-2.5 rounded-lg transition-all cursor-pointer ${
              editor.isActive("table") || tableInputOpen
                ? isLight
                  ? "bg-emerald-700 text-white font-bold shadow-xs"
                  : "bg-gold text-ink font-bold"
                : isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <TableIcon className="h-4 w-4" />
            <span className="text-xs font-semibold hidden sm:inline">Table</span>
          </button>
        </div>

        {/* Undo / Redo & Clear */}
        <div className="flex items-center gap-0.5 px-1.5">
          <button
            type="button"
            title="Undo"
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().chain().focus().undo().run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg disabled:opacity-30 cursor-pointer ${
              isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Redo"
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().chain().focus().redo().run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg disabled:opacity-30 cursor-pointer ${
              isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <Redo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Clear Formatting"
            onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
            className={`flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer ${
              isLight
                ? "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                : "text-cream/80 hover:bg-white/10 hover:text-gold"
            }`}
          >
            <RemoveFormatting className="h-4 w-4" />
          </button>
        </div>

        {/* Live Word Stats */}
        <div
          className={`ml-auto hidden sm:flex items-center gap-3 text-xs pr-2 ${
            isLight ? "text-slate-400 font-medium" : "text-cream/50"
          }`}
        >
          <span>{wordCount} words</span>
          <span>•</span>
          <span>{readingTime} min read</span>
        </div>
      </div>

      {/* Link Input Floating Banner */}
      {linkInputOpen && (
        <div
          className={`flex items-center gap-2 border-b p-2.5 px-4 animate-in slide-in-from-top-1 ${
            isLight
              ? "border-emerald-200 bg-emerald-50/80"
              : "border-gold/30 bg-[#13221b]"
          }`}
        >
          <LinkIcon
            className={`h-4 w-4 shrink-0 ${
              isLight ? "text-emerald-700" : "text-gold"
            }`}
          />
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="Paste URL (e.g. https://example.com)..."
            className={`flex-1 px-3 py-1.5 text-xs rounded-lg border focus:outline-none ${
              isLight
                ? "bg-white text-slate-800 border-slate-300 placeholder:text-slate-400 focus:border-emerald-600"
                : "bg-black/40 text-cream border-white/10 placeholder:text-cream/40 focus:border-gold"
            }`}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                setLink();
              }
            }}
            autoFocus
          />
          <button
            type="button"
            onClick={setLink}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              isLight
                ? "bg-emerald-700 text-white hover:bg-emerald-800"
                : "bg-gold text-ink hover:bg-gold/90"
            }`}
          >
            Set Link
          </button>
          <button
            type="button"
            onClick={() => setLinkInputOpen(false)}
            className={`text-xs px-2 py-1.5 cursor-pointer ${
              isLight
                ? "text-slate-500 hover:text-slate-800"
                : "text-cream/60 hover:text-cream"
            }`}
          >
            Cancel
          </button>
        </div>
      )}

      {/* Enhanced Image Input Banner (Upload from Computer + URL) */}
      {imageInputOpen && (
        <div
          className={`border-b p-4 animate-in slide-in-from-top-1 ${
            isLight
              ? "border-emerald-200 bg-emerald-50/90 text-slate-800"
              : "border-gold/30 bg-[#13221b] text-cream"
          }`}
        >
          {/* Mode Tabs */}
          <div className="flex items-center justify-between gap-4 mb-3">
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 text-xs">
              <button
                type="button"
                onClick={() => setImageMode("upload")}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1 font-bold transition-all cursor-pointer ${
                  imageMode === "upload"
                    ? "bg-emerald-700 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Upload from Computer</span>
              </button>

              <button
                type="button"
                onClick={() => setImageMode("url")}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1 font-bold transition-all cursor-pointer ${
                  imageMode === "url"
                    ? "bg-emerald-700 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Link2 className="h-3.5 w-3.5" />
                <span>Image Web URL</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setImageInputOpen(false)}
              className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Close
            </button>
          </div>

          {/* Upload From Computer Form */}
          {imageMode === "upload" ? (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  id="tiptap-image-file-input"
                  disabled={isUploading}
                  className="hidden"
                />
                <label
                  htmlFor="tiptap-image-file-input"
                  className={`flex-1 w-full flex items-center justify-center gap-2.5 rounded-xl border-2 border-dashed p-3 text-xs font-semibold transition-all shadow-xs ${
                    isUploading
                      ? "border-emerald-300 bg-emerald-50 text-emerald-700 cursor-wait opacity-80"
                      : "border-emerald-400 bg-white text-emerald-800 hover:bg-emerald-50/50 hover:border-emerald-600 cursor-pointer"
                  }`}
                >
                  {isUploading ? (
                    <>
                      <RefreshCw className="h-4 w-4 text-emerald-600 animate-spin shrink-0" />
                      <span>{uploadStatus || "Converting to WebP format..."}</span>
                    </>
                  ) : (
                    <>
                      <FileImage className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Click to Select Any Image (PNG, JPG, BMP, GIF) ➔ Auto-Converts to WebP</span>
                    </>
                  )}
                </label>
              </div>

              {/* WebP Quality Tier Selection & Details */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-700">WebP Quality:</span>
                  <div className="flex items-center gap-1">
                    {[
                      { label: "Ultra (72%)", val: 0.72 },
                      { label: "Balanced (82%)", val: 0.82 },
                      { label: "High (90%)", val: 0.9 },
                    ].map((tier) => (
                      <button
                        key={tier.val}
                        type="button"
                        onClick={() => setInlineQuality(tier.val)}
                        className={`rounded px-2 py-0.5 font-bold transition-all cursor-pointer ${
                          inlineQuality === tier.val
                            ? "bg-emerald-700 text-white shadow-2xs"
                            : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {tier.label}
                      </button>
                    ))}
                  </div>
                </div>

                <span className="text-[10px] text-emerald-700 font-medium">
                  {isCloudinaryConfigured() ? "✓ CDN Upload Enabled" : "✓ Local WebP Engine Active"}
                </span>
              </div>

              {/* Optimization stats badge if an image was converted */}
              {lastInlineOptimization && (
                <div className="flex items-center justify-between rounded-lg bg-emerald-100/70 border border-emerald-300 px-3 py-1.5 text-[11px] text-emerald-900">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <Sparkles className="h-3 w-3 text-emerald-700" />
                    Last Image: {lastInlineOptimization.originalFormatted} ➔ {lastInlineOptimization.optimizedFormatted}
                  </span>
                  <span className="font-bold text-emerald-800">
                    {lastInlineOptimization.savedPercent}% reduced ({lastInlineOptimization.dimensions.width}×{lastInlineOptimization.dimensions.height}px)
                  </span>
                </div>
              )}
            </div>
          ) : (
            /* Paste URL Form */
            <div className="flex items-center gap-2">
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Paste direct Image URL (e.g. https://images.unsplash.com/...)..."
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-800 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addImageUrl();
                  }
                }}
                autoFocus
              />
              <button
                type="button"
                onClick={addImageUrl}
                className="px-4 py-2 text-xs font-bold rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 transition-colors cursor-pointer"
              >
                Embed Image
              </button>
            </div>
          )}
        </div>
      )}

      {/* Table Insertion Banner Panel */}
      {tableInputOpen && (
        <div
          className={`border-b p-4 px-5 animate-in slide-in-from-top-1 ${
            isLight
              ? "border-emerald-200 bg-emerald-50/90 text-slate-800"
              : "border-gold/30 bg-[#13221b] text-cream"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <TableIcon className="h-4 w-4 text-emerald-700 font-bold" />
              <span className="text-xs font-bold text-slate-800">Insert Table into Blog Content</span>
            </div>
            <button
              type="button"
              onClick={() => setTableInputOpen(false)}
              className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Close
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Quick Presets */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Presets:</span>
              <button
                type="button"
                onClick={() => insertTable(3, 3, true)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-600 hover:text-emerald-700 transition-colors cursor-pointer shadow-2xs"
              >
                3 × 3 (Standard)
              </button>
              <button
                type="button"
                onClick={() => insertTable(4, 3, true)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-600 hover:text-emerald-700 transition-colors cursor-pointer shadow-2xs"
              >
                4 × 3 (Detailed Pricing)
              </button>
              <button
                type="button"
                onClick={() => insertTable(5, 2, true)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-600 hover:text-emerald-700 transition-colors cursor-pointer shadow-2xs"
              >
                5 × 2 (Feature Checklist)
              </button>
            </div>

            <div className="h-4 w-px bg-slate-300 hidden md:block" />

            {/* Custom Rows & Columns */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <span>Rows:</span>
                <input
                  type="number"
                  min={1}
                  max={25}
                  value={tableRows}
                  onChange={(e) => setTableRows(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-14 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs text-center font-bold text-slate-800 focus:border-emerald-600 focus:outline-none shadow-2xs"
                />
              </label>

              <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <span>Columns:</span>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={tableCols}
                  onChange={(e) => setTableCols(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-14 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs text-center font-bold text-slate-800 focus:border-emerald-600 focus:outline-none shadow-2xs"
                />
              </label>

              <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={withHeaderRow}
                  onChange={(e) => setWithHeaderRow(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                />
                <span>Include Header Row</span>
              </label>

              <button
                type="button"
                onClick={() => insertTable(tableRows, tableCols, withHeaderRow)}
                className="rounded-lg bg-emerald-700 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-800 transition-colors cursor-pointer shadow-xs ml-1"
              >
                Insert Custom Table
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Contextual Active Table Controls (Visible when cursor is inside any Table) */}
      {editor.isActive("table") && (
        <div
          className={`flex flex-wrap items-center gap-2 border-b p-2 px-4 animate-in fade-in duration-200 ${
            isLight
              ? "border-emerald-200 bg-emerald-100/70 text-slate-800"
              : "border-gold/30 bg-[#162720] text-cream"
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900 mr-1 shrink-0">
            <TableIcon className="h-3.5 w-3.5 text-emerald-700" />
            <span>Table Tools:</span>
          </div>

          {/* Row Actions */}
          <div className="flex items-center gap-1 border-r border-emerald-300/80 pr-2">
            <button
              type="button"
              title="Add Row Above"
              onClick={() => editor.chain().focus().addRowBefore().run()}
              className="flex items-center gap-1 rounded bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 border border-slate-300 cursor-pointer shadow-2xs"
            >
              <Plus className="h-3 w-3 text-emerald-600" />
              <span>Row Above</span>
            </button>
            <button
              type="button"
              title="Add Row Below"
              onClick={() => editor.chain().focus().addRowAfter().run()}
              className="flex items-center gap-1 rounded bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 border border-slate-300 cursor-pointer shadow-2xs"
            >
              <Plus className="h-3 w-3 text-emerald-600" />
              <span>Row Below</span>
            </button>
            <button
              type="button"
              title="Delete Current Row"
              onClick={() => editor.chain().focus().deleteRow().run()}
              className="flex items-center gap-1 rounded bg-white px-2 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50 border border-slate-300 cursor-pointer shadow-2xs"
            >
              <Trash2 className="h-3 w-3 text-red-500" />
              <span>Del Row</span>
            </button>
          </div>

          {/* Column Actions */}
          <div className="flex items-center gap-1 border-r border-emerald-300/80 pr-2">
            <button
              type="button"
              title="Add Column to Left"
              onClick={() => editor.chain().focus().addColumnBefore().run()}
              className="flex items-center gap-1 rounded bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 border border-slate-300 cursor-pointer shadow-2xs"
            >
              <Plus className="h-3 w-3 text-emerald-600" />
              <span>Col Left</span>
            </button>
            <button
              type="button"
              title="Add Column to Right"
              onClick={() => editor.chain().focus().addColumnAfter().run()}
              className="flex items-center gap-1 rounded bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 border border-slate-300 cursor-pointer shadow-2xs"
            >
              <Plus className="h-3 w-3 text-emerald-600" />
              <span>Col Right</span>
            </button>
            <button
              type="button"
              title="Delete Current Column"
              onClick={() => editor.chain().focus().deleteColumn().run()}
              className="flex items-center gap-1 rounded bg-white px-2 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50 border border-slate-300 cursor-pointer shadow-2xs"
            >
              <Trash2 className="h-3 w-3 text-red-500" />
              <span>Del Col</span>
            </button>
          </div>

          {/* Header & Delete Table */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              title="Toggle Header Row"
              onClick={() => editor.chain().focus().toggleHeaderRow().run()}
              className="rounded bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 border border-slate-300 cursor-pointer shadow-2xs"
            >
              Toggle Header
            </button>
            <button
              type="button"
              title="Delete Entire Table"
              onClick={() => editor.chain().focus().deleteTable().run()}
              className="flex items-center gap-1 rounded bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-red-700 cursor-pointer shadow-xs ml-1"
            >
              <Trash2 className="h-3 w-3" />
              <span>Delete Table</span>
            </button>
          </div>
        </div>
      )}

      {/* Rich Editor Content Area */}
      <div
        className={`relative min-h-[360px] cursor-text ${
          isLight ? "bg-white" : "bg-black/20"
        }`}
        onClick={() => editor.chain().focus().run()}
      >
        <EditorContent editor={editor} />
      </div>

      {/* Footer Info */}
      <div
        className={`flex items-center justify-between border-t px-4 py-2 text-[11px] ${
          isLight
            ? "border-slate-100 bg-slate-50 text-slate-400 font-medium"
            : "border-white/10 bg-[#0a120e] text-cream/50"
        }`}
      >
        <div className="flex items-center gap-3">
          <span>TipTap 2.x Pro Editor</span>
          <span>•</span>
          <span>Markdown &amp; Semantic HTML</span>
        </div>
        <div className="flex items-center gap-3">
          <span>{characterCount} chars</span>
          <span>•</span>
          <span>{wordCount} words</span>
        </div>
      </div>
    </div>
  );
}
