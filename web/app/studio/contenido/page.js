import SocialContentStudio from "@/components/studio/SocialContentStudio"
import { monthMeta } from "@/data/social-content-month"

export const metadata = {
  title: `${monthMeta.label} · Studio de contenido | The Good Co.`,
  description: monthMeta.objective,
}

export default function ContenidoStudioPage() {
  return <SocialContentStudio />
}
