

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Testimonial = {
  quote: string;
  clientName: string;
  organisation: string;
};

type FeedbackContent = {
  heroLabel: string;
  heroTitle: string;
  heroHighlight: string;
  heroDescription: string;
  testimonialLabel: string;
  testimonialTitle: string;
  testimonialDescription: string;
  testimonials: Testimonial[];
  emptyTitle: string;
  emptyDescription: string;
  emptyMessage: string;
  commitmentLabel: string;
  commitmentTitle: string;
  commitmentDescription: string;
  commitmentSecondDescription: string;
  feedbackTitle: string;
  feedbackDescription: string;
  whatsappLink: string;
  footerTitle: string;
  footerMessage: string;
};

const defaultContent: FeedbackContent = {
  heroLabel: "Protocol Kenya • Client Relations",
  heroTitle: "Your Experience.",
  heroHighlight: "Our Commitment.",
  heroDescription:
    "At Protocol Kenya, excellence is measured not only by the services we provide, but also by the experiences we create.",
  testimonialLabel: "Your Voice Matters",
  testimonialTitle: "Client Testimonials",
  testimonialDescription:
    "Real experiences. Genuine feedback. A commitment to excellence.",
  testimonials: [],
  emptyTitle: "Your Experience Could Inspire Others",
  emptyDescription:
    "We look forward to sharing genuine stories and testimonials from clients who experience the Protocol Kenya standard of service.",
  emptyMessage: "Client testimonials coming soon.",
  commitmentLabel: "Continuous Improvement",
  commitmentTitle: "We Listen. We Learn. We Improve.",
  commitmentDescription:
    "We value every client's opinion and recognise feedback as an essential part of professional growth and service improvement.",
  commitmentSecondDescription:
    "Our commitment is to listen, learn and continually improve, ensuring every engagement reflects professionalism, hospitality, reliability and excellence.",
  feedbackTitle: "Your Feedback Matters",
  feedbackDescription:
    "Have you worked with Protocol Kenya? We would love to hear about your experience. Your feedback helps us serve you better.",
  whatsappLink:
    "https://wa.me/254729325439?text=Hello%20Protocol%20Kenya%2C%20I%20would%20like%20to%20share%20my%20feedback.",
  footerTitle: "Excellence Is A Continuous Journey.",
  footerMessage: "PROTOCOL KENYA • USHERING • PROTOCOL • EVENTS",
};

export default function FeedbackEditorPage() {
  const supabase = createClient();
  const router = useRouter();

  const [content, setContent] =
    useState<FeedbackContent>(defaultContent);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [userId, setUserId] = useState("");

  useEffect(() => {
    async function loadContent() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/admin/login");
        return;
      }

      setUserId(user.id);

      const { data: staff } = await supabase
        .from("gallery_staff")
        .select("role")
        .eq("user_id", user.id)
        .single();

      if (!staff) {
        router.push("/admin/login");
        return;
      }

      const admin = staff.role === "admin";
      setIsAdmin(admin);

      const { data: published } = await supabase
        .from("website_page_revisions")
        .select("content")
        .eq("page_slug", "feedback")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      let loadedContent = published?.content
        ? { ...defaultContent, ...published.content }
        : defaultContent;

      if (!admin) {
        const { data: pending } = await supabase
          .from("website_page_revisions")
          .select("content")
          .eq("page_slug", "feedback")
          .eq("status", "pending")
          .eq("created_by", user.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (pending?.content) {
          loadedContent = {
            ...defaultContent,
            ...pending.content,
          };
        }
      }

      setContent(loadedContent);
      setLoading(false);
    }

    loadContent();
  }, [router]);

  function updateField(
    field: keyof FeedbackContent,
    value: string
  ) {
    setContent((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function updateTestimonial(
    index: number,
    field: keyof Testimonial,
    value: string
  ) {
    setContent((previous) => {
      const testimonials = [...previous.testimonials];
      testimonials[index] = {
        ...testimonials[index],
        [field]: value,
      };

      return { ...previous, testimonials };
    });
  }

  function addTestimonial() {
    setContent((previous) => ({
      ...previous,
      testimonials: [
        ...previous.testimonials,
        {
          quote: "",
          clientName: "",
          organisation: "",
        },
      ],
    }));
  }

  function removeTestimonial(index: number) {
    setContent((previous) => ({
      ...previous,
      testimonials: previous.testimonials.filter(
        (_, i) => i !== index
      ),
    }));
  }

  async function saveContent() {
    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("website_page_revisions")
      .insert({
        page_slug: "feedback",
        content,
        status: isAdmin ? "published" : "pending",
        created_by: userId,
        ...(isAdmin
          ? {
              reviewed_by: userId,
              reviewed_at: new Date().toISOString(),
            }
          : {}),
      });

    if (error) {
      setMessage("Unable to save: " + error.message);
    } else {
      setMessage(
        isAdmin
          ? "Feedback page saved and published successfully."
          : "Your changes have been submitted for admin approval."
      );
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#07111f] p-10 text-white">
        Loading Feedback Editor...
      </main>
    );
  }

  const fields: {
    label: string;
    field: keyof FeedbackContent;
    multiline?: boolean;
  }[] = [
    { label: "Hero Label", field: "heroLabel" },
    { label: "Hero Heading", field: "heroTitle" },
    { label: "Hero Highlight", field: "heroHighlight" },
    { label: "Hero Description", field: "heroDescription", multiline: true },
    { label: "Testimonials Label", field: "testimonialLabel" },
    { label: "Testimonials Heading", field: "testimonialTitle" },
    { label: "Testimonials Description", field: "testimonialDescription", multiline: true },
    { label: "Empty State Heading", field: "emptyTitle" },
    { label: "Empty State Description", field: "emptyDescription", multiline: true },
    { label: "Empty State Message", field: "emptyMessage" },
    { label: "Commitment Label", field: "commitmentLabel" },
    { label: "Commitment Heading", field: "commitmentTitle" },
    { label: "Commitment Description", field: "commitmentDescription", multiline: true },
    { label: "Second Commitment Description", field: "commitmentSecondDescription", multiline: true },
    { label: "Feedback Box Heading", field: "feedbackTitle" },
    { label: "Feedback Box Description", field: "feedbackDescription", multiline: true },
    { label: "WhatsApp Feedback Link", field: "whatsappLink" },
    { label: "Footer Heading", field: "footerTitle" },
    { label: "Footer Message", field: "footerMessage" },
  ];

  return (
    <main className="min-h-screen bg-[#07111f] px-5 py-10 text-white md:px-10">
      <div className="mx-auto max-w-5xl">

        <div className="mb-8">
          <button
            onClick={() => router.push("/admin/website")}
            className="mb-5 text-cyan-400 hover:text-cyan-300"
          >
            ← Back to Website Dashboard
          </button>

          <h1 className="text-3xl font-bold md:text-4xl">
            Feedback Page Editor
          </h1>

          <p className="mt-3 text-white/60">
            Edit the Feedback page content and manage client testimonials.
          </p>
        </div>

        <div className="space-y-8">

          <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
            <h2 className="mb-6 text-xl font-bold text-cyan-400">
              Page Content
            </h2>

            <div className="space-y-5">
              {fields.map((item) => (
                <div key={item.field}>
                  <label className="mb-2 block text-sm font-semibold text-white/80">
                    {item.label}
                  </label>

                  {item.multiline ? (
                    <textarea
                      value={String(content[item.field])}
                      onChange={(e) =>
                        updateField(item.field, e.target.value)
                      }
                      rows={3}
                      className="w-full rounded-xl border border-white/15 bg-[#0b192a] p-3 text-white outline-none focus:border-cyan-400"
                    />
                  ) : (
                    <input
                      value={String(content[item.field])}
                      onChange={(e) =>
                        updateField(item.field, e.target.value)
                      }
                      className="w-full rounded-xl border border-white/15 bg-[#0b192a] p-3 text-white outline-none focus:border-cyan-400"
                    />
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-cyan-400">
                  Client Testimonials
                </h2>
                <p className="mt-2 text-sm text-white/60">
                  Add genuine client feedback when available.
                </p>
              </div>

              <button
                onClick={addTestimonial}
                className="rounded-full bg-cyan-400 px-5 py-3 font-bold text-[#07111f] hover:bg-cyan-300"
              >
                + Add Testimonial
              </button>
            </div>

            {content.testimonials.length === 0 && (
              <p className="rounded-xl bg-white/5 p-5 text-white/60">
                No testimonials added yet. You can add one when a client
                has provided feedback and approved its publication.
              </p>
            )}

            <div className="space-y-6">
              {content.testimonials.map((testimonial, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-white/10 bg-[#0b192a] p-5"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-bold">
                      Testimonial {index + 1}
                    </h3>

                    <button
                      onClick={() => removeTestimonial(index)}
                      className="text-sm text-red-400 hover:text-red-300"
                    >
                      Remove
                    </button>
                  </div>

                  <label className="mb-2 block text-sm text-white/70">
                    Client's Feedback
                  </label>
                  <textarea
                    value={testimonial.quote}
                    onChange={(e) =>
                      updateTestimonial(index, "quote", e.target.value)
                    }
                    rows={4}
                    className="mb-4 w-full rounded-xl border border-white/15 bg-[#07111f] p-3 text-white outline-none focus:border-cyan-400"
                  />

                  <label className="mb-2 block text-sm text-white/70">
                    Client Name
                  </label>
                  <input
                    value={testimonial.clientName}
                    onChange={(e) =>
                      updateTestimonial(index, "clientName", e.target.value)
                    }
                    className="mb-4 w-full rounded-xl border border-white/15 bg-[#07111f] p-3 text-white outline-none focus:border-cyan-400"
                  />

                  <label className="mb-2 block text-sm text-white/70">
                    Organisation
                  </label>
                  <input
                    value={testimonial.organisation}
                    onChange={(e) =>
                      updateTestimonial(index, "organisation", e.target.value)
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#07111f] p-3 text-white outline-none focus:border-cyan-400"
                  />
                </div>
              ))}
            </div>
          </section>

          <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/5 p-6">
            <p className="mb-4 text-sm text-white/70">
              {isAdmin
                ? "As an administrator, saving publishes your changes immediately."
                : "As a staff member, saving submits your changes for administrator approval."}
            </p>

            <button
              onClick={saveContent}
              disabled={saving}
              className="rounded-full bg-cyan-400 px-8 py-4 font-bold text-[#07111f] hover:bg-cyan-300 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Feedback Page"}
            </button>

            {message && (
              <p className="mt-4 text-sm text-cyan-300">
                {message}
              </p>
            )}
          </div>

        </div>
      </div>
    </main>
  );
}
