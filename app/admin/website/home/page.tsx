
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type HomeContent = {
  heroTitle: string;
  heroHighlight: string;
  heroDescription: string;
  aboutTitle: string;
  aboutDescription: string;
  posterImage: string;
  videoPath: string;
  contactEmail: string;
  contactPhone: string;
};

const initialContent: HomeContent = {
  heroTitle: "Excellence at every entrance.",
  heroHighlight: "USHERING • PROTOCOL • EVENTS",
  heroDescription:
    "Professional ushering, protocol and event hospitality services in Kenya.",
  aboutTitle: "We understand that first impressions matter.",
  aboutDescription:
    "We create professional, welcoming and well-coordinated guest experiences.",
  posterImage: "/images/about-team.png",
  videoPath: "/videos/protocol-kenya-showcase.mp4",
  contactEmail: "info@protocolkenya.co.ke",
  contactPhone: "+254 707 674 683",
};

export default function HomeEditor() {
  const router = useRouter();
  const supabase = createClient();

  const [content, setContent] = useState<HomeContent>(initialContent);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadContent() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/admin/login");
        return;
      }

      const { data: staff, error: staffError } = await supabase
        .from("gallery_staff")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();

      if (
        staffError ||
        !staff ||
        !["admin", "staff"].includes(staff.role)
      ) {
        router.replace("/admin/login");
        return;
      }

      setRole(staff.role);

      let savedContent = null;

      if (staff.role === "staff") {
        const { data } = await supabase
          .from("website_page_revisions")
          .select("content")
          .eq("page_slug", "home")
          .eq("status", "pending")
          .eq("created_by", user.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        savedContent = data?.content;
      }

      if (!savedContent) {
        const { data } = await supabase
          .from("website_page_revisions")
          .select("content")
          .eq("page_slug", "home")
          .eq("status", "published")
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        savedContent = data?.content;
      }

      if (savedContent) {
        setContent({
          ...initialContent,
          ...savedContent,
        });
      }

      setLoading(false);
    }

    loadContent();
  }, []);

  function updateField(field: keyof HomeContent, value: string) {
    setContent((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function uploadImage(file: File) {
    setMessage("");

    if (!file.type.startsWith("image/")) {
      setMessage("Please select an image file.");
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setMessage("Please choose an image smaller than 8 MB.");
      return;
    }

    setUploading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/admin/login");
      return;
    }

    const extension = file.name.split(".").pop() || "jpg";
    const path = `${user.id}/home/${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from("website-assets")
      .upload(path, file, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      setMessage("Image upload failed: " + error.message);
      setUploading(false);
      return;
    }

    const { data } = supabase.storage
      .from("website-assets")
      .getPublicUrl(path);

    updateField("posterImage", data.publicUrl);
    setMessage("Image uploaded. Save your changes to keep this image.");
    setUploading(false);
  }

  async function saveContent() {
    setSaving(true);
    setMessage("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/admin/login");
      return;
    }

    const status = role === "admin" ? "published" : "pending";

    const { error } = await supabase
      .from("website_page_revisions")
      .insert({
        page_slug: "home",
        content,
        status,
        created_by: user.id,
        reviewed_by: role === "admin" ? user.id : null,
        reviewed_at: role === "admin" ? new Date().toISOString() : null,
      });

    if (error) {
      setMessage("Could not save changes: " + error.message);
    } else {
      setMessage(
        role === "admin"
          ? "Homepage content saved as a published revision. Website display connection is the next step."
          : "Your homepage changes have been submitted for admin approval."
      );
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-100">
        Loading Home Editor...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-4xl">

        <header className="mb-8">
          <Link
            href="/admin/website"
            className="text-sm font-semibold text-cyan-700 hover:underline"
          >
            ← Back to Website Management
          </Link>

          <h1 className="mt-5 text-3xl font-bold text-slate-900">
            Home Page Editor
          </h1>

          <p className="mt-2 text-slate-600">
            Edit the main content displayed on your homepage.
          </p>

          <p className="mt-2 text-sm font-semibold capitalize text-cyan-700">
            Your access: {role}
          </p>
        </header>

        <div className="space-y-8">

          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-slate-900">
              Homepage Hero
            </h2>

            <label className="mb-2 block text-sm font-semibold">
              Main heading
            </label>
            <input
              value={content.heroTitle}
              onChange={(e) => updateField("heroTitle", e.target.value)}
              className="mb-5 w-full rounded-lg border p-3 text-slate-900"
            />

            <label className="mb-2 block text-sm font-semibold">
              Small heading / tagline
            </label>
            <input
              value={content.heroHighlight}
              onChange={(e) => updateField("heroHighlight", e.target.value)}
              className="mb-5 w-full rounded-lg border p-3 text-slate-900"
            />

            <label className="mb-2 block text-sm font-semibold">
              Introduction
            </label>
            <textarea
              rows={4}
              value={content.heroDescription}
              onChange={(e) => updateField("heroDescription", e.target.value)}
              className="w-full rounded-lg border p-3 text-slate-900"
            />
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-slate-900">
              About Preview
            </h2>

            <label className="mb-2 block text-sm font-semibold">
              Section heading
            </label>
            <input
              value={content.aboutTitle}
              onChange={(e) => updateField("aboutTitle", e.target.value)}
              className="mb-5 w-full rounded-lg border p-3 text-slate-900"
            />

            <label className="mb-2 block text-sm font-semibold">
              Section description
            </label>
            <textarea
              rows={4}
              value={content.aboutDescription}
              onChange={(e) =>
                updateField("aboutDescription", e.target.value)
              }
              className="w-full rounded-lg border p-3 text-slate-900"
            />
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-slate-900">
              Homepage Image
            </h2>

            <label className="mb-2 block text-sm font-semibold">
              Current image path or URL
            </label>
            <input
              value={content.posterImage}
              onChange={(e) => updateField("posterImage", e.target.value)}
              className="mb-5 w-full rounded-lg border p-3 text-slate-900"
            />

            {content.posterImage && (
              <img
                src={content.posterImage}
                alt="Homepage image preview"
                className="mb-5 h-56 w-full rounded-xl object-cover"
              />
            )}

            <label className="mb-2 block text-sm font-semibold">
              Upload replacement image
            </label>
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) uploadImage(file);
                e.target.value = "";
              }}
              className="w-full rounded-lg border p-3 text-slate-900"
            />

            <p className="mt-2 text-sm text-slate-500">
              Maximum image size: 8 MB.
            </p>

            {uploading && (
              <p className="mt-3 text-sm text-cyan-700">
                Uploading image...
              </p>
            )}
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-slate-900">
              Video Showcase
            </h2>

            <label className="mb-2 block text-sm font-semibold">
              Video file path or URL
            </label>
            <input
              value={content.videoPath}
              onChange={(e) => updateField("videoPath", e.target.value)}
              className="w-full rounded-lg border p-3 text-slate-900"
            />
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-slate-900">
              Homepage Contact Details
            </h2>

            <label className="mb-2 block text-sm font-semibold">
              Contact email
            </label>
            <input
              type="email"
              value={content.contactEmail}
              onChange={(e) => updateField("contactEmail", e.target.value)}
              className="mb-5 w-full rounded-lg border p-3 text-slate-900"
            />

            <label className="mb-2 block text-sm font-semibold">
              Contact phone
            </label>
            <input
              value={content.contactPhone}
              onChange={(e) => updateField("contactPhone", e.target.value)}
              className="w-full rounded-lg border p-3 text-slate-900"
            />
          </section>

          {message && (
            <div className="rounded-xl bg-white p-4 text-sm font-medium text-slate-700">
              {message}
            </div>
          )}

          <button
            type="button"
            onClick={saveContent}
            disabled={saving || uploading}
            className="w-full rounded-xl bg-slate-900 px-6 py-4 font-bold text-white hover:bg-slate-700 disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : role === "admin"
                ? "Save Published Revision"
                : "Submit Changes for Approval"}
          </button>

          <p className="pb-8 text-center text-sm text-slate-500">
            Saving a revision does not change the live homepage yet. We will
            connect the published content to the website in the next stage.
          </p>
        </div>
      </div>
    </main>
  );
}
