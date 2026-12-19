
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type ExperienceItem = {
  number: string;
  title: string;
  text: string;
};

type ExperienceContent = {
  heroLabel: string;
  heroTitle: string;
  heroHighlight: string;
  heroDescription: string;
  sectionLabel: string;
  sectionTitle: string;
  sectionHighlight: string;
  experiences: ExperienceItem[];
  approachLabel: string;
  approachTitle: string;
  approachDescription: string;
  ctaLabel: string;
  ctaTitle: string;
  ctaButton: string;
};

const defaultExperienceContent: ExperienceContent = {
  heroLabel: "Protocol Kenya • Experience",
  heroTitle: "Every event deserves",
  heroHighlight: "a remarkable welcome.",
  heroDescription:
    "From intimate celebrations to large-scale corporate occasions, Protocol Kenya brings professionalism, preparation and presence to every guest interaction.",
  sectionLabel: "Where We Serve",
  sectionTitle: "Different occasions.",
  sectionHighlight: "One standard of excellence.",
  experiences: [
    {
      number: "01",
      title: "Corporate Events",
      text: "Professional guest reception, registration support, directional assistance and front-of-house coordination for corporate occasions.",
    },
    {
      number: "02",
      title: "Weddings",
      text: "Elegant guest management and ushering designed to keep wedding celebrations welcoming, organized and memorable.",
    },
    {
      number: "03",
      title: "Conferences",
      text: "Reliable event personnel to support guest arrival, seating, registration, information desks and smooth movement throughout the venue.",
    },
    {
      number: "04",
      title: "VIP & Protocol",
      text: "Discreet and polished support for VIP guests, dignitaries, speakers and special attendees.",
    },
    {
      number: "05",
      title: "Launches & Celebrations",
      text: "Professional event staffing that helps create a strong first impression for launches, celebrations and special occasions.",
    },
    {
      number: "06",
      title: "Private Events",
      text: "Personalized ushering and guest assistance for private functions where attention to detail matters.",
    },
  ],
  approachLabel: "Our Approach",
  approachTitle: "Professional. Prepared. Present.",
  approachDescription:
    "We believe exceptional events are created through preparation, communication and attention to detail. Our team arrives ready, presents professionally and treats every guest with respect.",
  ctaLabel: "Your event. Our presence.",
  ctaTitle: "Let's create an experience your guests will remember.",
  ctaButton: "Plan Your Event",
};

export default function ExperienceEditorPage() {
  const router = useRouter();
  const supabase = createClient();

  const [content, setContent] = useState<ExperienceContent>(
    defaultExperienceContent
  );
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
        .eq("page_slug", "experience")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data?.content) {
        setContent({
          ...defaultExperienceContent,
          ...(data.content as Partial<ExperienceContent>),
        });
      }

      setLoading(false);
    }

    loadContent();
  }, [router, supabase]);

  function updateField(
    field: keyof Omit<ExperienceContent, "experiences">,
    value: string
  ) {
    setContent((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function updateExperience(
    index: number,
    field: keyof ExperienceItem,
    value: string
  ) {
    setContent((current) => ({
      ...current,
      experiences: current.experiences.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      ),
    }));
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
        page_slug: "experience",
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
          ? "Experience page published successfully."
          : "Your changes have been submitted for admin approval."
      );
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#07111f] p-8 text-white">
        Loading Experience editor...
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
          Experience Page Editor
        </h1>

        <p className="mt-3 text-white/60">
          Edit the headings, descriptions and experience cards displayed on
          your public Experience page.
        </p>

        <div className="mt-10 space-y-10">
          <section className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-xl font-bold text-cyan-300">Hero Section</h2>

            {([
              ["heroLabel", "Small heading"],
              ["heroTitle", "Main heading"],
              ["heroHighlight", "Highlighted heading"],
              ["heroDescription", "Description"],
            ] as const).map(([field, label]) => (
              <div key={field}>
                <label className="mb-2 block text-sm text-white/70">
                  {label}
                </label>
                {field === "heroDescription" ? (
                  <textarea
                    value={content[field]}
                    onChange={(e) => updateField(field, e.target.value)}
                    rows={4}
                    className="w-full rounded-xl border border-white/10 bg-[#0b1929] p-3 text-white"
                  />
                ) : (
                  <input
                    value={content[field]}
                    onChange={(e) => updateField(field, e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#0b1929] p-3 text-white"
                  />
                )}
              </div>
            ))}
          </section>

          <section className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-xl font-bold text-cyan-300">
              Experience Cards Section
            </h2>

            {([
              ["sectionLabel", "Section label"],
              ["sectionTitle", "Main heading"],
              ["sectionHighlight", "Highlighted heading"],
            ] as const).map(([field, label]) => (
              <div key={field}>
                <label className="mb-2 block text-sm text-white/70">
                  {label}
                </label>
                <input
                  value={content[field]}
                  onChange={(e) => updateField(field, e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0b1929] p-3 text-white"
                />
              </div>
            ))}
          </section>

          {content.experiences.map((experience, index) => (
            <section
              key={index}
              className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.03] p-6"
            >
              <h2 className="text-xl font-bold text-cyan-300">
                Experience {index + 1}
              </h2>

              <div>
                <label className="mb-2 block text-sm text-white/70">
                  Number
                </label>
                <input
                  value={experience.number}
                  onChange={(e) =>
                    updateExperience(index, "number", e.target.value)
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#0b1929] p-3 text-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-white/70">
                  Title
                </label>
                <input
                  value={experience.title}
                  onChange={(e) =>
                    updateExperience(index, "title", e.target.value)
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#0b1929] p-3 text-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-white/70">
                  Description
                </label>
                <textarea
                  value={experience.text}
                  onChange={(e) =>
                    updateExperience(index, "text", e.target.value)
                  }
                  rows={4}
                  className="w-full rounded-xl border border-white/10 bg-[#0b1929] p-3 text-white"
                />
              </div>
            </section>
          ))}

          <section className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-xl font-bold text-cyan-300">Our Approach</h2>

            {([
              ["approachLabel", "Section label"],
              ["approachTitle", "Main heading"],
              ["approachDescription", "Description"],
            ] as const).map(([field, label]) => (
              <div key={field}>
                <label className="mb-2 block text-sm text-white/70">
                  {label}
                </label>
                {field === "approachDescription" ? (
                  <textarea
                    value={content[field]}
                    onChange={(e) => updateField(field, e.target.value)}
                    rows={4}
                    className="w-full rounded-xl border border-white/10 bg-[#0b1929] p-3 text-white"
                  />
                ) : (
                  <input
                    value={content[field]}
                    onChange={(e) => updateField(field, e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#0b1929] p-3 text-white"
                  />
                )}
              </div>
            ))}
          </section>

          <section className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-xl font-bold text-cyan-300">
              Call to Action
            </h2>

            {([
              ["ctaLabel", "Small heading"],
              ["ctaTitle", "Main heading"],
              ["ctaButton", "Button text"],
            ] as const).map(([field, label]) => (
              <div key={field}>
                <label className="mb-2 block text-sm text-white/70">
                  {label}
                </label>
                <input
                  value={content[field]}
                  onChange={(e) => updateField(field, e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0b1929] p-3 text-white"
                />
              </div>
            ))}
          </section>
        </div>

        {message && (
          <p className="mt-6 rounded-xl border border-white/10 bg-white/[0.05] p-4 text-sm">
            {message}
          </p>
        )}

        <button
          onClick={saveContent}
          disabled={saving}
          className="mt-8 rounded-full bg-cyan-300 px-8 py-4 font-bold text-[#07111f] transition hover:bg-cyan-200 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Experience Page"}
        </button>
      </div>
    </main>
  );
}
