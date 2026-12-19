
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Revision = {
  id: string;
  page_slug: string;
  status: string;
  created_at: string;
  created_by: string | null;
};

const pages = [
  { slug: "home", name: "Home", description: "Homepage content and images", icon: "🏠" },
  { slug: "about", name: "About", description: "Company profile, mission and vision", icon: "🏢" },
  { slug: "services", name: "Services", description: "Services and descriptions", icon: "⭐" },
  { slug: "experience", name: "Experience", description: "Event categories and experiences", icon: "🎯" },
  { slug: "directors", name: "Directors", description: "Director profiles and photographs", icon: "👥" },
  { slug: "feedback", name: "Feedback", description: "Testimonials and feedback content", icon: "💬" },
  { slug: "contact", name: "Contact", description: "Contact details and images", icon: "📞" },
];

export default function WebsiteDashboard() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [message, setMessage] = useState("");
  const [processing, setProcessing] = useState("");

  async function loadDashboard() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/admin/login");
      return;
    }

    const { data: staff, error: staffError } = await supabase
      .from("gallery_staff")
      .select("role")
      .eq("user_id", user.id)
      .maybeSingle();

    if (staffError || !staff || !["admin", "staff"].includes(staff.role)) {
      await supabase.auth.signOut();
      router.replace("/admin/login");
      return;
    }

    setEmail(user.email || "");
    setRole(staff.role);

    const { data, error } = await supabase
      .from("website_page_revisions")
      .select("id, page_slug, status, created_at, created_by")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Could not load website revisions: " + error.message);
    } else {
      setRevisions(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function reviewRevision(id: string, status: "published" | "rejected") {
    setProcessing(id);
    setMessage("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/admin/login");
      return;
    }

    const { error } = await supabase
      .from("website_page_revisions")
      .update({
        status,
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      setMessage("Could not update revision: " + error.message);
    } else {
      setMessage(
        status === "published"
          ? "Content approved successfully."
          : "Content rejected."
      );
      await loadDashboard();
    }

    setProcessing("");
  }

  async function signOut() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        Checking your access...
      </main>
    );
  }

  const pendingRevisions = revisions.filter(
    (revision) => revision.status === "pending"
  );

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-7xl">

        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-cyan-700">
              Protocol Kenya
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
              Website Management
            </h1>
            <p className="mt-2 text-slate-600">
              Manage your company website from one place.
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Signed in as: {email}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full bg-cyan-100 px-4 py-2 text-sm font-semibold capitalize text-cyan-800">
              {role}
            </span>
            <button
              onClick={signOut}
              className="rounded-lg bg-slate-900 px-5 py-3 font-semibold text-white hover:bg-slate-700"
            >
              Sign Out
            </button>
          </div>
        </header>

        {message && (
          <div className="mb-6 rounded-xl bg-white p-4 text-sm font-medium text-slate-700">
            {message}
          </div>
        )}

        <section className="mb-10 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Website pages</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {pages.length}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Pending approvals</p>
            <p className="mt-2 text-3xl font-bold text-amber-600">
              {pendingRevisions.length}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Your access</p>
            <p className="mt-2 text-2xl font-bold capitalize text-slate-900">
              {role}
            </p>
          </div>
        </section>

        <section className="mb-10">
          <div className="mb-5">
            <h2 className="text-2xl font-bold text-slate-900">
              Website Pages
            </h2>
            <p className="mt-1 text-slate-600">
              Choose the page you want to manage.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pages.map((page) => (
              <article
                key={page.slug}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="text-3xl">{page.icon}</div>
                <h3 className="mt-4 text-xl font-bold text-slate-900">
                  {page.name}
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  {page.description}
                </p>
                <p className="mt-5 rounded-lg bg-slate-100 px-4 py-3 text-center text-sm font-semibold text-slate-500">
                  Editor coming next
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="mb-10 rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Gallery Manager
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Your existing photo upload and publishing system.
              </p>
            </div>

            <button
              onClick={() => router.push("/admin/gallery")}
              className="rounded-lg bg-slate-900 px-5 py-3 font-semibold text-white hover:bg-slate-700"
            >
              Open Gallery Manager
            </button>
          </div>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-slate-900">
            Content Approval Centre
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Review changes submitted by your team.
          </p>

          {pendingRevisions.length === 0 ? (
            <div className="mt-5 rounded-xl bg-slate-50 p-6 text-center text-slate-500">
              No content changes are waiting for approval.
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {pendingRevisions.map((revision) => (
                <div
                  key={revision.id}
                  className="rounded-xl border border-slate-200 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-bold capitalize text-slate-900">
                        {revision.page_slug} page
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Submitted:{" "}
                        {new Date(revision.created_at).toLocaleString()}
                      </p>
                    </div>

                    <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">
                      Awaiting approval
                    </span>
                  </div>

                  {role === "admin" && (
                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        disabled={processing === revision.id}
                        onClick={() =>
                          reviewRevision(revision.id, "published")
                        }
                        className="rounded-lg bg-green-600 px-5 py-2 font-semibold text-white disabled:opacity-50"
                      >
                        Approve
                      </button>

                      <button
                        disabled={processing === revision.id}
                        onClick={() =>
                          reviewRevision(revision.id, "rejected")
                        }
                        className="rounded-lg bg-red-600 px-5 py-2 font-semibold text-white disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
