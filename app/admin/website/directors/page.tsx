
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Director = {
  name: string;
  position: string;
  bio: string;
  photo: string;
};

type DirectorsContent = {
  heading: string;
  highlight: string;
  description: string;
  directors: Director[];
};

const defaultContent: DirectorsContent = {
  heading: "The People Behind",
  highlight: "Protocol Kenya.",
  description:
    "Meet the leadership guiding our commitment to professional ushering, protocol and exceptional guest experiences.",
  directors: [
    {
      name: "Wilson Mwamba",
      position: "Operations Director",
      bio: "Oversees operational coordination, service delivery and the organisation of Protocol Kenya's event teams, with a focus on professionalism and consistent service standards.",
      photo: "",
    },
    {
      name: "Anthony Mwaura",
      position: "Managing Director",
      bio: "Provides strategic leadership and business direction, guiding the company's growth, partnerships and commitment to delivering professional event experiences.",
      photo: "",
    },
  ],
};

export default function DirectorsEditorPage() {
  const router = useRouter();
  const supabase = createClient();

  const [content, setContent] = useState<DirectorsContent>(defaultContent);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<number | null>(null);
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

      const { data: staff } = await supabase
        .from("gallery_staff")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!staff) {
        router.replace("/admin/login");
        return;
      }

      const { data } = await supabase
        .from("website_page_revisions")
        .select("content")
        .eq("page_slug", "directors")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data?.content) {
        setContent({
          ...defaultContent,
          ...(data.content as Partial<DirectorsContent>),
        });
      }

      setLoading(false);
    }

    loadContent();
  }, [router]);

  function updateField(
    field: "heading" | "highlight" | "description",
    value: string
  ) {
    setContent((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function updateDirector(
    index: number,
    field: keyof Director,
    value: string
  ) {
    setContent((current) => ({
      ...current,
      directors: current.directors.map((director, i) =>
        i === index ? { ...director, [field]: value } : director
      ),
    }));
  }

  async function uploadPhoto(index: number, file: File) {
    if (file.size > 8 * 1024 * 1024) {
      setMessage("Please choose an image smaller than 8 MB.");
      return;
    }

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image file.");
      return;
    }

    setUploading(index);
    setMessage("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/admin/login");
      return;
    }

    const extension = file.name.split(".").pop() || "jpg";
    const filePath = `${user.id}/directors/${index}-${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from("website-assets")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (error) {
      setMessage("Photo upload failed: " + error.message);
      setUploading(null);
      return;
    }

    const { data } = supabase.storage
      .from("website-assets")
      .getPublicUrl(filePath);

    updateDirector(index, "photo", data.publicUrl);
    setMessage("Photo uploaded. Remember to save the page to publish it.");
    setUploading(null);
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

    const { data: staff } = await supabase
      .from("gallery_staff")
      .select("role")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!staff) {
      setMessage("You are not authorised to edit website content.");
      setSaving(false);
      return;
    }

    const isAdmin = staff.role === "admin";

    const { error } = await supabase
      .from("website_page_revisions")
      .insert({
        page_slug: "directors",
        content,
        status: isAdmin ? "published" : "pending",
        created_by: user.id,
        reviewed_by: isAdmin ? user.id : null,
        reviewed_at: isAdmin ? new Date().toISOString() : null,
      });

    if (error) {
      setMessage("Could not save changes: " + error.message);
    } else {
      setMessage(
        isAdmin
          ? "Directors page published successfully."
          : "Your changes have been submitted for admin approval."
      );
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#07111f] p-8 text-white">
        Loading Directors editor...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-6 py-12 text-white sm:px-10">
      <div className="mx-auto max-w-5xl">
        <button
          onClick={() => router.push("/admin/website")}
          className="mb-8 text-sm text-cyan-300 hover:underline"
        >
          ← Back to Website Dashboard
        </button>

        <h1 className="text-3xl font-bold sm:text-4xl">
          Directors Page Editor
        </h1>

        <p className="mt-3 text-white/60">
          Manage director profiles, photographs, positions and biographies.
        </p>

        <section className="mt-10 space-y-5 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="text-xl font-bold text-cyan-300">
            Page Introduction
          </h2>

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Main heading
            </label>
            <input
              value={content.heading}
              onChange={(e) => updateField("heading", e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0b1929] p-3 text-white"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Highlight heading
            </label>
            <input
              value={content.highlight}
              onChange={(e) => updateField("highlight", e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0b1929] p-3 text-white"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Introduction
            </label>
            <textarea
              value={content.description}
              onChange={(e) => updateField("description", e.target.value)}
              rows={4}
              className="w-full rounded-xl border border-white/10 bg-[#0b1929] p-3 text-white"
            />
          </div>
        </section>

        {content.directors.map((director, index) => (
          <section
            key={index}
            className="mt-8 space-y-5 rounded-2xl border border-white/10 bg-white/[0.03] p-6"
          >
            <h2 className="text-xl font-bold text-cyan-300">
              Director {index + 1}
            </h2>

            {director.photo && (
              <img
                src={director.photo}
                alt={director.name}
                className="h-64 w-64 rounded-2xl object-cover object-[center_20%]"
              />
            )}

            <div>
              <label className="mb-2 block text-sm text-white/70">
                Director photograph
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadPhoto(index, file);
                  e.target.value = "";
                }}
                className="block w-full text-sm text-white/70"
              />
              {uploading === index && (
                <p className="mt-2 text-sm text-cyan-300">
                  Uploading photograph...
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm text-white/70">
                Full name
              </label>
              <input
                value={director.name}
                onChange={(e) =>
                  updateDirector(index, "name", e.target.value)
                }
                className="w-full rounded-xl border border-white/10 bg-[#0b1929] p-3 text-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-white/70">
                Position
              </label>
              <input
                value={director.position}
                onChange={(e) =>
                  updateDirector(index, "position", e.target.value)
                }
                className="w-full rounded-xl border border-white/10 bg-[#0b1929] p-3 text-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-white/70">
                Biography
              </label>
              <textarea
                value={director.bio}
                onChange={(e) =>
                  updateDirector(index, "bio", e.target.value)
                }
                rows={5}
                className="w-full rounded-xl border border-white/10 bg-[#0b1929] p-3 text-white"
              />
            </div>
          </section>
        ))}

        {message && (
          <p className="mt-6 rounded-xl border border-white/10 bg-white/[0.05] p-4 text-sm">
            {message}
          </p>
        )}

        <button
          onClick={saveContent}
          disabled={saving || uploading !== null}
          className="mt-8 rounded-full bg-cyan-300 px-8 py-4 font-bold text-[#07111f] transition hover:bg-cyan-200 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Directors Page"}
        </button>
      </div>
    </main>
  );
}
