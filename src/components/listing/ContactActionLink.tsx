"use client";

import type { ReactNode } from "react";
import { trackContactClickAction } from "@/lib/actions/metrics";

interface ContactActionLinkProps {
  listingId: string;
  href: string;
  className?: string;
  external?: boolean;
  children: ReactNode;
}

export function ContactActionLink({
  listingId,
  href,
  className,
  external = false,
  children,
}: ContactActionLinkProps) {
  function handleClick() {
    void trackContactClickAction(listingId);
  }

  return (
    <a
      href={href}
      onClick={handleClick}
      className={className}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
    >
      {children}
    </a>
  );
}
