
"use client";

import { useEffect, useState } from "react";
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

export default function DirectorsPage() {
  const [content, setContent] =
    useState<DirectorsContent>(defaultContent);

  useEffect(() => {
    async function loadContent() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("website_page_revisions")
        .select("content")
        .eq("page_slug", "directors")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!error && data?.content) {
        setContent({
          ...defaultContent,
          ...(data.content as Partial<DirectorsContent>),
        });
      }
    }

    loadContent();
  }, []);

  return (
    <main className="min-h-screen bg-[#07111f] text-white">
      <section className="px-6 py-24 text-center sm:px-10 lg:px-20">
        <div className="mx-auto max-w-5xl">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.25em] text-cyan-300">
            Leadership • Protocol Kenya
          </p>

          <h1 className="text-5xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl">
            {content.heading}
            <span className="block text-cyan-300">
              {content.highlight}
            </span>
          </h1>

          <p className="mx-auto mt-8 max-w-2xl text-lg leading-8 text-white/65">
            {content.description}
          </p>
        </div>
      </section>

      <section className="border-t border-white/10 px-6 py-20 sm:px-10 lg:px-20">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2">
          {content.directors.map((director, index) => (
            <article
              key={director.name}
              className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03]"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#142438]">
                {director.photo ? (
                  <img
                    src={director.photo}
                    alt={director.name}
                    className="h-full w-full object-cover object-[center_20%]"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-6xl font-bold text-cyan-300/50">
                    {director.name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")}
                  </div>
                )}
              </div>

              <div className="p-8 sm:p-10">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">
                  Director {String(index + 1).padStart(2, "0")}
                </p>

                <h2 className="mt-4 text-3xl font-bold">
                  {director.name}
                </h2>

                <p className="mt-2 font-semibold text-white/50">
                  {director.position}
                </p>

                <p className="mt-6 leading-8 text-white/65">
                  {director.bio}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
