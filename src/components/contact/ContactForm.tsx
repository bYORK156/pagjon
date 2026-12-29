"use client";

import { useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

const LOCATION_OPTIONS = [
  "Ngazidja (Grande Comore)",
  "Ndzuwani (Anjouan)",
  "Mwali (Mohéli)",
  "Maore (Mayotte)",
  "Diaspora (France / International)",
] as const;

const SUBJECT_OPTIONS = [
  "Créer ou modifier ma fiche pro",
  "Partenariat librairie / Poste",
  "Commande Boutique officielle",
  "Signaler une erreur",
  "Presse & Institutionnel",
] as const;

export function ContactForm() {
  const [name, setName] = useState("");
  const [island, setIsland] = useState<string>(LOCATION_OPTIONS[0]);
  const [contact, setContact] = useState("");
  const [subject, setSubject] = useState<string>(SUBJECT_OPTIONS[0]);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setName("");
    setContact("");
    setMessage("");
  }

  return (
    <div className="flex flex-col gap-4 rounded-[28px] border-2 border-[#111111] bg-white p-5 shadow-[0_8px_24px_rgba(17,17,17,0.08)] md:p-7">
      <h2 className="text-xl font-semibold text-[#111111] md:text-2xl">
        Envoyer un message
      </h2>

      <form
        id="contact-form"
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-[#111111]">
            Nom complet ou entreprise
          </span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex. Salim Garage / Amina Ali"
            className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base text-[#111111] placeholder:text-muted-gray"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-[#111111]">
            Île ou localisation
          </span>
          <select
            value={island}
            onChange={(e) => setIsland(e.target.value)}
            className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base text-[#111111]"
          >
            {LOCATION_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-[#111111]">
            Téléphone WhatsApp ou email
          </span>
          <input
            type="text"
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="+269 ... ou nom@exemple.km"
            className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base text-[#111111] placeholder:text-muted-gray"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-[#111111]">
            Objet de la demande
          </span>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base text-[#111111]"
          >
            {SUBJECT_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="text-sm font-semibold text-[#111111]">Message</span>
          <textarea
            rows={5}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Expliquez-nous votre besoin en quelques mots..."
            className="rounded-2xl border border-outline-variant bg-surface-canvas p-4 text-base text-[#111111] placeholder:text-muted-gray"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
          <button
            type="submit"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-sun-gold px-6 text-base font-semibold text-charcoal-deep transition-transform hover:scale-[1.01] sm:w-auto"
          >
            <MaterialIcon name="send" className="text-[20px]" />
            <span>Envoyer le message</span>
          </button>
          <span className="text-sm text-surface-variant-text">
            Réponse moyenne sous 2h ouvrées
          </span>
        </div>

        {submitted ? (
          <p
            role="status"
            className="rounded-2xl bg-sun-gold-soft px-4 py-3 text-sm font-semibold text-charcoal-deep sm:col-span-2"
          >
            Message bien reçu ! L&apos;équipe Pajkom Comores vous répond sous 2h
            ouvrées.
          </p>
        ) : null}
      </form>
    </div>
  );
}
