
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Photo = {
  id: string;
  title: string;
  category: string;
  image_path: string;
  created_at: string;
};

export default function GalleryPage() {
  const supabase = createClient();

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
  }, []);

   const categories = [
  "All",
  "Hospitality",
  "Guest Reception",
  "Crowd Control",
  "Corporate Events",
  "Special Events",
  "Protocol & VIP Services",
];

  const filteredPhotos =
    selectedCategory === "All"
      ? photos
      : photos.filter(
          (photo) => photo.category === selectedCategory
        );

  return (
    <main className="min-h-screen bg-white text-gray-900">
      <section className="bg-slate-950 px-6 py-20 text-center text-white">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-amber-400">
          Protocol Kenya Ltd
        </p>

        <h1 className="text-4xl font-bold md:text-6xl">
          Our Gallery
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-gray-300">
          A glimpse into our events, experiences and professional
          protocol services.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14">
        {loading ? (
          <p className="py-16 text-center">Loading our gallery...</p>
        ) : photos.length === 0 ? (
          <p className="py-16 text-center text-gray-500">
            Our gallery is being updated. Please check back soon.
          </p>
        ) : (
          <>
            <div className="mb-10 flex flex-wrap justify-center gap-3">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-5 py-2 text-sm font-medium transition ${
                    selectedCategory === category
                      ? "bg-amber-500 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {filteredPhotos.map((photo) => {
                const imageUrl = supabase.storage
                  .from("gallery")
                  .getPublicUrl(photo.image_path).data.publicUrl;

                return (
                  <article
  key={photo.id}
  onClick={() => setSelectedPhoto(photo)}
  className="cursor-pointer overflow-hidden rounded-xl bg-white shadow-md transition hover:-translate-y-1 hover:shadow-xl"
>
                    <img
                      src={imageUrl}
                      alt={photo.title}
                      className="h-72 w-full object-cover"
                    />

                    <div className="p-5">
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-amber-600">
                        {photo.category}
                      </p>

                      <h2 className="text-lg font-bold">
                        {photo.title}
                      </h2>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>
      {selectedPhoto && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4"
    onClick={() => setSelectedPhoto(null)}
  >
    <button
      onClick={() => setSelectedPhoto(null)}
      className="absolute right-6 top-6 text-4xl text-white"
      aria-label="Close image"
    >
      &times;
    </button>

    <img
      src={
        supabase.storage
          .from("gallery")
          .getPublicUrl(selectedPhoto.image_path).data.publicUrl
      }
      alt={selectedPhoto.title}
      className="max-h-[85vh] max-w-full rounded-lg object-contain"
      onClick={(event) => event.stopPropagation()}
    />

    <p className="absolute bottom-5 text-center text-white">
      {selectedPhoto.title}
    </p>
  </div>
)}
    </main>
  );
}
