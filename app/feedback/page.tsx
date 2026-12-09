
export default function FeedbackPage() {
  return (
    <main className="min-h-screen bg-[#07111f] text-white">

      {/* HERO SECTION */}
      <section className="px-6 pt-28 pb-16 text-center">
        <p className="text-cyan-400 uppercase tracking-[0.3em] text-sm font-bold mb-4">
          Protocol Kenya • Client Relations
        </p>

        <h1 className="text-4xl md:text-6xl font-bold mb-6">
          Your Experience.
          <span className="text-cyan-400 block">
            Our Commitment.
          </span>
        </h1>

        <p className="max-w-2xl mx-auto text-white/70 leading-8">
          At Protocol Kenya, excellence is measured not
          only by the services we provide, but also by
          the experiences we create.
        </p>
      </section>

      {/* TESTIMONIALS */}
      <section className="max-w-6xl mx-auto px-6 py-16">

        <div className="text-center mb-12">
          <p className="text-cyan-400 text-sm tracking-widest uppercase mb-3">
            Your Voice Matters
          </p>

          <h2 className="text-3xl md:text-4xl font-bold">
            Client Testimonials
          </h2>

          <p className="text-white/60 mt-4">
            Real experiences. Genuine feedback.
            A commitment to excellence.
          </p>
        </div>

        <div className="border border-cyan-400/20 bg-white/[0.03] rounded-3xl p-10 md:p-16 text-center">
          <div className="text-5xl text-cyan-400 mb-6">
            “
          </div>

          <h3 className="text-xl font-semibold mb-4">
            Your Experience Could Inspire Others
          </h3>

          <p className="text-white/60 max-w-xl mx-auto leading-8">
            We look forward to sharing genuine stories
            and testimonials from clients who experience
            the Protocol Kenya standard of service.
          </p>

          <p className="text-cyan-400 text-sm mt-6">
            Client testimonials coming soon.
          </p>
        </div>
      </section>

      {/* OUR COMMITMENT */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-2 gap-10 items-center">

          <div>
            <p className="text-cyan-400 uppercase tracking-widest text-sm mb-4">
              Continuous Improvement
            </p>

            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              We Listen. We Learn.
              We Improve.
            </h2>

            <p className="text-white/70 leading-8">
              We value every client's opinion and recognise
              feedback as an essential part of professional
              growth and service improvement.
            </p>

            <p className="text-white/70 leading-8 mt-4">
              Our commitment is to listen, learn and
              continually improve, ensuring every engagement
              reflects professionalism, hospitality,
              reliability and excellence.
            </p>
          </div>

          <div className="rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-cyan-500/10 to-blue-500/5 p-10">
            <h3 className="text-2xl font-bold mb-6">
              Your Feedback Matters
            </h3>

            <p className="text-white/70 leading-8 mb-8">
              Have you worked with Protocol Kenya?
              We would love to hear about your experience.
              Your feedback helps us serve you better.
            </p>

            <a
              href="https://wa.me/254729325439?text=Hello%20Protocol%20Kenya%2C%20I%20would%20like%20to%20share%20my%20feedback."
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
          Excellence Is A Continuous Journey.
        </h2>

        <p className="text-cyan-400 mt-4 tracking-wide">
          PROTOCOL KENYA • USHERING • PROTOCOL • EVENTS
        </p>
      </section>

    </main>
  );
}
