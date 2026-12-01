import Link from "next/link"

export const metadata = {
  title: "Studio de contenido | The Good Co.",
  description:
    "Plantillas editables de Instagram y TikTok con el calendario editorial y los tokens del Brandbook.",
  robots: { index: false, follow: false },
}

export default function StudioLayout({ children }) {
  return (
    <div className="min-h-screen bg-cream text-deep">
      <header className="border-b border-base-300/70 bg-cream/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <div>
            <p className="font-brand text-sm tracking-tight text-deep">THE GOOD CO.</p>
            <p className="font-ui text-xs text-deep/55">Studio de contenido · Brandbook</p>
          </div>
          <Link
            href="/"
            className="font-ui text-sm font-bold text-sky underline-offset-2 hover:underline"
          >
            Volver al sitio
          </Link>
        </div>
      </header>
      {children}
    </div>
  )
}
