import Navbar from "@/components/layout/Navbar"
import Footer from "@/components/layout/Footer"
import { WhatsAppFab } from "@/components/landing/WhatsAppButton"
import { CartProvider } from "@/lib/cart/CartProvider"
import CartDrawer from "@/components/shop/CartDrawer"

export default function MarketingLayout({ children }) {
  return (
    <CartProvider>
      <div className="flex min-h-screen flex-col">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-deep focus:px-5 focus:py-3 focus:font-ui focus:font-bold focus:text-cream"
        >
          Saltar al contenido
        </a>
        <Navbar />
        <main id="contenido" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <Footer />
        <WhatsAppFab />
        <CartDrawer />
      </div>
    </CartProvider>
  )
}
