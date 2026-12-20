
"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Photo = {
  id: string;
  title: string;
  category: string;
  image_path: string;
  created_at: string;
};

const categories = [
  "All",
  "Hospitality",
  "Guest Reception",
  "Crowd Control",
  "Corporate Events",
  "Special Events",
  "Protocol & VIP Services",
];

export default function GalleryPage() {
  const supabase = useMemo(() => createClient(), []);

  const [photos, setPhotos] = useState<Photo[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    async function loadGallery() {
      const { data, error } = await supabase
        .from("gallery_photos")
        .select("id, title, category, image_path, created_at")
        .eq("is_published", true)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Gallery error:", error.message);
      } else {
        setPhotos(data || []);
      }

      setLoading(false);
    }

    loadGallery();
  }, [supabase]);

  const filteredPhotos =
    selectedCategory === "All"
      ? photos
      : photos.filter(
          (photo) => photo.category === selectedCategory
        );

  function getImageUrl(imagePath: string) {
    return supabase.storage
      .from("gallery")
      .getPublicUrl(imagePath).data.publicUrl;
  }

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-[#101827]">

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#07111f] px-6 py-24 text-center text-white md:py-32">

        <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="absolute -bottom-40 -right-20 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />

        <div className="relative mx-auto max-w-4xl">

          <p className="mb-5 text-xs font-bold uppercase tracking-[0.35em] text-blue-300 md:text-sm">
            Protocol Kenya Ltd
          </p>

          <h1 className="text-4xl font-extrabold tracking-tight md:text-6xl">
            Our Gallery
            <span className="mt-2 block text-blue-400">
              Moments. People. Experiences.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-slate-300 md:text-lg">
            Explore moments that reflect our commitment to
            professional ushering, hospitality, protocol and
            exceptional event experiences.
          </p>

          <div className="mx-auto mt-9 h-1 w-20 rounded-full bg-blue-500" />

        </div>
      </section>

      {/* GALLERY CONTENT */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">

        <div className="mb-10 text-center">

          <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-blue-700">
            Our Work in Pictures
          </p>

          <h2 className="text-3xl font-bold tracking-tight text-[#07111f] md:text-4xl">
            Explore Our Experiences
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-slate-600">
            A collection of our professional services and
            memorable event experiences.
          </p>

        </div>

        {/* CATEGORY FILTERS */}
        {!loading && photos.length > 0 && (
          <div className="mb-12 flex flex-wrap justify-center gap-3">

            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                aria-pressed={selectedCategory === category}
                className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition duration-300 ${
                  selectedCategory === category
                    ? "border-blue-700 bg-blue-700 text-white shadow-lg shadow-blue-700/20"
                    : "border-slate-200 bg-white text-slate-700 hover:border-blue-500 hover:text-blue-700"
                }`}
              >
                {category}
              </button>
            ))}

          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="py-24 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-700" />
            <p className="mt-5 text-sm font-medium text-slate-500">
              Loading our gallery...
            </p>
          </div>
        )}

        {/* NO PHOTOS */}
        {!loading && photos.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-20 text-center shadow-sm">

            <h3 className="text-2xl font-bold text-[#07111f]">
              Our Gallery Is Growing
            </h3>

            <p className="mx-auto mt-4 max-w-lg leading-7 text-slate-500">
              We are preparing more moments and experiences
              to share with you. Please check back soon.
            </p>

          </div>
        )}

        {/* PHOTO GRID */}
        {!loading && photos.length > 0 && (
          <>
            {filteredPhotos.length === 0 ? (
              <div className="py-20 text-center">
                <p className="text-lg font-semibold text-slate-700">
                  No photos in this category yet.
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedCategory("All")}
                  className="mt-4 font-semibold text-blue-700 hover:underline"
                >
                  View all photos
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">

                {filteredPhotos.map((photo) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setSelectedPhoto(photo)}
                    className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl"
                  >

                    <div className="relative h-72 overflow-hidden bg-slate-100">

                      <img
                        src={getImageUrl(photo.image_path)}
                        alt={photo.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-[#07111f]/50 via-transparent to-transparent opacity-70 transition group-hover:opacity-100" />

                      <span className="absolute bottom-4 left-4 rounded-full border border-white/30 bg-[#07111f]/80 px-4 py-2 text-xs font-semibold text-white backdrop-blur">
                        View Photo
                      </span>

                    </div>

                    <div className="p-6">

                      <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
                        {photo.category}
                      </p>

                      <h3 className="text-lg font-bold text-[#07111f] transition group-hover:text-blue-700">
                        {photo.title}
                      </h3>

                      <div className="mt-5 h-0.5 w-10 rounded-full bg-blue-600 transition-all duration-300 group-hover:w-20" />

                    </div>

                  </button>
                ))}

              </div>
            )}
          </>
        )}

      </section>

      {/* FULL-SCREEN IMAGE VIEWER */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#030914]/95 p-4 backdrop-blur-sm"
          onClick={() => setSelectedPhoto(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Gallery photo viewer"
        >

          <button
            type="button"
            onClick={() => setSelectedPhoto(null)}
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/10 text-3xl text-white transition hover:bg-blue-600"
            aria-label="Close image"
          >
            &times;
          </button>

          <div
            className="flex max-h-[90vh] w-full max-w-5xl flex-col items-center"
            onClick={(event) => event.stopPropagation()}
          >

            <img
              src={getImageUrl(selectedPhoto.image_path)}
              alt={selectedPhoto.title}
              className="max-h-[78vh] max-w-full rounded-xl object-contain shadow-2xl"
            />

            <div className="mt-5 text-center">

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-300">
                {selectedPhoto.category}
              </p>

              <h3 className="mt-2 text-xl font-bold text-white md:text-2xl">
                {selectedPhoto.title}
              </h3>

            </div>

          </div>

        </div>
      )}

    </main>
  );
}
