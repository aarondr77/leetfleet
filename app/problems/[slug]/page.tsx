import { notFound } from "next/navigation";
import ProblemWorkspace from "@/components/ProblemWorkspace";
import { getAllProblems, getProblemBySlug } from "@/lib/problems/parser";

export async function generateStaticParams() {
  const problems = await getAllProblems();
  return problems.map((p) => ({ slug: p.slug }));
}

export default async function ProblemPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const problem = await getProblemBySlug(slug);

  if (!problem) {
    notFound();
  }

  return <ProblemWorkspace problem={problem} />;
}
