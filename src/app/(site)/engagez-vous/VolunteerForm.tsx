"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { submitVolunteer, type VolunteerState } from "./actions";
import { AVAILABILITIES, DOMAINS } from "@/lib/validation";

const initial: VolunteerState = { ok: false };

export default function VolunteerForm() {
  const [state, action, pending] = useActionState(submitVolunteer, initial);
  const [startedAt, setStartedAt] = useState("");
  const statusRef = useRef<HTMLDivElement>(null);
  useEffect(() => setStartedAt(String(Date.now())), []);
  useEffect(() => { if (state.message) statusRef.current?.focus(); }, [state]);

  const e = state.errors ?? {};
  const v = state.values ?? {};
  const err = (k: string) => (e[k] ? { "aria-invalid": true, "aria-describedby": `${k}-err` } : {});

  if (state.ok) {
    return <div ref={statusRef} tabIndex={-1} className="alert alert-ok" role="status">{state.message}</div>;
  }

  return (
    <form key={state.nonce ?? 0} action={action} className="form" noValidate>
      {state.message && <div ref={statusRef} tabIndex={-1} className="alert alert-err" role="alert">{state.message}</div>}
      <div className="hp" aria-hidden="true">
        <label htmlFor="website">Ne pas remplir</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="startedAt" value={startedAt} />

      <div className="form-row">
        <div className="field">
          <label htmlFor="fullName">Nom et prénoms <b>*</b></label>
          <input id="fullName" name="fullName" className="input" autoComplete="name" required maxLength={120} defaultValue={v.fullName} {...err("fullName")} />
          {e.fullName && <span id="fullName-err" className="err">{e.fullName}</span>}
        </div>
        <div className="field">
          <label htmlFor="phone">Téléphone <b>*</b></label>
          <input id="phone" name="phone" className="input" type="tel" inputMode="tel" autoComplete="tel" required maxLength={20} placeholder="07 00 00 00 00" defaultValue={v.phone} {...err("phone")} />
          {e.phone && <span id="phone-err" className="err">{e.phone}</span>}
        </div>
      </div>
      <div className="form-row">
        <div className="field">
          <label htmlFor="email">E-mail</label>
          <input id="email" name="email" className="input" type="email" autoComplete="email" maxLength={160} defaultValue={v.email} {...err("email")} />
          {e.email && <span id="email-err" className="err">{e.email}</span>}
        </div>
        <div className="field">
          <label htmlFor="city">Ville ou commune <b>*</b></label>
          <input id="city" name="city" className="input" autoComplete="address-level2" required maxLength={80} defaultValue={v.city} {...err("city")} />
          {e.city && <span id="city-err" className="err">{e.city}</span>}
        </div>
      </div>
      <div className="form-row">
        <div className="field">
          <label htmlFor="domain">Domaine où vous pouvez aider <b>*</b></label>
          <select id="domain" name="domain" className="select" required defaultValue={v.domain ?? ""} {...err("domain")}>
            <option value="" disabled>Choisir…</option>
            {DOMAINS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          {e.domain && <span id="domain-err" className="err">{e.domain}</span>}
        </div>
        <div className="field">
          <label htmlFor="availability">Disponibilité <b>*</b></label>
          <select id="availability" name="availability" className="select" required defaultValue={v.availability ?? ""} {...err("availability")}>
            <option value="" disabled>Choisir…</option>
            {AVAILABILITIES.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          {e.availability && <span id="availability-err" className="err">{e.availability}</span>}
        </div>
      </div>
      <div className="field">
        <label htmlFor="message">Votre motivation (facultatif)</label>
        <textarea id="message" name="message" className="textarea" maxLength={1000} defaultValue={v.message} {...err("message")} />
        {e.message && <span id="message-err" className="err">{e.message}</span>}
      </div>
      <label className="check">
        <input type="checkbox" name="consent" required {...err("consent")} />
        <span>J&apos;accepte que l&apos;ONG Faso Keni conserve ces informations pour me recontacter au sujet du bénévolat. Elles ne seront jamais transmises à des tiers.</span>
      </label>
      {e.consent && <span id="consent-err" className="err">{e.consent}</span>}
      <div>
        <button className="btn btn-accent" type="submit" disabled={pending || !startedAt}>
          {pending ? "Envoi…" : "Envoyer ma candidature"}
        </button>
      </div>
    </form>
  );
}
