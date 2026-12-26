import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { cn } from "@/lib/utils";

const MATERIAL_ICON_MAP: Record<string, string> = {
  Wrench: "construction",
  Stethoscope: "medical_services",
  Car: "local_taxi",
  Store: "shopping_bag",
  Utensils: "restaurant",
  Briefcase: "work",
  GraduationCap: "school",
  Home: "home",
  Bike: "two_wheeler",
  Tag: "sell",
  Users: "groups",
  HeartHandshake: "volunteer_activism",
};

interface CategoryIconProps {
  name: string;
  className?: string;
}

export function CategoryIcon({ name, className }: CategoryIconProps) {
  const symbol = MATERIAL_ICON_MAP[name] ?? "sell";
  return <MaterialIcon name={symbol} className={cn("text-[22px]", className)} />;
}

/**
 * Short mobile-friendly labels for categories in the Stitch bento grid.
 */
export function shortCategoryLabel(slug: string, fallback: string): string {
  const labels: Record<string, string> = {
    "artisans-batiment": "Artisans",
    "sante-pharmacies": "Santé",
    "transports-taxi": "Transport",
    "commerces-boutiques": "Commerces",
    "restauration-hotels": "Resto",
    "services-administratif": "Services",
    "education-cours": "Éducation",
    immobilier: "Immo",
    vehicules: "Véhicules",
    "a-vendre": "À vendre",
    emploi: "Emploi",
    "entraide-coups-de-main": "Entraide",
  };

  return labels[slug] ?? fallback;
}
