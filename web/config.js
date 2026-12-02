// ============================================================
// The Good Co. · config.js
// Identidad, contacto, copy de landing y toggles de features.
// ============================================================

const config = {
  app: {
    name: "The Good Co.",
    description:
      "Compra kéfir, kombucha y tíbicos artesanales de The Good Co. en Chihuahua. Pedido en línea, por Instagram o por WhatsApp.",
    seoTitle: "The Good Co. | Kéfir, kombucha y tíbicos en Chihuahua",
    domain: "thegoodco.com.mx",
    locale: "es",
    defaultUrl: "http://localhost:3000",
    claim: "Fermentos muy vivitos",
    tagline: "Buenos no, excelentes.",
  },

  brand: {
    primary: "#4c9ff2",
    logoText: "THE GOOD CO.",
    logoSrc: "/brand/icono-4.png",
    radius: "1.5rem",
  },

  contact: {
    whatsapp: "5216141287489",
    whatsappDisplay: "614 128 7489",
    instagram: "https://instagram.com/co.thegood",
    instagramDm: "https://ig.me/m/co.thegood",
    instagramHandle: "@co.thegood",
    email: "hola@thegoodco.com.mx",
    city: "Chihuahua",
    postalCode: "31216",
    country: "MX",
  },

  features: {
    waitlist: false,
    googleAuth: false,
    emailLogin: false,
    aiChat: true,
    toolUse: true,
    agents: true,
    mcp: true,
    rag: false,
    posthog: false,
    resend: true,
    pricing: false,
    payments: true, // MVP: Mercado Pago + WhatsApp
    hardware: false,
  },

  // Mercado Pago — Link de pago por producto (sin costo mensual fijo).
  // Crear links en: https://www.mercadopago.com.mx/herramientas-para-vender/link-de-pago
  // Clave: product id, o "productId:variantId" para variantes con precio distinto.
  payments: {
    enabled: true,
    provider: "mercadopago",
    providerLabel: "Mercado Pago",
    successPath: "/compra/gracias",
    pendingPath: "/compra/pendiente",
    links: {
      // Ejemplo (reemplazar con tus links reales de Mercado Pago):
      // "kefir-natural": "https://mpago.li/XXXXX",
      // "kefir-fresa:endulzado": "https://mpago.li/XXXXX",
      // "kefir-fresa:sin-endulzar": "https://mpago.li/XXXXX",
    },
  },

  // Checkout en la página: entrega/recolección, horarios y pagos locales.
  checkout: {
    timezone: "America/Chihuahua",
    // Cada opción es una hora de inicio fija (11:00 am, 11:15 am…), no un bloque.
    slotMinutes: 15,
    horizonDays: 14,
    // 0 = domingo … 6 = sábado
    windows: {
      0: { start: "12:00", end: "17:00" },
      1: { start: "07:00", end: "20:00" },
      2: { start: "07:00", end: "20:00" },
      3: { start: "07:00", end: "20:00" },
      4: { start: "07:00", end: "20:00" },
      5: { start: "07:00", end: "20:00" },
      6: { start: "09:00", end: "20:00" },
    },
    // Puntos de entrega (recolección). Coordenadas tomadas de OpenStreetMap y fuentes públicas;
    // `approximate: true` marca ubicaciones sin dirección exacta confirmada.
    pickupNotes: "Te confirmamos hora y lugar exacto por mensaje. El producto va refrigerado.",
    pickupPoints: [
      {
        id: "costco",
        name: "Costco",
        detail: "Calle María Montessori · CP 31115",
        lat: 28.649093,
        lng: -106.13083,
      },
      {
        id: "fashion-mall",
        name: "Fashion Mall",
        detail: "Periférico de la Juventud 3400 · Quintas del Sol",
        lat: 28.622724,
        lng: -106.11492,
      },
      {
        id: "paseo-central",
        name: "Paseo Central",
        detail: "Periférico de la Juventud",
        lat: 28.630698,
        lng: -106.12108,
      },
      {
        id: "distrito-uno",
        name: "Distrito Uno",
        detail: "Zona Distrito Uno · ubicación aproximada",
        lat: 28.661743,
        lng: -106.12762,
        approximate: true,
      },
      {
        id: "alsuper-bosques",
        name: "Alsuper Bosques",
        detail: "Av. Valle Escondido 4510 · CP 31115",
        lat: 28.651913,
        lng: -106.138468,
      },
      {
        id: "alsuper-tres-vias",
        name: "Alsuper Tres Vías",
        detail: "Av. de la Cantera 6901 · CP 31203",
        lat: 28.646763,
        lng: -106.115499,
      },
      {
        id: "summit-wellness-club",
        name: "Summit Wellness Club",
        detail: "Periférico de la Juventud 2718 · CP 31215",
        lat: 28.625946,
        lng: -106.113333,
      },
      {
        id: "ciudad-deportiva",
        name: "Ciudad Deportiva",
        detail: "Av. Tecnológico, entre Av. División del Norte y Pascual Orozco · CP 31200",
        lat: 28.657925,
        lng: -106.083408,
      },
      {
        id: "plaza-del-angel",
        name: "Plaza del Ángel (Zona centro)",
        detail: "Aldama 901, Centro · CP 31000",
        lat: 28.64001,
        lng: -106.07252,
      },
      {
        id: "tecmilenio",
        name: "TecMilenio",
        detail: "Calle Sexta y de la Llave 1803, Centro · CP 31000",
        lat: 28.631661,
        lng: -106.074343,
      },
    ],
    // Pago en línea con Clip (tarjeta de crédito, débito o transferencia).
    // El link es de monto libre: el cliente captura el monto y el número de pedido como concepto.
    onlinePayment: {
      provider: "clip",
      label: "Clip",
      url:
        process.env.NEXT_PUBLIC_CLIP_PAYMENT_URL ||
        "https://pago.clip.mx/v3/e90fb57e-0b92-4703-b5bd-48762f02055f",
      methods: "tarjeta de crédito, débito o transferencia",
    },
  },

  ai: {
    chatModel: "gpt-4o-mini",
    structuredModel: "gpt-4o-mini",
    agentModel: "gpt-4o",
    embeddingModel: "text-embedding-3-small",
    maxTokens: 1500,
    temperature: 0.4,
  },

  email: {
    from: "The Good Co. <onboarding@resend.dev>",
    replyTo: "vickygwong@gmail.com",
    supportEmail: "vickygwong@gmail.com",
  },

  auth: {
    loginUrl: "/login",
    afterLoginUrl: "/dashboard",
    afterLogoutUrl: "/",
    providers: ["google"],
  },

  landing: {
    topBar: "Hechos artesanalmente en Chihuahua",
    nav: [
      { label: "Productos", href: "/#productos" },
      { label: "Cómo comprar", href: "/#como-comprar" },
      { label: "Entrega", href: "/#entrega" },
      { label: "Historia", href: "/#historia" },
    ],
    hero: {
      eyebrow: "Fermentos muy vivitos",
      title: "Algo cremoso, algo burbujeante, algo bien.",
      subtitle:
        "Kéfir, kombucha y tíbicos artesanales, elaborados en Chihuahua para quienes quieren algo natural, rico y con mucha personalidad.",
      cta: { label: "Conoce nuestros productos", href: "#productos" },
      ctaSecondary: { label: "Haz tu pedido", href: "/#haz-tu-pedido" },
      ctaOnline: { label: "Comprar en línea", href: "#productos" },
      trust: [
        "Elaboración artesanal",
        "Pequeños lotes",
        "Cultivos vivos",
        "Hechos en Chihuahua",
      ],
    },
    purchaseSteps: {
      eyebrow: "Cómo comprar",
      title: "Realiza tu pedido en minutos",
      subtitle: "Pide por Instagram o en línea desde la página: misma calidad, tú eliges el camino.",
      intro: {
        title: "Descubre y compara",
        body: "Conoce qué vendemos y por qué nuestros fermentos son diferentes. Explora kéfir, kombucha y tíbicos con sabores, tamaños y precios claros.",
      },
      steps: [
        { number: "01", title: "Elige", body: "Selecciona producto y variante (endulzado o sin endulzar, cuando aplique)." },
        { number: "02", title: "Paga o escribe", body: "Agrega tus productos y compra en línea, o escríbenos por Instagram para armar tu pedido." },
        {
          number: "03",
          title: "Confirma",
          body: "Recibe confirmación de pago y recibe en casa. O acuerda zona, hora de entrega y forma de pago con nosotros por Instagram.",
        },
      ],
    },
    faq: {
      eyebrow: "Preguntas frecuentes",
      title: "Lo que más nos preguntan",
      items: [
        {
          q: "¿Cómo hago mi pedido?",
          a: "Toca «Haz tu pedido» y elige: por Instagram (@co.thegood, atención personalizada), en línea desde la página (agregas al carrito, eliges entrega, día y hora), o por WhatsApp si lo prefieres (la respuesta puede tardar más).",
        },
        {
          q: "¿Qué métodos de pago aceptan?",
          a: "Al pedir en línea puedes pagar con tarjeta de crédito, débito o transferencia. Si prefieres pagar en efectivo al momento de entregar, elige la opción de WhatsApp al final de tu compra.",
        },
        {
          q: "¿Hacen entregas en Chihuahua?",
          a: "Sí, en Chihuahua capital. En la sección Entrega de la página principal puedes revisar si tu colonia aplica y, si aplica, cotizar el envío. Otras ciudades solo con entrega especial.",
        },
        {
          q: "¿Cuánto duran los fermentos?",
          a: "Son productos vivos. Recomendamos consumirlos refrigerados y dentro de las fechas que te indicamos al confirmar tu pedido.",
        },
        {
          q: "¿Qué diferencia hay entre kéfir, kombucha y tíbicos?",
          a: "El kéfir es cremoso (base láctea), la kombucha es burbujeante con té fermentado y los tíbicos son ligeros y refrescantes (agua de kefir de frutos).",
        },
        {
          q: "¿Puedo pedir kéfir sin endulzar?",
          a: "Sí. En kéfir natural, de fresa y de mango puedes elegir la variante endulzada o sin endulzar en la ficha del producto o al armar tu pedido.",
        },
        {
          q: "¿Puedo armar un pedido con varias botellas?",
          a: "Sí. Toca «Agregar al pedido» en cada producto, revisa tu carrito y completa todo en una sola compra. Así coordinamos una sola entrega.",
        },
      ],
    },
    testimonials: {
      eyebrow: "Lo que se siente",
      title: "Quienes ya tienen The Good Co. en el refri",
      subtitle: "Voces de Chihuahua. El sabor se nota; el resto lo cuentas tú.",
      items: [
        {
          quote:
            "El kéfir natural se volvió parte del desayuno. Cremoso, ácido justito y sin esa sensación de producto industrial.",
          author: "Mariana",
          role: "Chihuahua capital",
        },
        {
          quote:
            "Pedí kombucha y tíbicos el mismo día. Llegaron fríos, con cara de lote fresco. Ya no compro las de súper.",
          author: "Diego",
          role: "Entrega local",
        },
        {
          quote:
            "Me encanta poder elegir endulzado o sin endulzar. Pedí por WhatsApp y en un rato ya estaba coordinada la entrega.",
          author: "Ana",
          role: "Cliente frecuente",
        },
      ],
    },
    newsletter: {
      eyebrow: "Novedades",
      title: "Entérate primero de sabores y entregas",
      subtitle: "Te avisamos de lotes nuevos, sabores de temporada y horarios de entrega en Chihuahua.",
      buttonLabel: "Suscribirme",
      placeholder: "Tu correo",
      successMessage: "Listo. Te escribimos cuando haya algo rico que contar.",
    },
    finalCta: {
      eyebrow: "¿Listo para probar?",
      title: "Tu próximo fermento favorito te espera.",
      subtitle:
        "Compra en línea o escríbenos por Instagram. Te ayudamos a elegir el fermento perfecto.",
      cta: { label: "Haz tu pedido", href: "/#haz-tu-pedido" },
      ctaOnline: { label: "Ver catálogo", href: "#productos" },
    },
    footer: {
      tagline: "Fermentos muy vivitos · Chihuahua, México",
      columns: [
        {
          title: "Productos",
          links: [
            { label: "Catálogo", href: "/#productos" },
            { label: "Carta / menú", href: "/menu" },
            { label: "Kéfir", href: "/#kefir-spotlight" },
            { label: "Kombucha", href: "/#productos" },
            { label: "Tíbicos", href: "/#productos" },
          ],
        },
        {
          title: "Marca",
          links: [
            { label: "Entrega", href: "/#entrega" },
            { label: "Historia", href: "/#historia" },
            { label: "Contacto", href: "/#contacto" },
            { label: "FAQ", href: "/#faq" },
            { label: "Retroalimentación", href: "/retroalimentacion" },
          ],
        },
        {
          title: "Legal",
          links: [
            { label: "Aviso de privacidad", href: "/aviso-privacidad" },
            { label: "Términos de servicio", href: "/terminos" },
          ],
        },
        {
          title: "Síguenos",
          links: [
            {
              label: "@co.thegood",
              href: "https://instagram.com/co.thegood",
              external: true,
            },
            { label: "WhatsApp", href: "whatsapp", external: true },
          ],
        },
      ],
      links: [],
    },
  },

  pricing: {
    eyebrow: "Precios",
    title: "Simple y sin sorpresas.",
    subtitle: "",
    plans: [],
  },
}

export default config
