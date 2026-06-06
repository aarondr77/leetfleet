import Link from "next/link";
import ProblemList from "@/components/ProblemList";
import { getAllProblems } from "@/lib/problems/parser";

export default async function HomePage() {
  const problems = await getAllProblems();

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-100">LeetFleet</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Practice problems with snapshot-based AI tutoring
          </p>
        </div>
        <Link
          href="/handbook"
          className="rounded bg-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-700"
        >
          Handbook
        </Link>
      </header>
      <ProblemList problems={problems} />
    </main>
  );
}
