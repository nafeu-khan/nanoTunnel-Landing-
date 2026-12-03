import Link from "next/link";

export default function NotFound() {
  return (
    <main className="app-page">
      <header className="app-hero">
        <span className="eyebrow">404</span>
        <h1>Lost in the tunnel.</h1>
        <p className="hero-sub">That page does not exist.</p>
        <Link href="/" className="btn btn-primary">
          Back home
        </Link>
      </header>
    </main>
  );
}
