---
name: "Pajkom — Design System (Néo-Pajkom Comores)"
description: "Crisp neo-modern utilitarian design system for Pajkom, the Comoros directory, local classifieds, and mutual-aid PWA."
---

## Overview

Pajkom is the digital directory ("Pages Jaunes"), local classifieds, and mutual-aid network for the Comoros (Ngazidja, Ndzuwani, Mwali) and its diaspora. The design system transposes a high-craft neo-modern editorial aesthetic—built on **Urbanist** typography, a **Luminous Sunlit Green** canvas inspired by the Comorian flag, **Deep Charcoal** bento modules, and **Comoros Sun Gold** accents—into an ultra-legible, sunlight-ready mobile-first Progressive Web App.

- **Brand Personality:** Direct, trustworthy, warm, and utilitarian.
- **Target Audience:** Everyday smartphone users across the Comoros and the diaspora, including low-literacy users who rely on clear iconography, large touch targets, and voice-first presentation cards.
- **Design Style:** Neo-modern utilitarianism combining a luminous sunlit green editorial surface (`#EBFFE5`), pure white elevated cards, and high-contrast Deep Charcoal bento containers with Comoros Sun Gold (`#FFD100`), Flag Green (`#006D31`), Flag Blue (`#DCE1FF` / `#001551`), and Flag Red (`#C0001F`) highlights.

## Colors

The palette blends Pajkom's neo-modern utilitarian structure with the colors of the Comorian flag: a radiant, **Luminous Sunlit Green** canvas (`#EBFFE5`, with `#D4FACB` radial ambient washes behind headers) paired with **Pure White** (`#FFFFFF`) elevated cards (`#D2EBD0` borders) and **Deep Charcoal** (`#232323` / `#1C1C1E`) bento containers. **Comoros Sun Gold** (`#FFD100`) serves as the signature "Pages Jaunes × Comores" accent for active navigation pills, primary CTAs, and key highlights—always paired with Deep Charcoal (`#1C1C1E`) text for maximum contrast. **Flag Green** (`#006D31`, text `#FFFFFF`), **Flag Blue** (`#DCE1FF` / `#001551`), and **Flag Red** (`#C0001F`, text `#FFFFFF`) anchor verified badges, island tags, and emergency/error states. **Muted Steel Blue** (`#6B8499`, text `#111111`) is reserved for secondary activity feeds inset inside dark charcoal bento modules. **WhatsApp Green** (`#00873E`) is used strictly on direct contact actions.

```yaml
colors:
  electric-lime: "#FFD100"
  soft-lime: "#FFF0C9"
  deep-charcoal: "#232323"
  steel-blue: "#6B8499"
  ice-blue: "#EBFFE5"
  sky-wash: "#D4FACB"
  whatsapp: "#00873E"
  warning: "#F59E0B"
  muted-gray: "#4D6650"
  light:
    primary: "#FFD100"
    on-primary: "#1C1C1E"
    primary-container: "#FFF0C9"
    on-primary-container: "#1C1C1E"
    secondary: "#232323"
    on-secondary: "#FFFFFF"
    secondary-container: "#DCE1FF"
    on-secondary-container: "#001551"
    tertiary: "#006D31"
    on-tertiary: "#FFFFFF"
    surface: "#EBFFE5"
    on-surface: "#111111"
    surface-card: "#FFFFFF"
    on-surface-card: "#111111"
    surface-variant: "#D4FACB"
    on-surface-variant: "#214026"
    outline: "#4D6650"
    outline-variant: "#D2EBD0"
    error: "#C0001F"
    on-error: "#FFFFFF"
  dark:
    primary: "#FFD100"
    on-primary: "#1C1C1E"
    primary-container: "#564500"
    on-primary-container: "#FFF0C9"
    secondary: "#7B94A9"
    on-secondary: "#0F1C2B"
    secondary-container: "#31495C"
    on-secondary-container: "#E6F2FF"
    tertiary: "#53C06F"
    on-tertiary: "#00210A"
    surface: "#1C1C1E"
    on-surface: "#FFFFFF"
    surface-card: "#232323"
    on-surface-card: "#FFFFFF"
    surface-variant: "#303030"
    on-surface-variant: "#C4C4C4"
    outline: "#787776"
    outline-variant: "#3A3A3C"
    error: "#FFB4AB"
    on-error: "#690005"
```

## Typography & Iconography

- **Font Family:** `Urbanist` (weights `400`, `500`, `600`) across all headings, stats, body copy, and labels, with `tabular-nums` on counters, `+269` phone numbers, and `KMF` prices.
- **Icons:** `Material Symbols Outlined` exclusively (zero emojis).
- **Touch Targets:** Minimum `48px` (`min-h-12`) across all buttons, filters, and pills.
- **Hero Ambient Wash:** `radial-gradient(circle at 20% 0%, #D9F99D 0%, #D4FACB 35%, #EBFFE5 75%)`.

## Elevation & Shapes

Pure White (`#FFFFFF`) cards sit on the Luminous Sunlit Green (`#EBFFE5`) canvas with soft `1px` borders (`#D2EBD0`) and subtle ambient elevation (`0 8px 24px rgba(17, 17, 17, 0.04)`). High-priority action zones flip polarity to Deep Charcoal (`#232323`) bento modules (`#303030` rows), with Muted Steel Blue (`#6B8499`) inset activity panels. Controls are pill-shaped (`rounded-full`); cards use `24px–32px` corners.
