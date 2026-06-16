import { AuthGate } from "@/components/AuthGate";
import { RecommendationExperience } from "@/features/recommendations/components/RecommendationExperience";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 sm:px-6">
          <span className="text-lg font-bold text-secondary">
            MemberMatch <span className="text-primary">AI</span>
          </span>
          <span className="rounded-pill bg-surface-soft px-3 py-1 text-xs font-semibold text-secondary">
            Demo
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <section className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-secondary sm:text-4xl">
            Find membership benefits that suit you
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-lg text-ink">
            Tell us what you&apos;re looking for in plain English, and we&apos;ll
            match you with relevant benefits, days out, and offers.
          </p>
        </section>

        <AuthGate>
          <RecommendationExperience />
        </AuthGate>
      </main>

      <footer className="mx-auto max-w-3xl px-4 pb-10 sm:px-6">
        <p className="text-center text-sm text-muted">
          MemberMatch AI is a prototype using a fictional benefits catalogue. It
          is not affiliated with any real membership organisation and does not use
          live data.
        </p>
      </footer>
    </div>
  );
}
