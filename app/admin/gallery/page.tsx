
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Photo = {
  id: string;
  title: string;
  category: string;
  image_path: string;
  created_at: string;
  is_published: boolean;
};

export default function GalleryDashboard() {
  const router = useRouter();
  const supabase = createClient();

  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Corporate Events");
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");

  async function loadPhotos() {
    const { data, error } = await supabase
      .from("gallery_photos")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Could not load gallery pictures.");
      return;
    }
console.log("Gallery photos:", data);
    setPhotos(data || []);
  }

  useEffect(() => {
    let active = true;

    async function checkAccess() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/admin/login");
        return;
      }

      const { data: staff } = await supabase
        .from("gallery_staff")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();
        console.log("Logged in user:", user.id, user.email);
console.log("Staff record:", staff);

      if (!staff) {
        await supabase.auth.signOut();
        router.replace("/admin/login");
        return;
      }

      if (active) {
        setEmail(user.email || "");
        await loadPhotos();
        setLoading(false);
      }
    }

    checkAccess();

    return () => {
      active = false;
    };
  }, []);

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (!file) {
      setMessage("Please choose a picture first.");
      return;
    }

    if (!file.type.startsWith("image/")) {
      setMessage("Please select an image file.");
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setMessage("Please choose an image smaller than 8 MB.");
      return;
    }

    setUploading(true);

    const { data: { session } } = await supabase.auth.getSession();
if (!session) {
  router.replace("/admin/login");
  return;
}
setEmail(session.user.email || "");

    const extension = file.name.split(".").pop() || "jpg";
    const path = `${session.user.id}/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("gallery")
      .upload(path, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      setMessage("Image upload failed: " + uploadError.message);
      setUploading(false);
      return;
    }

    const { error: insertError } = await supabase
      .from("gallery_photos")
      .insert({
  title,
  category,
  image_path: path,
  created_by: session.user.id,
  is_published: false,
});
    if (insertError) {
      await supabase.storage.from("gallery").remove([path]);
      setMessage("Image record could not be saved: " + insertError.message);
      setUploading(false);
      return;
    }

    setTitle("");
    setFile(null);
    const input = document.getElementById("gallery-file") as HTMLInputElement;
    if (input) input.value = "";

    setMessage("Picture uploaded successfully!");
    await loadPhotos();
    setUploading(false);
  }

async function togglePublish(photo: Photo) {
  setMessage("");

  const newStatus = !photo.is_published;

  const { error } = await supabase
    .from("gallery_photos")
    .update({ is_published: newStatus })
    .eq("id", photo.id);

  if (error) {
    setMessage("Could not update publishing status: " + error.message);
    return;
  }

  setPhotos((currentPhotos) =>
    currentPhotos.map((item) =>
      item.id === photo.id
        ? { ...item, is_published: newStatus }
        : item
    )
  );

  setMessage(
    newStatus
      ? "Photo published successfully!"
      : "Photo unpublished successfully!"
  );
}

  async function deletePhoto(photo: Photo) {
    if (!window.confirm(`Delete "${photo.title}" permanently?`)) return;

    setMessage("");

    const { error: storageError } = await supabase.storage
      .from("gallery")
      .remove([photo.image_path]);

    if (storageError) {
      setMessage("Could not delete image: " + storageError.message);
      return;
    }

    const { error: databaseError } = await supabase
      .from("gallery_photos")
      .delete()
      .eq("id", photo.id);

    if (databaseError) {
      setMessage("Image file deleted, but its record could not be removed.");
      await loadPhotos();
      return;
    }

    setMessage("Picture deleted.");
    await loadPhotos();
  }

  async function signOut() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
  }

  function getImageUrl(path: string) {
    return supabase.storage.from("gallery").getPublicUrl(path).data.publicUrl;
  }

  if (loading) {
    return <main className="min-h-screen flex items-center justify-center">
      Checking staff access...
    </main>;
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="max-w-6xl mx-auto">

        <header className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Protocol Kenya Gallery
            </h1>
            <p className="text-slate-600 mt-1">
              Upload and manage your company pictures.
            </p>
            <p className="text-sm text-slate-500 mt-2">
              Signed in as: {email}
            </p>
          </div>

          <button
            onClick={signOut}
            className="rounded-lg bg-slate-900 text-white px-5 py-3"
          >
            Sign Out
          </button>
        </header>

        <section className="bg-white rounded-2xl shadow-sm p-6 mb-8">
          <h2 className="text-xl font-bold mb-5 text-slate-900">
            Add a New Picture
          </h2>

          <form onSubmit={handleUpload} className="space-y-4">
            <div>
              <label className="block font-medium mb-2 text-slate-900">
  Picture title
</label>
              <input
  required
  value={title}
  onChange={(e) => setTitle(e.target.value)}
  placeholder="e.g. Corporate Guest Reception"
  style={{ color: "#0f172a", backgroundColor: "#ffffff" }}
  className="w-full border border-slate-300 rounded-lg p-3 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
/>
              
            </div>

            <div>
              <label className="block font-medium mb-2 text-slate-900">
                Picture category
              </label>
             
<select
  value={category}
  onChange={(e) => setCategory(e.target.value)}
  style={{
    color: "#0f172a",
    backgroundColor: "#ffffff",
    WebkitTextFillColor: "#0f172a",
  }}
  className="block w-full border border-slate-300 rounded-lg p-3"
>
  <option value="Hospitality">Hospitality</option>
  <option value="Guest Reception">Guest Reception</option>
  <option value="Crowd Control">Crowd Control</option>
  <option value="Corporate Events">Corporate Events</option>
  <option value="Special Events">Special Events</option>
  <option value="Protocol & VIP Services">Protocol & VIP Services</option>
</select>

            </div>

            <div>
              <label className="block font-medium mb-2 text-slate-900">
  Choose picture
</label>
              <input
  id="gallery-file"
  type="file"
  accept="image/*"
  required
  onChange={(e) => setFile(e.target.files?.[0] || null)}
  style={{ color: "#0f172a", backgroundColor: "#ffffff" }}
  className="block w-full border border-slate-300 rounded-lg p-3 file:mr-4 file:rounded-md file:border-0 file:bg-blue-700 file:px-4 file:py-2 file:font-semibold file:text-white"
/>
              <p className="text-sm text-slate-500 mt-2">
                Maximum file size: 8 MB.
              </p>
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="bg-blue-700 hover:bg-blue-800 text-white rounded-lg px-6 py-3 font-semibold transition disabled:opacity-50"
            >
              {uploading ? "Uploading..." : "Upload Picture"}
            </button>
          </form>

          {message && (
            <p className="mt-4 text-sm font-medium" aria-live="polite">
              {message}
            </p>
          )}
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 mb-5">
            Uploaded Pictures ({photos.length})
          </h2>
<p className="text-sm text-blue-600 mb-3">
  Photos loaded: {photos.length}
</p>
          {photos.length === 0 ? (
            <div className="bg-white rounded-xl p-8 text-center text-slate-500">
              No pictures uploaded yet.
            </div>
          ) : (

              
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
  {photos.map((photo) => (
    <article
      key={photo.id}
      className="bg-white rounded-xl overflow-hidden shadow-sm"
    >
      <img
        src={getImageUrl(photo.image_path)}
        alt={photo.title}
        className="w-full h-56 object-cover"
      />

      <div className="p-4">
        <h3 className="font-bold text-lg text-slate-900">
  {photo.title}
</h3>
       <p className="text-sm text-slate-600">{photo.category}</p>
        <p className={`mt-3 text-sm font-semibold ${
          photo.is_published ? "text-green-600" : "text-amber-600"
        }`}>
          {photo.is_published ? "Published" : "Draft – Awaiting Approval"}
        </p>

        <button
          onClick={() => togglePublish(photo)}
          className={`mt-3 w-full rounded-lg p-3 font-semibold text-white transition ${
  photo.is_published
    ? "bg-slate-800 hover:bg-slate-900"
    : "bg-blue-700 hover:bg-blue-800"
}`}
        >
          {photo.is_published ? "Unpublish Photo" : "Publish Photo"}
        </button>

        <button
          onClick={() => deletePhoto(photo)}
          className="mt-3 w-full text-red-600 font-semibold"
        >
          Delete Picture
        </button>
      </div>
    </article>
  ))}
</div>
          )}
        </section>

      </div>
    </main>
  );
}
