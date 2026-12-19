
"use client";

import { useEffect, useState } from "react";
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

export default function FeedbackPage() {
  const [content, setContent] =
    useState<FeedbackContent>(defaultContent);

  useEffect(() => {
    async function loadContent() {
      const supabase = createClient();

      const { data } = await supabase
        .from("website_page_revisions")
        .select("content")
        .eq("page_slug", "feedback")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data?.content) {
        setContent({
          ...defaultContent,
          ...data.content,
        });
      }
    }

    loadContent();
  }, []);

  return (
    <main className="min-h-screen bg-[#07111f] text-white">

      {/* HERO SECTION */}
      <section className="px-6 pt-28 pb-16 text-center">
        <p className="text-cyan-400 uppercase tracking-[0.3em] text-sm font-bold mb-4">
          {content.heroLabel}
        </p>

        <h1 className="text-4xl md:text-6xl font-bold mb-6">
          {content.heroTitle}
          <span className="text-cyan-400 block">
            {content.heroHighlight}
          </span>
        </h1>

        <p className="max-w-2xl mx-auto text-white/70 leading-8">
          {content.heroDescription}
        </p>
      </section>

      {/* TESTIMONIALS */}
      <section className="max-w-6xl mx-auto px-6 py-16">

        <div className="text-center mb-12">
          <p className="text-cyan-400 text-sm tracking-widest uppercase mb-3">
            {content.testimonialLabel}
          </p>

          <h2 className="text-3xl md:text-4xl font-bold">
            {content.testimonialTitle}
          </h2>

          <p className="text-white/60 mt-4">
            {content.testimonialDescription}
          </p>
        </div>

        {content.testimonials.length === 0 ? (
          <div className="border border-cyan-400/20 bg-white/[0.03] rounded-3xl p-10 md:p-16 text-center">
            <div className="text-5xl text-cyan-400 mb-6">
              “
            </div>

            <h3 className="text-xl font-semibold mb-4">
              {content.emptyTitle}
            </h3>

            <p className="text-white/60 max-w-xl mx-auto leading-8">
              {content.emptyDescription}
            </p>

            <p className="text-cyan-400 text-sm mt-6">
              {content.emptyMessage}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {content.testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="border border-cyan-400/20 bg-white/[0.03] rounded-3xl p-8"
              >
                <div className="text-5xl text-cyan-400 mb-4">
                  “
                </div>

                <p className="text-white/80 leading-8">
                  {testimonial.quote}
                </p>

                <div className="mt-6 border-t border-white/10 pt-5">
                  <p className="font-bold text-white">
                    {testimonial.clientName}
                  </p>
                  <p className="text-sm text-cyan-400 mt-1">
                    {testimonial.organisation}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* OUR COMMITMENT */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-2 gap-10 items-center">

          <div>
            <p className="text-cyan-400 uppercase tracking-widest text-sm mb-4">
              {content.commitmentLabel}
            </p>

            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              {content.commitmentTitle}
            </h2>

            <p className="text-white/70 leading-8">
              {content.commitmentDescription}
            </p>

            <p className="text-white/70 leading-8 mt-4">
              {content.commitmentSecondDescription}
            </p>
          </div>

          <div className="rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-cyan-500/10 to-blue-500/5 p-10">
            <h3 className="text-2xl font-bold mb-6">
              {content.feedbackTitle}
            </h3>

            <p className="text-white/70 leading-8 mb-8">
              {content.feedbackDescription}
            </p>

            <a
              href={content.whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block rounded-full bg-cyan-400 text-[#07111f] px-8 py-4 font-bold hover:bg-cyan-300 transition"
            >
              Share Your Feedback →
            </a>
          </div>

        </div>
      </section>

      {/* FOOTER MESSAGE */}
      <section className="text-center px-6 py-16 border-t border-white/10">
        <h2 className="text-2xl md:text-3xl font-bold">
          {content.footerTitle}
        </h2>

        <p className="text-cyan-400 mt-4 tracking-wide">
          {content.footerMessage}
        </p>
      </section>

    </main>
  );
}
