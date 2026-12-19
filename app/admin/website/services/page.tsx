
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type ServiceItem = {
  number: string;
  title: string;
  image: string;
  description: string;
};

type ServicesContent = {
  services: ServiceItem[];
};

const defaultServicesContent: ServicesContent = {
  services: [
    {
      number: "01",
      title: "Professional Ushering",
      image: "/images/service-ushering.jpg",
      description: "Professional ushers who welcome, guide and assist guests while maintaining a polished and welcoming event environment.",
    },
    {
      number: "02",
      title: "Event Protocol",
      image: "/images/service-protocol.jpg",
      description: "Structured protocol support designed to ensure smooth guest movement, dignified arrivals and seamless event coordination.",
    },
    {
      number: "03",
      title: "Corporate Events",
      image: "/images/service-corporate.jpg",
      description: "Refined guest management and front-of-house support for conferences, launches, meetings, corporate functions and official occasions.",
    },
    {
      number: "04",
      title: "Weddings & Celebrations",
      image: "/images/service-weddings.jpg",
      description: "Elegant ushering and guest coordination that allows couples, families and hosts to focus on celebrating their special occasion.",
    },
    {
      number: "05",
      title: "VIP & Guest Management",
      image: "/images/service-vip.jpg",
      description: "Discreet and professional assistance for VIPs, dignitaries, speakers, special guests and priority attendees.",
    },
    {
      number: "06",
      title: "Event Staffing",
      image: "/images/service-staffing.jpg",
      description: "Reliable event personnel selected and prepared according to the scale, style and requirements of your event.",
    },
    {
      number: "07",
      title: "Hospitality",
      image: "/images/service-hospitality.jpg",
      description: "Warm, polished hospitality support for receptions, conferences, corporate functions and special events, ensuring guests feel comfortable, attended to and well looked after throughout the event.",
    },
    {
      number: "08",
      title: "Crowd Control",
      image: "/images/service-crowd.jpg",
      description: "Professional crowd management, guest flow coordination, queue organization and controlled access to ensure safe, orderly and seamless movement throughout events.",
    },
    {
      number: "09",
      title: "Guest Reception",
      image: "/images/service-reception.jpg",
      description: "Warm and professional guest reception services, including welcoming attendees, registration, check-in assistance, guest information and guiding visitors to their designated areas.",
    },
  ],
};

export default function ServicesEditorPage() {
  const router = useRouter();
  const supabase = createClient();

  const [content, setContent] = useState<ServicesContent>(defaultServicesContent);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadContent() {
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

      if (!staff) {
        router.replace("/admin/login");
        return;
      }

      const { data } = await supabase
        .from("website_page_revisions")
        .select("content")
        .eq("page_slug", "services")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data?.content) {
        setContent({
          ...defaultServicesContent,
          ...(data.content as Partial<ServicesContent>),
        });
      }

      setLoading(false);
    }

    loadContent();
  }, [router]);

  function updateService(index: number, field: keyof ServiceItem, value: string) {
    setContent((previous) => ({
      ...previous,
      services: previous.services.map((service, i) =>
        i === index ? { ...service, [field]: value } : service
      ),
    }));
  }

  async function uploadImage(index: number, file: File) {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setMessage("Please log in again.");
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setMessage("Image must be 8 MB or smaller.");
      return;
    }

    const extension = file.name.split(".").pop() || "jpg";
    const path = `${user.id}/services/${crypto.randomUUID()}.${extension}`;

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

    updateService(index, "image", data.publicUrl);
    setMessage("Image uploaded. Save your revision to keep this change.");
  }

  async function saveContent() {
    setSaving(true);
    setMessage("");

    const { data: { user } } = await supabase.auth.getUser();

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
        page_slug: "services",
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
          ? "Services page revision published successfully."
          : "Your changes have been submitted for admin approval."
      );
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#07111f] p-8 text-white">
        Loading Services editor...
      </main>
    );
  }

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
          Services Page Editor
        </h1>

        <p className="mt-3 text-white/50">
          Manage your service titles, descriptions and images.
        </p>

        <div className="mt-10 space-y-8">
          {content.services.map((service, index) => (
            <section
              key={index}
              className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6"
            >
              <h2 className="text-xl font-bold text-cyan-300">
                Service {index + 1}
              </h2>

              <label className="block text-sm">Service number</label>
              <input
                className="w-full rounded-xl border border-white/10 bg-[#0b1829] p-3 text-white"
                value={service.number}
                onChange={(e) => updateService(index, "number", e.target.value)}
              />

              <label className="block text-sm">Service title</label>
              <input
                className="w-full rounded-xl border border-white/10 bg-[#0b1829] p-3 text-white"
                value={service.title}
                onChange={(e) => updateService(index, "title", e.target.value)}
              />

              <label className="block text-sm">Description</label>
              <textarea
                rows={4}
                className="w-full rounded-xl border border-white/10 bg-[#0b1829] p-3 text-white"
                value={service.description}
                onChange={(e) => updateService(index, "description", e.target.value)}
              />

              <label className="block text-sm">Replace service image</label>
              <input
                type="file"
                accept="image/*"
                className="w-full text-sm text-white/70"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadImage(index, file);
                }}
              />

              <img
                src={service.image}
                alt={service.title}
                className="mt-3 max-h-64 w-full rounded-xl object-cover"
              />
            </section>
          ))}

          <button
            onClick={saveContent}
            disabled={saving}
            className="w-full rounded-full bg-cyan-300 px-8 py-4 font-black text-[#07111f] hover:bg-white disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Services Page Content"}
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
