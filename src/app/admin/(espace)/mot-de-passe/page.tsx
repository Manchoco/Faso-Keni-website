"use client";

import { useActionState } from "react";
import { changePassword, type FormState } from "../../actions";

export default function MotDePasse() {
  const [state, action, pending] = useActionState<FormState, FormData>(changePassword, {});
  return (
    <>
      <h1>Changer le mot de passe</h1>
      <form action={action} className="form" style={{ maxWidth: 460 }}>
        {state.message && <div className={`alert ${state.ok ? "alert-ok" : "alert-err"}`} role="status">{state.message}</div>}
        <div className="field"><label htmlFor="current">Mot de passe actuel</label>
          <input id="current" name="current" type="password" className="input" autoComplete="current-password" required /></div>
        <div className="field"><label htmlFor="next">Nouveau mot de passe (12 caractères minimum)</label>
          <input id="next" name="next" type="password" className="input" autoComplete="new-password" minLength={12} required /></div>
        <div className="field"><label htmlFor="confirm">Confirmer</label>
          <input id="confirm" name="confirm" type="password" className="input" autoComplete="new-password" minLength={12} required /></div>
        <button className="btn btn-accent" disabled={pending}>{pending ? "Enregistrement…" : "Enregistrer"}</button>
      </form>
    </>
  );
}
