/**
 * Calendario editorial · The Good Co. · Diciembre 2026
 * Tokens de Brandbook: Crema #F8F1E7 · Sky #4C9FF2 · Deep #1B4268
 * Amarillo #FFB636 · Naranja #FB6A40 · Coral #FF4A4A
 * Tipografías: Basique (logo) · Pally (títulos) · Bahnschrift (UI)
 *
 * Edita estos textos en /studio/contenido o aquí directamente.
 * Campos marcados con [EDITAR] son placeholders de tienda/pop-up.
 */

import { ensureLayers } from "@/components/studio/studioLayers"

export const brandTokens = {
  cream: "#F8F1E7",
  sky: "#4C9FF2",
  deep: "#1B4268",
  yellow: "#FFB636",
  orange: "#FB6A40",
  coral: "#FF4A4A",
  fonts: {
    brand: "Basique",
    display: "Pally",
    ui: "Bahnschrift",
  },
  claim: "Fermentos muy vivitos",
  tagline: "Buenos no, excelentes.",
  logoText: "THE GOOD CO.",
  handle: "@co.thegood",
  whatsapp: "614 128 7489",
  city: "Chihuahua",
}

/** Portadas de historias destacadas (Highlights) */
export const highlightCovers = [
  {
    id: "highlight-compra",
    label: "Cómo comprar",
    title: "Cómo\ncomprar",
    tone: "sky",
    subtitle: "En minutos",
  },
  {
    id: "highlight-encontrarnos",
    label: "Dónde encontrarnos",
    title: "Dónde\nencontrarnos",
    tone: "yellow",
    subtitle: "Chihuahua",
  },
  {
    id: "highlight-beneficios",
    label: "Beneficios",
    title: "Por qué\nfermentos",
    tone: "deep",
    subtitle: "Vivos y honestos",
  },
  {
    id: "highlight-curiosos",
    label: "Datos curiosos",
    title: "Datos\ncuriosos",
    tone: "orange",
    subtitle: "¿Sabías que…?",
  },
  {
    id: "highlight-tips",
    label: "Tips y recetas",
    title: "Tips &\nrecetas",
    tone: "coral",
    subtitle: "Cómo disfrutarlos",
  },
]

/** Secuencias de historias destacadas (slides 9:16) */
export const highlightStories = {
  "highlight-compra": [
    {
      id: "compra-01",
      eyebrow: "Cómo comprar",
      title: "Dos caminos, misma calidad",
      body: "Pago en línea con Mercado Pago o pedido directo por WhatsApp. Tú eliges.",
      cta: "Desliza →",
      tone: "cream",
    },
    {
      id: "compra-02",
      eyebrow: "Paso 01",
      title: "Elige tu fermento",
      body: "Kéfir, kombucha (y pronto tíbicos). Revisa sabores, tamaño y si lo quieres endulzado o sin endulzar.",
      cta: null,
      tone: "sky",
    },
    {
      id: "compra-03",
      eyebrow: "Paso 02",
      title: "Paga o escríbenos",
      body: "Compra en thegoodco.com.mx con Mercado Pago, o manda WhatsApp al 614 128 7489.",
      cta: null,
      tone: "deep",
    },
    {
      id: "compra-04",
      eyebrow: "Paso 03",
      title: "Confirma y recibe",
      body: "Coordinamos zona y horario. Los fermentos salen refrigerados desde Chihuahua.",
      cta: "Revisa tu colonia en la web",
      tone: "yellow",
    },
    {
      id: "compra-05",
      eyebrow: "Tip",
      title: "Arma un pedido mixto",
      body: "Varias botellas en un solo envío: agrega al carrito o lista todo en un WhatsApp.",
      cta: "@co.thegood",
      tone: "orange",
    },
  ],
  "highlight-encontrarnos": [
    {
      id: "lugar-01",
      eyebrow: "Dónde encontrarnos",
      title: "Chihuahua, de cerca",
      body: "Entrega a domicilio en colonias con cobertura, y puntos de venta / pop-ups cuando anunciamos.",
      cta: "Desliza →",
      tone: "cream",
    },
    {
      id: "lugar-02",
      eyebrow: "Entrega",
      title: "Hasta tu puerta",
      body: "Si tu zona aplica, coordinamos horario. Producto vivo, viaje frío, lote fresco.",
      cta: "thegoodco.com.mx/#entrega",
      tone: "sky",
    },
    {
      id: "lugar-03",
      eyebrow: "Tienda / pop-up",
      title: "[EDITAR] Punto de venta",
      body: "[EDITAR] Nombre del lugar, dirección, días y horario. Ej.: Mercadito X · sábados 10–14 h.",
      cta: "Confirma por WhatsApp",
      tone: "yellow",
    },
    {
      id: "lugar-04",
      eyebrow: "Contacto",
      title: "WhatsApp e Instagram",
      body: "614 128 7489 · @co.thegood · hola@thegoodco.com.mx",
      cta: "Escríbenos",
      tone: "deep",
    },
  ],
  "highlight-beneficios": [
    {
      id: "ben-01",
      eyebrow: "Beneficios",
      title: "Cultivo vivo",
      body: "Sin pasteurizar. Se siente en el sabor y en las burbujas. Fermentos hechos para cuidarse sin aburrirse.",
      cta: null,
      tone: "deep",
    },
    {
      id: "ben-02",
      eyebrow: "Beneficios",
      title: "Sin conservadores",
      body: "Ingredientes reales: leche, té, fruta y fermento. Lo que ves en la etiqueta es lo que fermenta.",
      cta: null,
      tone: "sky",
    },
    {
      id: "ben-03",
      eyebrow: "Beneficios",
      title: "Lotes pequeños",
      body: "Elaboración artesanal en Chihuahua. Respetamos tiempos de fermentación; no hay atajos industriales.",
      cta: null,
      tone: "yellow",
    },
    {
      id: "ben-04",
      eyebrow: "Importante",
      title: "Educativo, no médico",
      body: "Los fermentos pueden formar parte de una alimentación variada. No sustituyen consejo profesional de salud.",
      cta: "Buenos no, excelentes.",
      tone: "cream",
    },
  ],
  "highlight-curiosos": [
    {
      id: "cur-01",
      eyebrow: "Dato curioso",
      title: "¿Qué es un fermento?",
      body: "Es el producto de un crecimiento microbiano deseado que transforma el alimento: sabor, textura y vida en la botella.",
      cta: null,
      tone: "orange",
    },
    {
      id: "cur-02",
      eyebrow: "Dato curioso",
      title: "Tres personalidades",
      body: "Kéfir = cremoso. Kombucha = burbujeante. Tíbicos = ligeros y refrescantes (próximamente).",
      cta: null,
      tone: "sky",
    },
    {
      id: "cur-03",
      eyebrow: "Dato curioso",
      title: "Viven en el frío",
      body: "Por eso viajan refrigerados. El cultivo se cuida en el refri, no en la alacena.",
      cta: null,
      tone: "deep",
    },
    {
      id: "cur-04",
      eyebrow: "Dato curioso",
      title: "Cada lote tiene carácter",
      body: "Color, acidez o burbujas pueden variar un poco: es señal de elaboración artesanal, no de error.",
      cta: "@co.thegood",
      tone: "cream",
    },
  ],
  "highlight-tips": [
    {
      id: "tip-01",
      eyebrow: "Tip de consumo",
      title: "Empieza suave",
      body: "Si no sueles tomar fermentos, comienza con porciones pequeñas y sube el ritmo según te sientas.",
      cta: null,
      tone: "coral",
    },
    {
      id: "tip-02",
      eyebrow: "Receta rápida",
      title: "Bowl de mañana",
      body: "Kéfir natural + granola + fruta de temporada. Cremoso, vivo y listo en 2 minutos.",
      cta: null,
      tone: "yellow",
    },
    {
      id: "tip-03",
      eyebrow: "Receta rápida",
      title: "Smoothie de fresa",
      body: "Kéfir de fresa + plátano congelado + un toque de miel si quieres. Licúa y listo.",
      cta: null,
      tone: "sky",
    },
    {
      id: "tip-04",
      eyebrow: "Tip",
      title: "Kombucha con la comida",
      body: "Bien fría, acompaña comida o media tarde. Agítala suave: las burbujas son parte del show.",
      cta: "Fermentos muy vivitos",
      tone: "deep",
    },
  ],
}

/**
 * Posts de feed (1:1) + caption + sugerencia de hashtags
 * Ritmo: ~3 posts / semana durante diciembre 2026
 */
export const feedPosts = [
  {
    id: "post-1201",
    date: "2026-12-01",
    week: 1,
    format: "post",
    pillar: "marca",
    tone: "sky",
    eyebrow: "The Good Co.",
    title: "Fermentos muy vivitos",
    body: "Kéfir, kombucha y pronto tíbicos. Hechos en Chihuahua, en lotes pequeños, con cultivo vivo.",
    caption:
      "Arrancamos el mes con lo nuestro: fermentos artesanales, vivos y con personalidad.\n\nKéfir cremoso · Kombucha burbujeante · Hechos en Chihuahua.\n\n¿Ya tienes tu favorito en el refri?\n\nPedido: thegoodco.com.mx o WhatsApp 614 128 7489\n@co.thegood",
    hashtags: "#TheGoodCo #Fermentos #Chihuahua #Kefir #Kombucha",
    visualNote: "Hero de productos o lineup de kéfir sobre fondo sky/cream.",
  },
  {
    id: "post-1203",
    date: "2026-12-03",
    week: 1,
    format: "post",
    pillar: "educacion",
    tone: "deep",
    eyebrow: "Dato relevante",
    title: "Diversidad del microbioma",
    body: "Dietas ricas en fermentos se han asociado con mayor diversidad del microbioma en adultos sanos (estudio Stanford, 2021).",
    caption:
      "Dato con fuente: en un ensayo de Stanford, una dieta rica en alimentos fermentados —entre ellos kéfir y kombucha— se asoció con mayor diversidad del microbioma intestinal.\n\nEsto es información educativa, no consejo médico.\n\nGuarda este post y cuéntanos: ¿qué fermento tomas más seguido?",
    hashtags: "#Fermentos #GutHealth #EducacionAlimentaria #TheGoodCo",
    visualNote: "Tipografía grande sobre deep; citar “Stanford 2021” en UI pequeña.",
  },
  {
    id: "post-1205",
    date: "2026-12-05",
    week: 1,
    format: "carousel",
    pillar: "compra",
    tone: "yellow",
    eyebrow: "Cómo comprar",
    title: "3 pasos",
    body: "1 Elige · 2 Paga o WhatsApp · 3 Confirma entrega en Chihuahua.",
    caption:
      "Comprar The Good Co. es fácil:\n\n1️⃣ Elige kéfir o kombucha (endulzado o sin endulzar).\n2️⃣ Paga en línea con Mercado Pago o escribe por WhatsApp.\n3️⃣ Confirmamos zona y horario de entrega.\n\nLink en bio · 614 128 7489",
    hashtags: "#ComoComprar #ChihuahuaLocal #TheGoodCo",
    visualNote: "Carrusel de 3 slides numerados 01–03 con fondos yellow / sky / deep.",
  },
  {
    id: "post-1208",
    date: "2026-12-08",
    week: 2,
    format: "post",
    pillar: "producto",
    tone: "cream",
    eyebrow: "Recomendado",
    title: "Kéfir natural",
    body: "Cremoso, vivo, sin conservadores. Endulzado o sin endulzar. 500 ml · desde $95 MXN.",
    caption:
      "Si estás empezando con fermentos, el kéfir natural es el punto de partida.\n\n• Cultivo vivo\n• Textura cremosa\n• Endulzado o sin endulzar\n• 500 ml / 390 g\n\nPídelo por la web o WhatsApp. Buenos no, excelentes.",
    hashtags: "#Kefir #KefirNatural #TheGoodCo #Chihuahua",
    visualNote: "Foto kefir-natural.jpg o lineup; badge de precio opcional.",
  },
  {
    id: "post-1210",
    date: "2026-12-10",
    week: 2,
    format: "post",
    pillar: "tips",
    tone: "orange",
    eyebrow: "Tip de consumo",
    title: "Bowl de 2 minutos",
    body: "Kéfir + granola + fruta. Desayuno cremoso sin complicarte la mañana.",
    caption:
      "Receta express:\n\nKéfir natural The Good Co.\nGranola crocante\nFruta de temporada\n\nMezcla y listo. Si prefieres sin azúcar añadida, elige la variante sin endulzar.\n\nGuárdalo para el desayuno de mañana.",
    hashtags: "#RecetaFacil #Desayuno #KefirBowl #TheGoodCo",
    visualNote: "momento-manana.jpg — composición de bowl, sin overlays sobrecargados.",
  },
  {
    id: "post-1212",
    date: "2026-12-12",
    week: 2,
    format: "post",
    pillar: "ubicacion",
    tone: "sky",
    eyebrow: "Dónde encontrarnos",
    title: "Entrega + puntos",
    body: "Revisa tu colonia en la web. [EDITAR] Pop-up / tienda: lugar, día y horario.",
    caption:
      "¿Dónde nos encuentras?\n\n🚚 Entrega a domicilio en Chihuahua (verifica tu zona en thegoodco.com.mx)\n📍 [EDITAR] Punto de venta / pop-up de esta semana: lugar + horario\n💬 WhatsApp 614 128 7489\n\nLos fermentos viajan fríos. Producto vivo, lote fresco.",
    hashtags: "#Chihuahua #EntregaLocal #PopUp #TheGoodCo",
    visualNote: "Mapa o foto de entrega; dejar bloque editable para dirección.",
  },
  {
    id: "post-1215",
    date: "2026-12-15",
    week: 3,
    format: "post",
    pillar: "educacion",
    tone: "deep",
    eyebrow: "Dato relevante",
    title: "Inflamación y digestión",
    body: "En el estudio de Stanford, la dieta fermentada se asoció con menor señal de ciertas proteínas inflamatorias. El kéfir es de los fermentos con más ensayos en digestión.",
    caption:
      "Dato relevante (con matices):\n\nUn estudio de Stanford vinculó dietas fermentadas con cambios en marcadores inflamatorios. Revisiones académicas destacan al kéfir entre los fermentos con más investigación gastrointestinal — y también recuerdan que la evidencia aún es limitada.\n\nEducativo ≠ tratamiento. Consulta a tu profesional de salud si tienes una condición.\n\nFuente orientativa: Wastyk et al., Cell 2021 · revisiones ISAPP / Nutrients.",
    hashtags: "#CienciaDeAlimentos #Fermentos #TheGoodCo",
    visualNote: "Fondo deep, título corto, pie “Educativo, no médico”.",
  },
  {
    id: "post-1217",
    date: "2026-12-17",
    week: 3,
    format: "post",
    pillar: "producto",
    tone: "yellow",
    eyebrow: "Burbujas",
    title: "Kombucha natural",
    body: "Té fermentado, equilibrado y refrescante. 1 L o 500 ml.",
    caption:
      "Para la tarde con calor (o la comida): kombucha natural The Good Co.\n\nBurbujeante, viva, sin conservadores. Elige 1 L o 500 ml.\n\nAgítala suave, sírvela fría, y lista.\n\nPedido en línea o WhatsApp.",
    hashtags: "#Kombucha #KombuchaNatural #TheGoodCo #Chihuahua",
    visualNote: "kombucha-natural.jpg o lifestyle; acento yellow en tipografía.",
  },
  {
    id: "post-1219",
    date: "2026-12-19",
    week: 3,
    format: "carousel",
    pillar: "curiosos",
    tone: "orange",
    eyebrow: "Datos curiosos",
    title: "4 cosas que casi nadie dice",
    body: "Viven en frío · Varían por lote · No son yogurt industrial · Toman tiempo fermentar.",
    caption:
      "Datos curiosos de nuestros fermentos:\n\n1) Son cultivo vivo: van al refri.\n2) Cada lote puede variar un poco (artesanal).\n3) No buscamos sabor industrial “plano”.\n4) Fermentar bien toma tiempo — y se nota.\n\n¿Cuál te sorprendió más? Comenta 1–4.",
    hashtags: "#DatoCurioso #Fermentacion #TheGoodCo",
    visualNote: "Carrusel 4 slides, un dato por frame, tonos orange/sky/deep/cream.",
  },
  {
    id: "post-1222",
    date: "2026-12-22",
    week: 4,
    format: "post",
    pillar: "tips",
    tone: "cream",
    eyebrow: "Receta",
    title: "Smoothie de fresa",
    body: "Kéfir de fresa + plátano congelado. Opcional: un toque de miel.",
    caption:
      "Receta de temporada:\n\n• 1 vaso de kéfir de fresa The Good Co.\n• 1 plátano congelado\n• Hielo al gusto\n• Miel opcional (o usa la versión endulzada)\n\nLicúa 30 segundos. Cremoso, frío, vivo.\n\nEtiquétenos si lo preparas @co.thegood",
    hashtags: "#RecetaConKefir #Smoothie #TheGoodCo",
    visualNote: "kefir-fresa.jpg; tipografía Pally bold en cream/deep.",
  },
  {
    id: "post-1224",
    date: "2026-12-24",
    week: 4,
    format: "post",
    pillar: "marca",
    tone: "deep",
    eyebrow: "Comunidad",
    title: "Buenos no, excelentes.",
    body: "Gracias por llenar el refri de Chihuahua con cultivo vivo. Seguimos en lotes pequeños.",
    caption:
      "Cierre de año con gratitud: gracias por elegir fermentos honestos, hechos aquí.\n\nSeguimos con cultivos vivos, ingredientes reales y entregas con cara conocida.\n\nBuenos no, excelentes.\nThe Good Co. · Chihuahua",
    hashtags: "#TheGoodCo #HechoEnChihuahua #Fermentos",
    visualNote: "Brand story / proceso-lotes; logo Basique bien visible.",
  },
  {
    id: "post-1229",
    date: "2026-12-29",
    week: 4,
    format: "post",
    pillar: "compra",
    tone: "sky",
    eyebrow: "Pedido",
    title: "Arma tu pedido mixto",
    body: "Varias botellas, una sola entrega. Web + Mercado Pago o un solo WhatsApp.",
    caption:
      "Tip de pedido: arma un mix (kéfir + kombucha) y coordina una sola entrega.\n\n🌐 thegoodco.com.mx\n💬 614 128 7489\n📍 Revisa tu zona en Entrega\n\nEmpezamos el año con el refri bien vivito.",
    hashtags: "#PedidoLocal #MercadoPago #WhatsApp #TheGoodCo",
    visualNote: "CTA claro + handle; fondo sky con texto cream.",
  },
]

/** Historias del feed diario / semanal (además de highlights) */
export const weeklyStories = [
  {
    id: "st-w1-a",
    date: "2026-12-02",
    week: 1,
    tone: "yellow",
    eyebrow: "Hoy",
    title: "¿Ya revisaste tu zona?",
    body: "Entra a Entrega en la web y confirma si llegamos a tu colonia.",
    cta: "Link en bio",
  },
  {
    id: "st-w1-b",
    date: "2026-12-04",
    week: 1,
    tone: "sky",
    eyebrow: "Dato curioso",
    title: "Kéfir ≠ yogurt",
    body: "Textura cremosa sí; pero es leche fermentada con cultivo vivo propio.",
    cta: null,
  },
  {
    id: "st-w2-a",
    date: "2026-12-09",
    week: 2,
    tone: "orange",
    eyebrow: "Pop-up",
    title: "[EDITAR] Nos encuentras en…",
    body: "[EDITAR] Lugar, dirección y horario de este fin de semana.",
    cta: "WhatsApp para apartar",
  },
  {
    id: "st-w2-b",
    date: "2026-12-11",
    week: 2,
    tone: "deep",
    eyebrow: "Beneficio",
    title: "Sin conservadores",
    body: "Por eso el frío importa. Refri = cultivo cuidado.",
    cta: null,
  },
  {
    id: "st-w3-a",
    date: "2026-12-16",
    week: 3,
    tone: "cream",
    eyebrow: "Tip",
    title: "Endulzado o sin endulzar",
    body: "En kéfir natural, fresa y mango puedes elegir. Tú mandas el dulzor.",
    cta: null,
  },
  {
    id: "st-w3-b",
    date: "2026-12-18",
    week: 3,
    tone: "coral",
    eyebrow: "Receta",
    title: "Kombucha + hielo + rodaja de limón",
    body: "Simple, refrescante, con burbujas. Ideal después de comer.",
    cta: null,
  },
  {
    id: "st-w4-a",
    date: "2026-12-23",
    week: 4,
    tone: "sky",
    eyebrow: "Pedido festivo",
    title: "Anticipa tu entrega",
    body: "Diciembre se llena. Escríbenos con tiempo para coordinar horario.",
    cta: "614 128 7489",
  },
  {
    id: "st-w4-b",
    date: "2026-12-30",
    week: 4,
    tone: "yellow",
    eyebrow: "Cierre",
    title: "Gracias, Chihuahua",
    body: "Por llenar el refri de cultivo vivo. Nos vemos en el próximo lote.",
    cta: "@co.thegood",
  },
]

/** Guiones TikTok / Reels (15–45 s) */
export const tiktokScripts = [
  {
    id: "tt-01",
    date: "2026-12-02",
    week: 1,
    duration: "20–30s",
    hook: "Si crees que todos los fermentos saben igual…",
    beats: [
      "Hook en texto grande: “No es yogurt del súper”.",
      "Muestra kéfir natural: textura cremosa en cuchara.",
      "Corte a kombucha: burbujas al servir.",
      "CTA: “Chihuahua · link en bio / WhatsApp”.",
    ],
    onScreenText: "Kéfir cremoso · Kombucha burbujeante · Cultivo vivo",
    caption:
      "Tres personalidades, un taller en Chihuahua. ¿Con cuál empiezas?\n\n#kefir #kombucha #fermentos #chihuahua #thegoodco",
    tone: "sky",
  },
  {
    id: "tt-02",
    date: "2026-12-06",
    week: 1,
    duration: "25–40s",
    hook: "Cómo pedir The Good Co. en 3 pasos",
    beats: [
      "Pantalla 01 Elige producto.",
      "Pantalla 02 Mercado Pago o WhatsApp.",
      "Pantalla 03 Confirma colonia y horario.",
      "Mostrar botella saliendo al delivery / refri.",
    ],
    onScreenText: "01 Elige · 02 Paga · 03 Recibe frío",
    caption:
      "Tutorial rápido de pedido. Entrega en Chihuahua cuando tu zona aplica.\n\n#comocomprar #emprendedoresmexicanos #fermentos",
    tone: "yellow",
  },
  {
    id: "tt-03",
    date: "2026-12-11",
    week: 2,
    duration: "20–35s",
    hook: "Dato que casi nadie te dice del kéfir",
    beats: [
      "Texto: “Va al refri porque está vivo”.",
      "Mostrar etiqueta / lote.",
      "Tip: empieza con porciones pequeñas.",
      "Disclaimer corto: educativo, no médico.",
    ],
    onScreenText: "Cultivo vivo = frío · Empieza suave",
    caption:
      "Tips honestos de consumo. Guárdalo si estás empezando con fermentos.\n\n#guthealth #kefir #tips",
    tone: "deep",
  },
  {
    id: "tt-04",
    date: "2026-12-14",
    week: 2,
    duration: "15–25s",
    hook: "Receta en 15 segundos",
    beats: [
      "Vierte kéfir de fresa.",
      "Plátano congelado + licuado.",
      "Probar / close-up cremoso.",
      "Sticker de sabor fresa.",
    ],
    onScreenText: "Smoothie de fresa · 15 s",
    caption:
      "Receta express con kéfir de fresa The Good Co.\n\n#receta #smoothie #kefir",
    tone: "orange",
  },
  {
    id: "tt-05",
    date: "2026-12-20",
    week: 3,
    duration: "30–45s",
    hook: "Detrás del lote: por qué tardamos",
    beats: [
      "Cultivos madre / ingredientes reales.",
      "Texto: “Sin atajos industriales”.",
      "Lotes pequeños, Chihuahua.",
      "CTA pedido semanal.",
    ],
    onScreenText: "Lotes pequeños · Tiempo real de fermentación",
    caption:
      "Así cuidamos cada lote. Hecho aquí, sin prisa.\n\n#hechoconamor #artesanal #chihuahua",
    tone: "cream",
  },
  {
    id: "tt-06",
    date: "2026-12-27",
    week: 4,
    duration: "20–30s",
    hook: "Dónde encontrarnos esta semana",
    beats: [
      "Mapa / colonia cobertura.",
      "[EDITAR] Pop-up: lugar y horario en texto grande.",
      "WhatsApp en pantalla.",
      "Cierre con claim de marca.",
    ],
    onScreenText: "[EDITAR] Lugar · día · hora · 614 128 7489",
    caption:
      "Entrega y puntos de la semana. Actualiza el lugar en el studio si cambia.\n\n#chihuahua #popup #thegoodco",
    tone: "sky",
  },
]

export const monthMeta = {
  id: "2026-12",
  label: "Diciembre 2026",
  objective:
    "Activar historias destacadas evergreen + ritmo de feed educativo/comercial + TikToks cortos con CTA local.",
  pillars: [
    { id: "compra", label: "Cómo comprar", color: "sky" },
    { id: "ubicacion", label: "Dónde encontrarnos", color: "yellow" },
    { id: "beneficios", label: "Beneficios", color: "deep" },
    { id: "curiosos", label: "Datos curiosos", color: "orange" },
    { id: "tips", label: "Tips / recetas", color: "coral" },
    { id: "educacion", label: "Datos relevantes", color: "deep" },
    { id: "producto", label: "Producto", color: "sky" },
    { id: "marca", label: "Marca", color: "yellow" },
  ],
  notes: [
    "El Brandbook de iCloud no está montado en este entorno; se usaron los tokens ya documentados en el sitio (globals.css / config).",
    "Reemplaza todos los campos [EDITAR] con el punto de venta o pop-up real de la semana.",
    "Disclaimer de salud en piezas educativas: no sustituyen consejo médico.",
    "Tipografías de marca: Basique solo para logotipo; Pally en títulos; Bahnschrift en UI/CTAs.",
  ],
}

/** Fondos sugeridos desde el banco de fotos del sitio */
export const imagePresets = [
  { label: "Kéfir natural", src: "/images/kefir-natural.jpg" },
  { label: "Kéfir fresa", src: "/images/kefir-fresa.jpg" },
  { label: "Kéfir mango", src: "/images/kefir-mango.jpg" },
  { label: "Kéfir lineup", src: "/images/kefir-lineup.jpg" },
  { label: "Kombucha natural", src: "/images/kombucha-natural.jpg" },
  { label: "Kombucha lifestyle", src: "/images/kombucha-lifestyle.jpg" },
  { label: "Hero fermentos", src: "/images/hero-fermentos.jpg" },
  { label: "Momento mañana", src: "/images/momento-manana.jpg" },
  { label: "Momento comida", src: "/images/momento-comida.jpg" },
  { label: "Proceso lotes", src: "/images/proceso-lotes.jpg" },
  { label: "Textura fermento", src: "/images/textura-fermento.jpg" },
]

/** Logos / isotipos disponibles para agregar como capa (todos ≤ ~3300 px) */
export const logoPresets = [
  { label: "Logotipo horizontal", src: "/brand/logotipo-horizontal.png" },
  {
    label: "Logotipo 1",
    src: "/images/TG%20Co.%20Im%C3%A1genes%20de%20P%C3%A1gina/LOGOTIPO%201.png",
  },
  {
    label: "Logotipo 7",
    src: "/images/TG%20Co.%20Im%C3%A1genes%20de%20P%C3%A1gina/LOGOTIPO%207.png",
  },
  {
    label: "Isotipo 1",
    src: "/images/TG%20Co.%20Im%C3%A1genes%20de%20P%C3%A1gina/Isotipo%201.png",
  },
  {
    label: "Isotipo 1 (negro)",
    src: "/images/TG%20Co.%20Im%C3%A1genes%20de%20P%C3%A1gina/Isotipo%201_Negro.png",
  },
  {
    label: "Isotipo 3 negativo (blanco)",
    src: "/images/TG%20Co.%20Im%C3%A1genes%20de%20P%C3%A1gina/Isotipo%203_Negativo_Blanco.png",
  },
  {
    label: "Isotipo 3 positivo (negro)",
    src: "/images/TG%20Co.%20Im%C3%A1genes%20de%20P%C3%A1gina/Isotipo%203_Positivo_Negro.png",
  },
]

function withVisualDefaults(item, kind) {
  return ensureLayers(
    {
      backgroundMode: "color",
      backgroundImage: "",
      overlay: true,
      textOnImage: "light",
      ...item,
    },
    kind
  )
}

export function normalizeStudioState(raw = {}) {
  const base = raw && typeof raw === "object" ? raw : {}
  return {
    version: 4,
    monthId: base.monthId || monthMeta.id,
    highlightCovers: (base.highlightCovers || highlightCovers).map((item) =>
      withVisualDefaults(item, "cover")
    ),
    highlightStories: Object.fromEntries(
      Object.entries(base.highlightStories || highlightStories).map(([key, slides]) => [
        key,
        (slides || []).map((item) => withVisualDefaults(item, "slide")),
      ])
    ),
    feedPosts: (base.feedPosts || feedPosts).map((item) => withVisualDefaults(item, "post")),
    weeklyStories: (base.weeklyStories || weeklyStories).map((item) =>
      withVisualDefaults(item, "weekly")
    ),
    tiktokScripts: structuredClone(base.tiktokScripts || tiktokScripts),
  }
}

export function getDefaultStudioState() {
  return normalizeStudioState({})
}
