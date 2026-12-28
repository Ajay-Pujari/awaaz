"use client";

import Link from "next/link";

/**
 * Last-resort boundary: replaces the root layout when the layout itself fails,
 * so it ships its own <html>, <body> and inline styles.
 */
export default function GlobalError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f6f4ee",
          color: "#1c1917",
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
          padding: "24px",
        }}
      >
        <title>Awaaz — Something went wrong</title>
        <main style={{ maxWidth: "32rem", width: "100%" }}>
          <div
            aria-hidden="true"
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: "#4338ca",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
              fontWeight: 700,
            }}
          >
            आ
          </div>
          <p
            style={{
              margin: "24px 0 0",
              fontSize: 12,
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              color: "#4338ca",
            }}
          >
            Something went wrong
          </p>
          <h1
            style={{
              margin: "10px 0 0",
              fontSize: 40,
              lineHeight: 1.05,
              fontWeight: 400,
              fontFamily: "Georgia, 'Times New Roman', serif",
              letterSpacing: "-0.01em",
            }}
          >
            Awaaz could not load.
          </h1>
          <p
            style={{
              margin: "16px 0 0",
              fontSize: 15,
              lineHeight: 1.65,
              color: "#57534e",
            }}
          >
            Please try again. If the app still will not open, reload the page.
          </p>
          <div
            style={{
              marginTop: 28,
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
            }}
          >
            <button
              type="button"
              onClick={() => retry()}
              style={{
                border: "none",
                cursor: "pointer",
                borderRadius: 8,
                background: "#4338ca",
                color: "#ffffff",
                padding: "10px 20px",
                fontSize: 14,
                fontWeight: 500,
              }}
            >
              Try again
            </button>
            <Link
              href="/"
              style={{
                borderRadius: 8,
                border: "1px solid #d6d3d1",
                background: "#ffffff",
                color: "#44403c",
                padding: "10px 20px",
                fontSize: 14,
                fontWeight: 500,
                textDecoration: "none",
              }}
            >
              Back to Awaaz
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
