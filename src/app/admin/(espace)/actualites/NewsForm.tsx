"use client";

import { useActionState } from "react";
import type { NewsFormState } from "./actions";

type Initial = { title: string; excerpt: string; body: string; coverAlt: string; status: "draft" | "published"; publishedAt: string; coverUrl: string | null };

export default function NewsForm({ action, initial }: { action: (s: NewsFormState, f: FormData) => Promise<NewsFormState>; initial: Initial }) {
  const [state, formAction, pending] = useActionState(action, {});
  const e = state.errors ?? {};
  // Après une erreur, on réaffiche ce qui a été saisi (React 19 réinitialise le formulaire).
  const v = state.values ? { ...initial, ...state.values, status: state.values.status === "published" ? "published" as const : "draft" as const } : initial;
  return (
    <form key={state.nonce ?? 0} action={formAction} className="form" style={{ maxWidth: 860 }}>
      {state.message && <div className="alert alert-err" role="alert">{state.message}</div>}
      <div className="field">
        <label htmlFor="title">Titre</label>
        <input id="title" name="title" className="input" required maxLength={140} defaultValue={v.title} aria-invalid={!!e.title} />
        {e.title && <span className="err">{e.title}</span>}
      </div>
      <div className="field">
        <label htmlFor="excerpt">Résumé (affiché sur les cartes, 280 caractères max.)</label>
        <textarea id="excerpt" name="excerpt" className="textarea" style={{ minHeight: 90 }} required maxLength={280} defaultValue={v.excerpt} aria-invalid={!!e.excerpt} />
        {e.excerpt && <span className="err">{e.excerpt}</span>}
      </div>
      <div className="field">
        <label htmlFor="body">Contenu</label>
        <textarea id="body" name="body" className="textarea" style={{ minHeight: 320 }} required defaultValue={v.body} aria-invalid={!!e.body} />
        <span className="hint">Astuce : une ligne vide sépare deux paragraphes. **gras**, *italique*, &gt; citation, - liste.</span>
        {e.body && <span className="err">{e.body}</span>}
      </div>
      <div className="form-row">
        <div className="field">
          <label htmlFor="cover">Image de couverture (JPEG, PNG ou WebP, 4 Mo max.)</label>
          <input id="cover" name="cover" type="file" accept="image/jpeg,image/png,image/webp" className="input" />
          {initial.coverUrl && <span className="hint">Une image est déjà en place ; choisissez-en une autre pour la remplacer.</span>}
          {e.cover && <span className="err">{e.cover}</span>}
        </div>
        <div className="field">
          <label htmlFor="coverAlt">Description de l&apos;image (pour l&apos;accessibilité)</label>
          <input id="coverAlt" name="coverAlt" className="input" maxLength={200} defaultValue={v.coverAlt} />
        </div>
      </div>
      <div className="form-row">
        <div className="field">
          <label htmlFor="status">Statut</label>
          <select id="status" name="status" className="select" defaultValue={v.status}>
            <option value="draft">Brouillon (invisible)</option>
            <option value="published">Publiée</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="publishedAt">Date de publication</label>
          <input id="publishedAt" name="publishedAt" type="datetime-local" className="input" defaultValue={v.publishedAt} />
          <span className="hint">Vide = maintenant. Une date future programme la publication.</span>
          {e.publishedAt && <span className="err">{e.publishedAt}</span>}
        </div>
      </div>
      <div><button className="btn btn-accent" disabled={pending}>{pending ? "Enregistrement…" : "Enregistrer"}</button></div>
    </form>
  );
}
