import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Pajkom — Annuaire, petites annonces & entraide des Comores";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

function readPublicSvgDataUri(relativePath: string): string {
  const fullPath = path.join(process.cwd(), "public", relativePath);
  const svg = readFileSync(fullPath, "utf8");
  return `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;
}

export default function OpenGraphImage() {
  const iconDataUri = readPublicSvgDataUri("icons/icon.svg");
  const logoDataUri = readPublicSvgDataUri("logo-pajkom.svg");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px",
          background:
            "radial-gradient(circle at 20% 0%, #D9F99D 0%, #D4FACB 35%, #EBFFE5 75%)",
          color: "#111111",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top brand bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={iconDataUri}
              alt=""
              width={68}
              height={68}
              style={{ borderRadius: "14px" }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoDataUri} alt="Pajkom" width={198} height={56} />
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "14px 28px",
              borderRadius: "9999px",
              backgroundColor: "#232323",
              color: "#FFD100",
              fontSize: "24px",
              fontWeight: 600,
            }}
          >
            pajkom.com
          </div>
        </div>

        {/* Center headline + Dark Charcoal bento card */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "24px",
            backgroundColor: "#232323",
            color: "#FFFFFF",
            borderRadius: "36px",
            padding: "44px 48px",
          }}
        >
          <div
            style={{
              fontSize: "56px",
              fontWeight: 600,
              lineHeight: 1.12,
              letterSpacing: "-0.02em",
            }}
          >
            Trouvez un pro ou un service aux Comores
          </div>
          <div
            style={{
              fontSize: "28px",
              color: "#C4C4C4",
            }}
          >
            Pages Jaunes, petites annonces &amp; entraide — Contact direct
            WhatsApp &amp; Appel
          </div>
        </div>

        {/* Bottom segmented island pills (Comoros flag accents) */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              padding: "14px 28px",
              borderRadius: "9999px",
              backgroundColor: "#FFD100",
              color: "#1C1C1E",
              fontSize: "24px",
              fontWeight: 600,
            }}
          >
            Ngazidja
          </div>
          <div
            style={{
              padding: "14px 28px",
              borderRadius: "9999px",
              backgroundColor: "#DCE1FF",
              color: "#001551",
              fontSize: "24px",
              fontWeight: 600,
            }}
          >
            Ndzuwani
          </div>
          <div
            style={{
              padding: "14px 28px",
              borderRadius: "9999px",
              backgroundColor: "#006D31",
              color: "#FFFFFF",
              fontSize: "24px",
              fontWeight: 600,
            }}
          >
            Mwali
          </div>
          <div
            style={{
              padding: "14px 28px",
              borderRadius: "9999px",
              backgroundColor: "#D4FACB",
              color: "#214026",
              border: "2px solid #D2EBD0",
              fontSize: "24px",
              fontWeight: 600,
            }}
          >
            Diaspora
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
