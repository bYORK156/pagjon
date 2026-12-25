import {
  Bike,
  Briefcase,
  Car,
  GraduationCap,
  HeartHandshake,
  Home,
  Stethoscope,
  Store,
  Tag,
  Users,
  Utensils,
  Wrench,
  type LucideProps,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  Wrench,
  Stethoscope,
  Car,
  Store,
  Utensils,
  Briefcase,
  GraduationCap,
  Home,
  Bike,
  Tag,
  Users,
  HeartHandshake,
};

interface CategoryIconProps extends LucideProps {
  name: string;
}

export function CategoryIcon({ name, ...props }: CategoryIconProps) {
  const Icon = ICON_MAP[name] ?? Tag;
  return <Icon aria-hidden="true" {...props} />;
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
