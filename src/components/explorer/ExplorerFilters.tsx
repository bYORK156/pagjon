"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, Building2, MapPin, Search, Tag, X } from "lucide-react";
import { ISLANDS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type {
  CategoryRow,
  IslandCode,
  ListingType,
  LocationRow,
} from "@/types/database";

interface ExplorerFiltersProps {
  categories: CategoryRow[];
  locations: LocationRow[];
  initialQ?: string;
  initialIsland?: IslandCode;
  initialCity?: string;
  initialCategory?: string;
  initialType?: ListingType;
  initialVerified?: boolean;
}

export function ExplorerFilters({
  categories,
  locations,
  initialQ = "",
  initialIsland,
  initialCity = "",
  initialCategory = "",
  initialType,
  initialVerified = false,
}: ExplorerFiltersProps) {
  const router = useRouter();
  const [searchValue, setSearchValue] = useState(initialQ);

  const visibleLocations = useMemo(() => {
    if (!initialIsland) return locations;
    return locations.filter((l) => l.island === initialIsland);
  }, [locations, initialIsland]);

  function pushParams(overrides: {
    q?: string | null;
    island?: string | null;
    city?: string | null;
    category?: string | null;
    type?: string | null;
    verified?: boolean | null;
  }) {
    const params = new URLSearchParams();

    const nextQ =
      overrides.q === undefined ? searchValue.trim() : (overrides.q ?? "").trim();
    const nextIsland =
      overrides.island === undefined
        ? (initialIsland ?? "")
        : (overrides.island ?? "");
    const nextCity =
      overrides.city === undefined ? initialCity : (overrides.city ?? "");
    const nextCategory =
      overrides.category === undefined
        ? initialCategory
        : (overrides.category ?? "");
    const nextType =
      overrides.type === undefined ? (initialType ?? "") : (overrides.type ?? "");
    const nextVerified =
      overrides.verified === undefined
        ? initialVerified
        : Boolean(overrides.verified);

    if (nextQ) params.set("q", nextQ);
    if (nextIsland) params.set("island", nextIsland);
    if (nextCity) params.set("city", nextCity);
    if (nextCategory) params.set("category", nextCategory);
    if (nextType) params.set("type", nextType);
    if (nextVerified) params.set("verified", "1");

    const qs = params.toString();
    router.push(qs ? `/explorer?${qs}` : "/explorer");
  }

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    pushParams({ q: searchValue });
  }

  const isAllSelected =
    !initialType &&
    !initialVerified &&
    !initialIsland &&
    !initialCity &&
    !initialCategory &&
    !initialQ;

  return (
    <div className="flex flex-col gap-3">
      {/* Pill Search Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="flex flex-col gap-2 rounded-[28px] border border-outline-variant bg-white p-2 sm:flex-row sm:items-center sm:rounded-full"
      >
        <div className="flex min-h-12 flex-1 items-center gap-2.5 px-3">
          <Search
            className="h-5 w-5 shrink-0 text-surface-variant-text"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            aria-label="Rechercher un professionnel, une ville, un quartier ou une annonce"
            placeholder="Plombier, Moroni, taxi, quartier..."
            className="w-full border-0 bg-transparent p-0 text-base text-[#111111] placeholder:text-muted-gray focus:outline-none focus:ring-0"
          />
          {searchValue ? (
            <button
              type="button"
              onClick={() => {
                setSearchValue("");
                pushParams({ q: "" });
              }}
              aria-label="Effacer la recherche"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ice-blue text-charcoal-deep"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
        <button
          type="submit"
          className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-deep-charcoal px-6 text-base font-semibold text-white transition-opacity duration-150 hover:opacity-90"
        >
          Chercher
        </button>
      </form>

      {/* Filter Pills Row (Stitch signature) */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setSearchValue("");
            router.push("/explorer");
          }}
          className={cn(
            "inline-flex min-h-12 items-center rounded-full px-4 text-sm font-medium transition-colors duration-150",
            isAllSelected
              ? "bg-deep-charcoal font-semibold text-white"
              : "border border-outline-variant bg-white text-[#111111] hover:bg-soft-lime",
          )}
        >
          Tout
        </button>

        <button
          type="button"
          onClick={() => pushParams({ verified: !initialVerified })}
          className={cn(
            "inline-flex min-h-12 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors duration-150",
            initialVerified
              ? "bg-electric-lime font-semibold text-charcoal-deep"
              : "border border-outline-variant bg-white text-[#111111] hover:bg-soft-lime",
          )}
        >
          <BadgeCheck className="h-4 w-4" aria-hidden="true" />
          <span>Pros vérifiés</span>
        </button>

        <button
          type="button"
          onClick={() =>
            pushParams({ type: initialType === "pro" ? null : "pro" })
          }
          className={cn(
            "inline-flex min-h-12 items-center rounded-full px-4 text-sm font-medium transition-colors duration-150",
            initialType === "pro"
              ? "bg-electric-lime font-semibold text-charcoal-deep"
              : "border border-outline-variant bg-white text-[#111111] hover:bg-soft-lime",
          )}
        >
          Pros
        </button>

        <button
          type="button"
          onClick={() =>
            pushParams({ type: initialType === "annonce" ? null : "annonce" })
          }
          className={cn(
            "inline-flex min-h-12 items-center rounded-full px-4 text-sm font-medium transition-colors duration-150",
            initialType === "annonce"
              ? "bg-electric-lime font-semibold text-charcoal-deep"
              : "border border-outline-variant bg-white text-[#111111] hover:bg-soft-lime",
          )}
        >
          Annonces
        </button>

        <button
          type="button"
          onClick={() =>
            pushParams({ type: initialType === "entraide" ? null : "entraide" })
          }
          className={cn(
            "inline-flex min-h-12 items-center rounded-full px-4 text-sm font-medium transition-colors duration-150",
            initialType === "entraide"
              ? "bg-electric-lime font-semibold text-charcoal-deep"
              : "border border-outline-variant bg-white text-[#111111] hover:bg-soft-lime",
          )}
        >
          Entraide
        </button>

        {/* Island Select Pill */}
        <label className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-outline-variant bg-white px-4 text-sm font-medium text-[#111111]">
          <MapPin
            className="h-4 w-4 shrink-0 text-surface-variant-text"
            aria-hidden="true"
          />
          <span className="sr-only">Filtrer par île</span>
          <select
            value={initialIsland ?? ""}
            onChange={(e) =>
              pushParams({ island: e.target.value || null, city: null })
            }
            className="cursor-pointer border-0 bg-transparent p-0 pr-1 text-sm font-medium text-[#111111] focus:outline-none focus:ring-0"
          >
            <option value="">Par île</option>
            {ISLANDS.map((island) => (
              <option key={island.code} value={island.code}>
                {island.shortLabel}
              </option>
            ))}
          </select>
        </label>

        {/* City Select Pill */}
        <label className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-outline-variant bg-white px-4 text-sm font-medium text-[#111111]">
          <Building2
            className="h-4 w-4 shrink-0 text-surface-variant-text"
            aria-hidden="true"
          />
          <span className="sr-only">Filtrer par ville</span>
          <select
            value={initialCity}
            onChange={(e) => {
              const slug = e.target.value || null;
              const matched = slug
                ? locations.find((l) => l.slug === slug)
                : null;
              pushParams({
                city: slug,
                island: matched ? matched.island : undefined,
              });
            }}
            className="max-w-[170px] cursor-pointer truncate border-0 bg-transparent p-0 pr-1 text-sm font-medium text-[#111111] focus:outline-none focus:ring-0"
          >
            <option value="">Par ville</option>
            {visibleLocations.map((loc) => (
              <option key={loc.slug} value={loc.slug}>
                {loc.city}
              </option>
            ))}
          </select>
        </label>

        {/* Category Select Pill */}
        <label className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-outline-variant bg-white px-4 text-sm font-medium text-[#111111]">
          <Tag
            className="h-4 w-4 shrink-0 text-surface-variant-text"
            aria-hidden="true"
          />
          <span className="sr-only">Filtrer par catégorie</span>
          <select
            value={initialCategory}
            onChange={(e) => pushParams({ category: e.target.value || null })}
            className="cursor-pointer border-0 bg-transparent p-0 pr-1 text-sm font-medium text-[#111111] focus:outline-none focus:ring-0"
          >
            <option value="">Catégorie</option>
            {categories.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name_fr}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
