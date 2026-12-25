import { ImageResponse } from "next/og";

export const alt = "Pajkom — Annuaire, petites annonces & entraide des Comores";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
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
            "radial-gradient(circle at 20% 0%, #DCEAFF 0%, #EEF4FF 65%)",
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
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "68px",
                height: "68px",
                borderRadius: "16px",
                backgroundColor: "#DEFF2E",
                color: "#1C1C1E",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "40px",
                fontWeight: 700,
              }}
            >
              P
            </div>
            <div
              style={{
                fontSize: "40px",
                fontWeight: 700,
                letterSpacing: "-0.02em",
                color: "#111111",
              }}
            >
              Pajkom
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "14px 28px",
              borderRadius: "9999px",
              backgroundColor: "#232323",
              color: "#DEFF2E",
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
              fontWeight: 700,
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

        {/* Bottom segmented island pills */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              padding: "14px 28px",
              borderRadius: "9999px",
              backgroundColor: "#DEFF2E",
              color: "#1C1C1E",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            Ngazidja
          </div>
          <div
            style={{
              padding: "14px 28px",
              borderRadius: "9999px",
              backgroundColor: "#DCEAFF",
              color: "#111111",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            Ndzuwani
          </div>
          <div
            style={{
              padding: "14px 28px",
              borderRadius: "9999px",
              backgroundColor: "#232323",
              color: "#FFFFFF",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            Mwali
          </div>
          <div
            style={{
              padding: "14px 28px",
              borderRadius: "9999px",
              backgroundColor: "#FFFFFF",
              color: "#3A4858",
              border: "2px solid #E2E8F0",
              fontSize: "24px",
              fontWeight: 700,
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
