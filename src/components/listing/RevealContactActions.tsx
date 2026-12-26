"use client";

import {
  createContext,
  useContext,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { Check, Copy, Eye, Loader2, MessageCircle, Phone } from "lucide-react";
import {
  revealListingContactAction,
  revealSupportWhatsAppAction,
  type RevealedContact,
} from "@/lib/actions/contact";
import { cn } from "@/lib/utils";

function isMobileClient(): boolean {
  if (typeof window === "undefined") return false;
  return (
    /Android|iPhone|iPad|iPod/i.test(window.navigator.userAgent) ||
    window.matchMedia("(pointer: coarse)").matches
  );
}

/**
 * Opens an external WhatsApp URL cleanly in 1 click without triggering popup blockers:
 * - Mobile: top-level navigation (`location.assign`) triggers the native WhatsApp app directly.
 * - Desktop: uses a pre-opened blank tab created synchronously in the click handler.
 */
function navigateToWhatsApp(url: string, preOpenedTab: Window | null) {
  if (preOpenedTab && !preOpenedTab.closed) {
    preOpenedTab.location.href = url;
    return;
  }
  window.location.assign(url);
}

function preOpenDesktopTab(): Window | null {
  if (isMobileClient()) return null;
  const tab = window.open("about:blank", "_blank");
  if (tab) {
    tab.opener = null;
  }
  return tab;
}

// -----------------------------------------------------------------------------
// 1. Standalone 1-click button for listing cards & table rows (/, /explorer)
// -----------------------------------------------------------------------------

interface RevealContactButtonProps {
  listingId: string;
  channel: "whatsapp" | "phone";
  className?: string;
  label?: string;
  iconClassName?: string;
}

export function RevealContactButton({
  listingId,
  channel,
  className,
  label,
  iconClassName,
}: RevealContactButtonProps) {
  const [contact, setContact] = useState<RevealedContact | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    setError(null);

    if (contact) {
      if (channel === "whatsapp" && contact.whatsappUrl) {
        const tab = preOpenDesktopTab();
        navigateToWhatsApp(contact.whatsappUrl, tab);
      } else {
        window.location.assign(contact.telUrl);
      }
      return;
    }

    const preOpenedTab = channel === "whatsapp" ? preOpenDesktopTab() : null;

    startTransition(async () => {
      const result = await revealListingContactAction({ listingId, channel });

      if (!result.success || !result.contact) {
        if (preOpenedTab && !preOpenedTab.closed) preOpenedTab.close();
        setError(result.error ?? "Indisponible.");
        return;
      }

      setContact(result.contact);

      if (channel === "whatsapp" && result.contact.whatsappUrl) {
        navigateToWhatsApp(result.contact.whatsappUrl, preOpenedTab);
      } else {
        if (preOpenedTab && !preOpenedTab.closed) preOpenedTab.close();
        if (isMobileClient()) {
          window.location.assign(result.contact.telUrl);
        }
      }
    });
  }

  // Once revealed for phone channel, render a direct clickable tel: link showing the number
  if (channel === "phone" && contact) {
    return (
      <a
        href={contact.telUrl}
        className={cn(className, "tabular-nums")}
        title={`Appeler ${contact.phoneDisplay}`}
      >
        <Phone className={cn("h-4 w-4 shrink-0", iconClassName)} aria-hidden="true" />
        <span>{contact.phoneDisplay}</span>
      </a>
    );
  }

  const defaultLabel =
    channel === "whatsapp" ? "WhatsApp" : "Voir le numéro";

  return (
    <span className="inline-flex flex-1 flex-col sm:flex-none">
      <button
        type="button"
        disabled={isPending}
        onClick={handleClick}
        className={cn(className, "disabled:opacity-70")}
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
        ) : channel === "whatsapp" ? (
          <MessageCircle
            className={cn("h-4 w-4 shrink-0 text-whatsapp", iconClassName)}
            aria-hidden="true"
          />
        ) : (
          <Phone
            className={cn("h-4 w-4 shrink-0", iconClassName)}
            aria-hidden="true"
          />
        )}
        <span>{label ?? defaultLabel}</span>
      </button>
      {error ? (
        <span
          role="alert"
          className="mt-1 text-center text-[11px] font-medium text-error-red"
        >
          {error}
        </span>
      ) : null}
    </span>
  );
}

// -----------------------------------------------------------------------------
// 2. Shared contact reveal state for /fiche/[slug] (pill + desktop + sticky bar)
// -----------------------------------------------------------------------------

interface ListingContactContextValue {
  contact: RevealedContact | null;
  error: string | null;
  isPending: boolean;
  triggerReveal: (channel: "whatsapp" | "phone" | "reveal") => void;
}

const ListingContactContext =
  createContext<ListingContactContextValue | null>(null);

interface ListingContactProviderProps {
  listingId: string;
  children: ReactNode;
}

export function ListingContactProvider({
  listingId,
  children,
}: ListingContactProviderProps) {
  const [contact, setContact] = useState<RevealedContact | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function triggerReveal(channel: "whatsapp" | "phone" | "reveal") {
    setError(null);

    if (contact) {
      if (channel === "whatsapp" && contact.whatsappUrl) {
        const tab = preOpenDesktopTab();
        navigateToWhatsApp(contact.whatsappUrl, tab);
      } else if (channel === "phone") {
        window.location.assign(contact.telUrl);
      }
      return;
    }

    const preOpenedTab = channel === "whatsapp" ? preOpenDesktopTab() : null;

    startTransition(async () => {
      const result = await revealListingContactAction({ listingId, channel });

      if (!result.success || !result.contact) {
        if (preOpenedTab && !preOpenedTab.closed) preOpenedTab.close();
        setError(result.error ?? "Impossible d'afficher le numéro.");
        return;
      }

      setContact(result.contact);

      if (channel === "whatsapp" && result.contact.whatsappUrl) {
        navigateToWhatsApp(result.contact.whatsappUrl, preOpenedTab);
      } else {
        if (preOpenedTab && !preOpenedTab.closed) preOpenedTab.close();
        if (channel === "phone" && isMobileClient()) {
          window.location.assign(result.contact.telUrl);
        }
      }
    });
  }

  return (
    <ListingContactContext.Provider
      value={{ contact, error, isPending, triggerReveal }}
    >
      {children}
    </ListingContactContext.Provider>
  );
}

function useListingContact() {
  const ctx = useContext(ListingContactContext);
  if (!ctx) {
    throw new Error(
      "useListingContact must be used within ListingContactProvider",
    );
  }
  return ctx;
}

export function ListingPhoneRevealBadge() {
  const { contact, isPending, triggerReveal } = useListingContact();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!contact) return;
    try {
      await navigator.clipboard.writeText(contact.phoneDisplay);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard restrictions
    }
  }

  if (contact) {
    return (
      <span className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-soft-lime py-0.5 pr-1 pl-3.5 text-xs font-semibold text-charcoal-deep tabular-nums">
        <a
          href={contact.telUrl}
          className="inline-flex min-h-11 items-center hover:underline"
        >
          {contact.phoneDisplay}
        </a>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copier le numéro"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-charcoal-deep hover:bg-ice-blue"
        >
          {copied ? (
            <Check className="h-4 w-4 text-whatsapp" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => triggerReveal("reveal")}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-ice-blue px-4 text-xs font-semibold text-[#111111] transition-colors hover:bg-soft-lime disabled:opacity-70"
    >
      {isPending ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
      ) : (
        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span>Voir le numéro</span>
    </button>
  );
}

interface ListingContactButtonsProps {
  hasWhatsApp: boolean;
  variant: "desktop" | "mobile-sticky";
}

export function ListingContactButtons({
  hasWhatsApp,
  variant,
}: ListingContactButtonsProps) {
  const { contact, error, isPending, triggerReveal } = useListingContact();

  const containerClass =
    variant === "desktop"
      ? "hidden flex-col gap-2 pt-2 lg:flex"
      : "mx-auto flex max-w-3xl flex-col gap-1.5";

  return (
    <div className={containerClass}>
      <div className="grid grid-cols-2 gap-2.5 lg:gap-3">
        {hasWhatsApp ? (
          <button
            type="button"
            disabled={isPending}
            onClick={() => triggerReveal("whatsapp")}
            className={cn(
              "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-electric-lime px-4 text-base font-semibold text-charcoal-deep disabled:opacity-70",
              variant === "desktop" &&
                "transition-transform duration-150 hover:scale-[1.02]",
            )}
          >
            {isPending ? (
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            ) : (
              <MessageCircle
                className="h-5 w-5 text-whatsapp"
                aria-hidden="true"
              />
            )}
            <span>WhatsApp</span>
          </button>
        ) : null}

        {contact ? (
          <a
            href={contact.telUrl}
            className={cn(
              "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-deep-charcoal px-4 text-sm font-semibold text-white tabular-nums transition-opacity hover:opacity-90 sm:text-base",
              !hasWhatsApp && "col-span-2",
            )}
          >
            <Phone className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="truncate">{contact.phoneDisplay}</span>
          </a>
        ) : (
          <button
            type="button"
            disabled={isPending}
            onClick={() => triggerReveal("phone")}
            className={cn(
              "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-deep-charcoal px-4 text-base font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-70",
              !hasWhatsApp && "col-span-2",
            )}
          >
            {isPending ? (
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            ) : (
              <Phone className="h-5 w-5" aria-hidden="true" />
            )}
            <span>{variant === "desktop" ? "Voir le numéro" : "Appeler"}</span>
          </button>
        )}
      </div>

      {error ? (
        <p role="alert" className="text-center text-xs font-medium text-error-red">
          {error}
        </p>
      ) : null}
    </div>
  );
}

// -----------------------------------------------------------------------------
// 3. Support WhatsApp 1-click button (hides admin WhatsApp from SSR HTML)
// -----------------------------------------------------------------------------

interface SupportWhatsAppButtonProps {
  context: "home" | "footer" | "publish";
  label: string;
  className?: string;
}

export function SupportWhatsAppButton({
  context,
  label,
  className,
}: SupportWhatsAppButtonProps) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    setError(null);
    const preOpenedTab = preOpenDesktopTab();

    startTransition(async () => {
      const result = await revealSupportWhatsAppAction(context);
      if (!result.success || !result.whatsappUrl) {
        if (preOpenedTab && !preOpenedTab.closed) preOpenedTab.close();
        setError(result.error ?? "Support indisponible.");
        return;
      }

      navigateToWhatsApp(result.whatsappUrl, preOpenedTab);
    });
  }

  return (
    <span className="inline-flex flex-col items-center">
      <button
        type="button"
        disabled={isPending}
        onClick={handleClick}
        className={cn(className, "disabled:opacity-70")}
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
        ) : (
          <MessageCircle
            className="h-4 w-4 shrink-0 text-whatsapp"
            aria-hidden="true"
          />
        )}
        <span>{label}</span>
      </button>
      {error ? (
        <span role="alert" className="mt-1 text-xs font-medium text-error-red">
          {error}
        </span>
      ) : null}
    </span>
  );
}
