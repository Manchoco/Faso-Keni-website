import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import NewsForm from "../NewsForm";
import { saveNews } from "../actions";

export default async function Nouvelle() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/actualites" className="back">← Actualités</Link>
      <h1 style={{ marginTop: 16 }}>Nouvelle actualité</h1>
      <NewsForm action={saveNews.bind(null, null)} initial={{ title: "", excerpt: "", body: "", coverAlt: "", status: "draft", publishedAt: "", coverUrl: null }} />
    </>
  );
}
