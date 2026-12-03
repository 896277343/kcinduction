import Link from "next/link";

export default function NotFound() {
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "2rem", background: "#07111b", color: "#fff", fontFamily: "Arial, sans-serif" }}>
      <title>Page Not Found | KC Induction</title>
      <div style={{ maxWidth: "36rem", textAlign: "center" }}>
        <p style={{ color: "#fb923c", fontWeight: 700, letterSpacing: ".15em" }}>404</p>
        <h1 style={{ fontSize: "clamp(2rem, 6vw, 4rem)", margin: "1rem 0" }}>Page not found</h1>
        <p style={{ color: "#cbd5e1", lineHeight: 1.6 }}>The page you requested is unavailable.</p>
        <Link href="/" style={{ display: "inline-block", marginTop: "2rem", padding: ".9rem 1.5rem", borderRadius: ".4rem", background: "#f97316", color: "#07111b", fontWeight: 700, textDecoration: "none" }}>Return home</Link>
      </div>
    </div>
  );
}
