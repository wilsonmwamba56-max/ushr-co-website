
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type AboutContent = {
  introLabel: string;
  heading: string;
  headingHighlight: string;
  description: string;
  photo: string;
  photoCaption: string;
  missionTitle: string;
  missionDescription: string;
  visionTitle: string;
  visionDescription: string;
  values: {
    title: string;
    description: string;
  }[];
};

const defaultAboutContent: AboutContent = {
  introLabel: "ABOUT PROTOCOL KENYA",
  heading: "More than an event.",
  headingHighlight: "An experience.",
  description:
    "Protocol Kenya specializes in professional ushering, protocol and hospitality services. We believe every event deserves exceptional coordination, warm hospitality and a lasting impression.",
  photo: "/images/about-team.png",
  photoCaption: "Excellence in Every Experience.",
  missionTitle: "Creating exceptional experiences.",
  missionDescription:
    "To provide professional, reliable and welcoming ushering, protocol and hospitality services that enhance every event.",
  visionTitle: "Setting the standard.",
  visionDescription:
    "To become a trusted name in ushering, protocol and event hospitality throughout Kenya and beyond.",
  values: [
    {
      title: "Professionalism",
      description: "A polished, dependable approach to every event.",
    },
    {
      title: "Hospitality",
      description: "Making every guest feel welcome and valued.",
    },
    {
      title: "Excellence",
      description: "Careful attention to detail from start to finish.",
    },
    {
      title: "Coordination",
      description: "Creating smooth and organized guest experiences.",
    },
  ],
};

export default function AboutEditorPage() {
  const router = useRouter();
  const supabase = createClient();

  const [content, setContent] =
    useState<AboutContent>(defaultAboutContent);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
        .eq("page_slug", "about")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data?.content) {
        setContent({
          ...defaultAboutContent,
          ...(data.content as Partial<AboutContent>),
        });
      }

      setLoading(false);
    }

    loadContent();
  }, [router]);

  function updateField<K extends keyof AboutContent>(
    field: K,
    value: AboutContent[K]
  ) {
    setContent((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function updateValue(
    index: number,
    field: "title" | "description",
    value: string
  ) {
    setContent((previous) => ({
      ...previous,
      values: previous.values.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  }

  async function uploadPhoto(file: File) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setMessage("Please log in again.");
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setMessage("Image must be 8 MB or smaller.");
      return;
    }

    const extension = file.name.split(".").pop() || "jpg";
    const path = `${user.id}/about/${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from("website-assets")
      .upload(path, file, {
        upsert: false,
        contentType: file.type,
      });

    if (error) {
      setMessage(error.message);
      return;
    }

    const { data } = supabase.storage
      .from("website-assets")
      .getPublicUrl(path);

    updateField("photo", data.publicUrl);
    setMessage("Photo uploaded. Save your revision to keep this change.");
  }

  async function saveContent() {
    setSaving(true);
    setMessage("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setMessage("Please log in again.");
      setSaving(false);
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
        page_slug: "about",
        content,
        status: isAdmin ? "published" : "pending",
        created_by: user.id,
        reviewed_by: isAdmin ? user.id : null,
        reviewed_at: isAdmin ? new Date().toISOString() : null,
      });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage(
        isAdmin
          ? "About page revision published successfully."
          : "Your changes have been submitted for admin approval."
      );
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#07111f] p-8 text-white">
        Loading About editor...
      </main>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-[#0b1829] p-3 text-white outline-none focus:border-cyan-400";

  return (
    <main className="min-h-screen bg-[#07111f] px-5 py-12 text-white sm:px-8">
      <div className="mx-auto max-w-4xl">
        <button
          onClick={() => router.push("/admin/website")}
          className="mb-8 text-sm text-cyan-300 hover:text-white"
        >
          ← Back to Website Management
        </button>

        <h1 className="text-3xl font-black sm:text-4xl">
          About Page Editor
        </h1>
        <p className="mt-3 text-white/50">
          Edit your company introduction, mission, vision and values.
        </p>

        <div className="mt-10 space-y-8">
          <section className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6">
            <h2 className="text-xl font-bold text-cyan-300">
              Introduction
            </h2>

            <label className="block text-sm">Small heading</label>
            <input
              className={inputClass}
              value={content.introLabel}
              onChange={(e) => updateField("introLabel", e.target.value)}
            />

            <label className="block text-sm">Main heading</label>
            <input
              className={inputClass}
              value={content.heading}
              onChange={(e) => updateField("heading", e.target.value)}
            />

            <label className="block text-sm">Highlighted heading</label>
            <input
              className={inputClass}
              value={content.headingHighlight}
              onChange={(e) =>
                updateField("headingHighlight", e.target.value)
              }
            />

            <label className="block text-sm">Company description</label>
            <textarea
              className={inputClass}
              rows={5}
              value={content.description}
              onChange={(e) => updateField("description", e.target.value)}
            />
          </section>

          <section className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6">
            <h2 className="text-xl font-bold text-cyan-300">
              About Us Photo
            </h2>

            <label className="block text-sm">Photo caption</label>
            <input
              className={inputClass}
              value={content.photoCaption}
              onChange={(e) => updateField("photoCaption", e.target.value)}
            />

            <label className="block text-sm">Replace photo</label>
            <input
              type="file"
              accept="image/*"
              className="w-full text-sm text-white/70"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) uploadPhoto(file);
              }}
            />

            {content.photo && (
              <img
                src={content.photo}
                alt="About page preview"
                className="mt-4 max-h-72 w-full rounded-xl object-cover"
              />
            )}
          </section>

          <section className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6">
            <h2 className="text-xl font-bold text-cyan-300">
              Our Mission
            </h2>

            <label className="block text-sm">Mission heading</label>
            <input
              className={inputClass}
              value={content.missionTitle}
              onChange={(e) =>
                updateField("missionTitle", e.target.value)
              }
            />

            <label className="block text-sm">Mission description</label>
            <textarea
              className={inputClass}
              rows={4}
              value={content.missionDescription}
              onChange={(e) =>
                updateField("missionDescription", e.target.value)
              }
            />
          </section>

          <section className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6">
            <h2 className="text-xl font-bold text-cyan-300">
              Our Vision
            </h2>

            <label className="block text-sm">Vision heading</label>
            <input
              className={inputClass}
              value={content.visionTitle}
              onChange={(e) => updateField("visionTitle", e.target.value)}
            />

            <label className="block text-sm">Vision description</label>
            <textarea
              className={inputClass}
              rows={4}
              value={content.visionDescription}
              onChange={(e) =>
                updateField("visionDescription", e.target.value)
              }
            />
          </section>

          <section className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6">
            <h2 className="text-xl font-bold text-cyan-300">
              Core Values
            </h2>

            {content.values.map((value, index) => (
              <div
                key={index}
                className="space-y-3 rounded-xl border border-white/10 p-4"
              >
                <label className="block text-sm">
                  Value {index + 1} heading
                </label>
                <input
                  className={inputClass}
                  value={value.title}
                  onChange={(e) =>
                    updateValue(index, "title", e.target.value)
                  }
                />

                <label className="block text-sm">Description</label>
                <textarea
                  className={inputClass}
                  rows={2}
                  value={value.description}
                  onChange={(e) =>
                    updateValue(index, "description", e.target.value)
                  }
                />
              </div>
            ))}
          </section>

          <button
            onClick={saveContent}
            disabled={saving}
            className="w-full rounded-full bg-cyan-300 px-8 py-4 font-black text-[#07111f] transition hover:bg-white disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save About Page Content"}
          </button>

          {message && (
            <p className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-cyan-200">
              {message}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
