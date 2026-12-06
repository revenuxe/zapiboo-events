import { permanentRedirect, notFound } from "next/navigation";
import { celebrationPages } from "@/lib/celebration-pages";
export default async function Page({ params }: { params: Promise<{ service: string }> }) {
  const { service } = await params;
  if (!celebrationPages.some((c) => c.id === service)) notFound();
  permanentRedirect("/bangalore/" + service);
}
