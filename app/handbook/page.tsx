import Link from "next/link";
import HandbookBrowser from "@/components/HandbookBrowser";
import { getDb } from "@/lib/db";
import { handbookEntries } from "@/lib/db/schema";
import { desc } from "drizzle-orm";

export default async function HandbookPage() {
  const db = getDb();
  const rows = await db
    .select()
    .from(handbookEntries)
    .orderBy(desc(handbookEntries.createdAt));

  const entries = rows.map((e) => ({
    id: e.id,
    title: e.title,
    content: e.content,
    categories: JSON.parse(e.categories) as string[],
    sourceProblemSlug: e.sourceProblemSlug,
    sourceFeedbackId: e.sourceFeedbackId,
    createdAt: e.createdAt.toISOString(),
  }));

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <header className="mb-8">
        <Link
          href="/"
          className="text-sm text-zinc-400 hover:text-zinc-200"
        >
          ← Problems
        </Link>
        <h1 className="mt-2 text-3xl font-bold text-zinc-100">
          Personal Handbook
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Frameworks and patterns to memorize, built from your tutoring sessions
        </p>
      </header>
      <HandbookBrowser entries={entries} />
    </main>
  );
}
