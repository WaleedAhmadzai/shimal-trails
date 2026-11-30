"use client";

// Last-resort error screen (for example when the database is unreachable
// while the root layout renders). It replaces the whole document, so it
// carries its own <html> and <body> and uses inline styles only.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#123f2a", color: "#fffefb", fontFamily: "system-ui, sans-serif" }}>
        <main style={{ maxWidth: 520, padding: 32 }}>
          <p style={{ letterSpacing: "0.3em", fontSize: 12, color: "#f06a2c" }}>SOMETHING WENT WRONG</p>
          <h1 style={{ fontSize: 44, lineHeight: 1.05, margin: "16px 0", fontWeight: 400, fontFamily: "Georgia, serif" }}>The road is blocked for a moment.</h1>
          <p style={{ opacity: 0.8, lineHeight: 1.6 }}>
            We could not load the site. This is usually temporary. Please try again in a few seconds.
          </p>
          {error.digest && <p style={{ opacity: 0.5, fontSize: 12, fontFamily: "monospace" }}>Reference: {error.digest}</p>}
          <button onClick={reset} style={{ marginTop: 24, height: 48, padding: "0 28px", borderRadius: 999, border: 0, background: "#d4501a", color: "#fffefb", fontSize: 16, cursor: "pointer" }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
