export type Locale = "en" | "es";

export const LOCALES: Locale[] = ["en", "es"];
export const DEFAULT_LOCALE: Locale = "es";

/** Canonical production host (also used for metadata/hreflang). mmoreno-portfolio.vercel.app stays as an alias. */
export const SITE_URL = "https://matiasmoreno.dev";

export const profile = {
  name: "Matías Moreno",
  legalName: "Matias Adrian Moreno Gallo",
  email: "matiasmorenog@gmail.com",
  phone: "+54 11 6353 7809",
  whatsappUrl: "https://wa.me/541163537809",
  location: {
    en: "Tigre, Buenos Aires, Argentina",
    es: "Tigre, Buenos Aires, Argentina",
  },
  linkedinUrl: "https://www.linkedin.com/in/matias-moreno/",
  githubUrl: "https://github.com/matiasmorenog",
  headline: {
    en: "Software Engineer | React, TypeScript, Next.js & Node.js",
    es: "Desarrollador de Software | React, TypeScript, Next.js y Node.js",
  },
};

export const projects = [
  {
    id: "rocha-cotizador",
    title: "Rocha Cotizador",
    stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "NextAuth", "Vercel AI SDK", "Tailwind CSS"],
    demoUrl: "https://rocha-cotizador-dev.vercel.app/",
    productionUrl: "https://rocha-cotizador.vercel.app/",
    repoUrl: "https://github.com/matiasmorenog/rocha-cotizador",
    previewImage: "/project-previews/rocha-customer-home-r20261126.webp",
    previewImages: [
      {
        src: "/project-previews/rocha-customer-home-r20261126.webp",
        alt: "Rocha Cotizador — Customer home hub with branded backdrop and module cards",
        altEs:
          "Rocha Cotizador — Inicio del cliente con fondo de marca y tarjetas de módulos",
      },
      {
        src: "/project-previews/rocha-admin-r20261126.webp",
        alt: "Rocha Cotizador — Admin dashboard with KPIs and yearly quote activity chart",
        altEs:
          "Rocha Cotizador — Panel admin con KPIs y gráfico anual de cotizaciones",
      },
      {
        src: "/project-previews/rocha-admin-stock-r20261126.webp",
        alt: "Rocha Cotizador — Admin stock module with branch waste summary and product table",
        altEs:
          "Rocha Cotizador — Módulo de stock admin con resumen por sucursal y tabla de productos",
      },
      {
        src: "/project-previews/rocha-admin-clientes-r20261126.webp",
        alt: "Rocha Cotizador — Admin customers with assigned price lists and status",
        altEs:
          "Rocha Cotizador — Clientes admin con listas de precios asignadas y estado",
      },
      {
        src: "/project-previews/rocha-cotizacion-r20261126.webp",
        alt: "Rocha Cotizador — Quote detail with multiple line items, quantities, and totals",
        altEs:
          "Rocha Cotizador — Detalle de cotización con múltiples ítems, cantidades y totales",
      },
      {
        src: "/project-previews/rocha-admin-cotizaciones-r20261126.webp",
        alt: "Rocha Cotizador — Admin quotes list with filters, totals, and PDF actions",
        altEs:
          "Rocha Cotizador — Listado de cotizaciones admin con filtros, totales y acciones PDF",
      },
    ],
    en: {
      category: "Commercial / Production",
      statusLabel: "Live",
      productionSince: "In production since Jul 2026",
      role: "Independent Software Engineer — commercial production work",
      summary: "Ordering, quotes and stock system for a bakery with several locations.",
      usage:
        "Public demo uses its own development database with no real customer data. Demo authentication lets you explore customer and administrator accounts with different roles and permissions.",
      problem:
        "The bakery took wholesale orders over WhatsApp and kept them in Excel. I built a system where their customers order on their own, see their prices and stock, and get the quote as a PDF. The bakery tracks the stock of each location and gets a notice with every order. I also built Rochi into the app, an AI assistant (an LLM through the Vercel AI SDK, with tool calling, streaming replies and vision) that drafts a quote from a written order or a photo, finds products, answers questions about prices, customer terms and past delivery notes, and guides people through the app. Staff and customers each have their own version, and with each customer it only works with that customer's own data.",
      result:
        "Used every day by 4 locations; 61 orders went through it in November.",
    },
    es: {
      category: "Comercial / Producción",
      statusLabel: "En producción",
      productionSince: "En producción desde jul 2026",
      role: "Desarrollador de Software Independiente — trabajo comercial en producción",
      summary: "Sistema de pedidos, presupuestos y stock para una panadería con varias sucursales.",
      usage:
        "La demo pública usa su propia base de desarrollo y no contiene datos reales de clientes. Incluye autenticación demo para explorar cuentas de cliente y administrador con distintos roles y permisos.",
      problem:
        "La panadería tomaba los pedidos mayoristas por WhatsApp y los anotaba en Excel. Armé un sistema donde sus clientes piden solos, ven sus precios y el stock, y reciben el presupuesto en PDF. El local controla el stock de cada sucursal y recibe un aviso con cada pedido. Además integré a Rochi, un asistente con IA (un LLM con Vercel AI SDK, tool calling, respuestas en streaming y visión) que arma el presupuesto a partir de un pedido escrito o de una foto, busca productos, responde sobre precios, condiciones del cliente y remitos anteriores, y guía por la app. El equipo y los clientes tienen cada uno su versión, y con cada cliente trabaja solo con los datos de ese cliente.",
      result:
        "Lo usan todos los días 4 sucursales; en noviembre pasaron 61 pedidos.",
    },
  },
  {
    id: "lucas-vial",
    title: "Lucas Vial",
    stack: ["Next.js", "React", "TypeScript", "CSS", "Vercel"],
    // No links yet: the site is on a temporary, noindex address until it moves to its own domain.
    demoUrl: null as string | null,
    productionUrl: null as string | null,
    repoUrl: null as string | null,
    previewImage: "/project-previews/lucas-vial-inicio-r20261219.webp",
    previewImages: [
      {
        src: "/project-previews/lucas-vial-logo-animado-poster-r20261219.webp",
        video: "/project-previews/lucas-vial-logo-animado-r20261219.mp4",
        durationMs: 7300,
        alt: "Lucas Vial — Animated logo from the new brand kit",
        altEs: "Lucas Vial — Logo animado del kit de marca nuevo",
      },
      {
        src: "/project-previews/lucas-vial-inicio-r20261219.webp",
        alt: "Lucas Vial — Home with the new logo over an excavation photo and a WhatsApp quote button",
        altEs:
          "Lucas Vial — Portada con el logo nuevo sobre una foto de excavación y botón para cotizar por WhatsApp",
      },
      {
        src: "/project-previews/lucas-vial-servicios-r20261219.webp",
        alt: "Lucas Vial — Services: earthmoving, demolition, equipment rental and site survey",
        altEs:
          "Lucas Vial — Servicios: movimiento de suelos, demolición, alquiler de equipos y relevamiento",
      },
      {
        src: "/project-previews/lucas-vial-equipos-r20261219.webp",
        alt: "Lucas Vial — Equipment table with counts and photos of the machines",
        altEs:
          "Lucas Vial — Tabla de equipos con cantidades y fotos de las máquinas",
      },
      {
        src: "/project-previews/lucas-vial-obras-r20261219.webp",
        alt: "Lucas Vial — Recent jobs with figures that count up and aerial photos",
        altEs:
          "Lucas Vial — Obras recientes con números que cuentan y fotos aéreas",
      },
      {
        src: "/project-previews/lucas-vial-como-trabajamos-r20261219.webp",
        alt: "Lucas Vial — How they work, step by step, with permits and coverage area",
        altEs:
          "Lucas Vial — Cómo trabajan, paso a paso, con habilitaciones y zona de trabajo",
      },
    ],
    en: {
      category: "Commercial / Client work",
      statusLabel: "Pre-launch",
      productionSince: null as string | null,
      role: "Independent Software Engineer — client work (brand and website)",
      summary:
        "New brand and website for an earthmoving, demolition and equipment rental company based in Tigre, Buenos Aires.",
      usage:
        "The site is still on a temporary address, hidden from search engines, until it moves to its own domain. That's why this page only shows screenshots and the animated logo.",
      problem:
        "Lucas Vial works mostly for builders and developers north of Buenos Aires and needed a fresh image to introduce itself. I designed the new brand kit (logo and an animated version) and built a one-page site with its services, equipment, recent jobs and how it works, with direct contact over WhatsApp. It's a static Next.js export with no animation libraries: blocks come in on scroll, the figures count up and the cover has a light parallax, and all of it turns off when the system asks for reduced motion.",
      result:
        "The brand kit is delivered. The first version of the site is ready and goes live on its own domain as soon as the domain change is done.",
    },
    es: {
      category: "Comercial / Cliente",
      statusLabel: "Por lanzar",
      productionSince: null as string | null,
      role: "Desarrollador de Software Independiente — trabajo para un cliente (marca y web)",
      summary:
        "Marca nueva y web para una empresa de movimiento de suelos, demolición y alquiler de máquinas con base en Tigre.",
      usage:
        "La web todavía está en una dirección temporal, fuera de los buscadores, hasta que pase a su dominio propio. Por eso acá solo van capturas y el logo animado.",
      problem:
        "Lucas Vial trabaja sobre todo para constructoras y desarrolladoras de Zona Norte y necesitaba una imagen nueva para presentarse. Le diseñé el kit de marca (logo y una versión animada) y armé una web de una página con sus servicios, sus equipos, obras recientes y cómo trabaja, con contacto directo por WhatsApp. Es una exportación estática de Next.js, sin librerías de animación: los bloques entran al hacer scroll, los números cuentan y la portada tiene un parallax leve, y todo se apaga si el sistema pide reducir el movimiento.",
      result:
        "El kit de marca está entregado. La primera versión de la web está lista y sale en su dominio propio cuando se termine el cambio de dominio.",
    },
  },
  {
    id: "nexus-web-store",
    title: "Nexus Web Store",
    stack: [
      "Next.js",
      "TypeScript",
      "Prisma",
      "PostgreSQL",
      "NextAuth",
      "Mercado Pago",
      "Stripe",
      "Resend",
      "Vercel Blob",
      "Zustand",
      "Tailwind CSS",
    ],
    demoUrl: "https://nexus-web-store.vercel.app/",
    productionUrl: null as string | null,
    repoUrl: "https://github.com/matiasmorenog/nexus-web-store",
    previewImage: "/project-previews/nexus-home-r20261126.webp",
    previewImages: [
      {
        src: "/project-previews/nexus-home-r20261126.webp",
        alt: "Nexus Web Store — Demo storefront hero with promotional carousel",
        altEs:
          "Nexus Web Store — Hero de la tienda demo con carrusel promocional",
      },
      {
        src: "/project-previews/nexus-productos-r20261126.webp",
        alt: "Nexus Web Store — Product catalog with filters and product cards",
        altEs:
          "Nexus Web Store — Catálogo de productos con filtros y tarjetas",
      },
      {
        src: "/project-previews/nexus-admin-dashboard-r20261126.webp",
        alt: "Nexus Web Store — Admin dashboard with attention alerts and best sellers",
        altEs:
          "Nexus Web Store — Dashboard admin con alertas de atención y más vendidos",
      },
      {
        src: "/project-previews/nexus-admin-reportes-r20261126.webp",
        alt: "Nexus Web Store — Admin reports with revenue KPIs, funnel and top products",
        altEs:
          "Nexus Web Store — Reportes admin con KPIs de ingresos, embudo y top productos",
      },
      {
        src: "/project-previews/nexus-admin-pedidos-r20261126.webp",
        alt: "Nexus Web Store — Admin orders with customer detail, payment and shipping status",
        altEs:
          "Nexus Web Store — Pedidos admin con detalle de cliente, pago y envío",
      },
      {
        src: "/project-previews/nexus-admin-productos-r20261126.webp",
        alt: "Nexus Web Store — Admin products catalog with stock, prices, and status",
        altEs:
          "Nexus Web Store — Catálogo admin de productos con stock, precios y estado",
      },
      {
        src: "/project-previews/nexus-admin-crm-r20261126.webp",
        alt: "Nexus Web Store — Admin CRM with customer list, spend, and order history",
        altEs:
          "Nexus Web Store — CRM admin con clientes, gasto y historial de pedidos",
      },
      {
        src: "/project-previews/nexus-admin-cupones-r20261126.webp",
        alt: "Nexus Web Store — Admin coupons and 2x1 promo with usage and validity",
        altEs:
          "Nexus Web Store — Cupones y promo 2x1 admin con usos y vigencia",
      },
    ],
    en: {
      category: "Personal SaaS Product",
      statusLabel: "Live Demo",
      productionSince: null as string | null,
      role: "Personal SaaS-oriented product (not client work)",
      summary: "A ready-to-use online store: catalog, cart, payments and a dashboard to run it.",
      usage:
        "Public demo includes a navigable demo storefront with sample data — not a real paid customer store.",
      problem:
        "I wanted a store I could offer any business without starting from scratch. It takes payments with Mercado Pago or Stripe, sends automatic emails for every purchase and has a dashboard to add products and see sales.",
      result:
        "Live personal SaaS-oriented platform in production with several isolated stores and a navigable demo storefront.",
    },
    es: {
      category: "Producto SaaS personal",
      statusLabel: "Demo activa",
      productionSince: null as string | null,
      role: "Producto personal orientado a SaaS (no es trabajo para un cliente)",
      summary: "Tienda online lista para usar: catálogo, carrito, pagos y un panel para administrarla.",
      usage:
        "La demo pública incluye una tienda demo navegable con datos de ejemplo; no es una tienda de un cliente pago.",
      problem:
        "Quería una tienda que pudiera ofrecerle a cualquier negocio sin empezar de cero. Tiene cobro con Mercado Pago o Stripe, emails automáticos de cada compra y un panel para cargar productos y ver ventas.",
      result:
        "Plataforma personal orientada a SaaS en producción con varias tiendas aisladas y una tienda demo navegable.",
    },
  },
  {
    id: "snatch-coach",
    title: "Snatch Coach",
    stack: ["Expo", "React Native", "TypeScript", "MediaPipe Pose", "Expo Router", "AsyncStorage"],
    demoUrl: null as string | null,
    productionUrl: null as string | null,
    repoUrl: "https://github.com/matiasmorenog/snatch-coach",
    previewImage: "/project-previews/snatch-coach-screens-r20261216.webp",
    previewImages: [
      {
        src: "/project-previews/snatch-coach-screens-r20261216.webp",
        alt: "Snatch Coach — Real app screens: home with local history, result with score and a cue over the detected skeleton, and the recording guide",
        altEs:
          "Snatch Coach — Pantallas reales de la app: inicio con historial local, resultado con puntaje y una corrección sobre el esqueleto detectado, y la guía para grabar",
      },
      {
        src: "/project-previews/snatch-coach-phases-r20261216.webp",
        alt: "Snatch Coach — The six phases of the lift detected from the pose, with the points taken off in each one",
        altEs:
          "Snatch Coach — Las seis fases del movimiento detectadas por la pose, con los puntos que resta cada una",
      },
      {
        src: "/project-previews/snatch-coach-pipeline-r20261216.webp",
        alt: "Snatch Coach — How the analysis runs on the phone: record, pose, phases, rules and score, plus what comes next",
        altEs:
          "Snatch Coach — Cómo corre el análisis en el celular: grabar, pose, fases, reglas y puntaje, y lo que sigue",
      },
    ],
    en: {
      category: "Personal R&D · Mobile",
      statusLabel: "Prototype",
      productionSince: null as string | null,
      role: "Personal R&D project, in progress (not client work)",
      summary: "Mobile app that analyzes an Olympic snatch from a phone video and scores the technique.",
      usage:
        "It is a working prototype: it runs on my phone as a development build, it isn't published in the stores and it has no users. The code is public.",
      problem:
        "I train Olympic weightlifting and wanted quick feedback on my technique without depending on a coach watching every lift. You record the snatch or pick a clip, the phone finds the body's position on each frame with MediaPipe, splits the lift into six phases and checks rules for each one. It returns a score out of 100 and corrections in Spanish. Everything runs on the phone, with no server.",
      result:
        "Recording, analysis, score and local history already work. Next: tune the rules with more real lifts, since the limits are still estimates, and analyze while recording instead of afterwards.",
    },
    es: {
      category: "I+D personal · Mobile",
      statusLabel: "Prototipo",
      productionSince: null as string | null,
      role: "Proyecto personal de I+D, en desarrollo (no es trabajo para un cliente)",
      summary: "App mobile que analiza un snatch de halterofilia desde un video del celular y puntúa la técnica.",
      usage:
        "Es un prototipo que funciona: corre en mi celular como versión de desarrollo, no está publicado en las tiendas y no tiene usuarios. El código es público.",
      problem:
        "Entreno halterofilia y quería una devolución rápida de mi técnica sin depender de que un coach mire cada levantamiento. Grabás el snatch o elegís un clip, el celular detecta la posición del cuerpo en cada cuadro con MediaPipe, separa el movimiento en seis fases y revisa reglas en cada una. Devuelve un puntaje sobre 100 y correcciones en castellano. Todo corre en el teléfono, sin servidor.",
      result:
        "Ya funcionan la grabación, el análisis, el puntaje y el historial local. Lo próximo: ajustar las reglas con más levantamientos reales, porque los límites todavía son estimados, y analizar mientras grabás en vez de después.",
    },
  },
] as const;

export const experience = [
  {
    id: "freelance",
    stack: ["Next.js", "TypeScript", "Expo", "PostgreSQL", "Prisma"],
    en: {
      role: "Independent Software Engineer",
      company: "Freelance & personal projects",
      periodDisplay: "Jun 2026 – Present",
      durationDisplay: "ongoing",
      highlights: [
        "Rocha (freelance B2B platform with an LLM assistant) and Nexus (personal multi-tenant SaaS e-commerce) — see Projects for detail.",
        "Also: brand and website for Lucas Vial (earthmoving company), Coach app (Expo, on-device pose training) and this portfolio.",
      ],
    },
    es: {
      role: "Desarrollador de Software Independiente",
      company: "Freelance y proyectos propios",
      periodDisplay: "Jun 2026 – Actualidad",
      durationDisplay: "en curso",
      highlights: [
        "Rocha (freelance B2B, con asistente LLM) y Nexus (SaaS e-commerce multi-tenant personal) — detalle en Proyectos.",
        "También: marca y web para Lucas Vial (movimiento de suelos), Coach app (Expo, pose on-device) y este portfolio.",
      ],
    },
  },
  {
    id: "ine",
    stack: ["React", "Vue.js", "TypeScript", "Jest", "Web Workers"],
    en: {
      role: "Frontend Developer",
      company: "INE",
      periodDisplay: "Mar 2022 – Jul 2025",
      durationDisplay: "3 yrs 5 mos",
      highlights: [
        "Built production React, Vue.js, and TypeScript apps for an online learning platform serving 150,000+ users.",
        "Delivered about a year of B2B frontend work — responsive UIs and REST API integrations.",
        "Applied frontend performance techniques (lazy loading, code splitting, memoization, request and render optimization) with regular code reviews.",
      ],
    },
    es: {
      role: "Desarrollador Frontend",
      company: "INE",
      periodDisplay: "Mar 2022 – Jul 2025",
      durationDisplay: "3 años y 5 meses",
      highlights: [
        "Desarrollé apps en producción con React, Vue.js y TypeScript para una plataforma de formación online con más de 150.000 usuarios.",
        "Aporté cerca de un año de frontend B2B — interfaces responsive e integración con APIs REST.",
        "Apliqué técnicas de rendimiento frontend (lazy loading, code splitting, memoization, optimización de requests y render) con code reviews regulares.",
      ],
    },
  },
  {
    id: "santander",
    stack: ["SQL", "Stored Procedures"],
    en: {
      role: "Software Developer",
      company: "Santander",
      periodDisplay: "Dec 2021 – Feb 2022",
      durationDisplay: "3 months",
      highlights: [
        "Supported SQL stored-procedure maintenance while completing technical onboarding and training in Santander's development environment.",
      ],
    },
    es: {
      role: "Desarrollador de Software",
      company: "Santander",
      periodDisplay: "Dic 2021 – Feb 2022",
      durationDisplay: "3 meses",
      highlights: [
        "Tareas de mantenimiento sobre stored procedures SQL mientras completaba el onboarding técnico y las capacitaciones en el entorno de desarrollo de Santander.",
      ],
    },
  },
  {
    id: "genetrics",
    stack: ["React", "Material UI", "REST APIs"],
    en: {
      role: "Software Developer",
      company: "Genetrics",
      periodDisplay: "Jul 2021 – Sep 2021",
      durationDisplay: "3 months",
      highlights: [
        "React and Material UI healthcare apps from scratch, including patient registration with Argentine DNI/barcode scanning and a Hospital Austral COVID-19 reporting frontend.",
      ],
    },
    es: {
      role: "Desarrollador de Software",
      company: "Genetrics",
      periodDisplay: "Jul 2021 – Sep 2021",
      durationDisplay: "3 meses",
      highlights: [
        "Aplicaciones de salud con React y Material UI desde cero, incluyendo registro de pacientes con DNI/código de barras y el frontend de reporte COVID-19 de Hospital Austral.",
      ],
    },
  },
  {
    id: "envone",
    stack: ["Vue.js", "Node.js", "Express", "PostgreSQL", "MySQL"],
    en: {
      role: "Full-Stack Developer",
      company: "Envone",
      periodDisplay: "Jul 2015 – Jun 2021",
      durationDisplay: "6 years",
      highlights: [
        "Spent six years building and maintaining a multi-module B2B industrial machinery platform across Vue.js, Node.js, Express, Sequelize, MySQL, and later PostgreSQL.",
        "Co-designed a role- and record-based permissions system controlling read, edit, and sharing between users.",
        "Contributed to the Ember.js → Vue.js 2 migration and integration tests with Mocha and Cypress.",
      ],
    },
    es: {
      role: "Desarrollador Full-Stack",
      company: "Envone",
      periodDisplay: "Jul 2015 – Jun 2021",
      durationDisplay: "6 años",
      highlights: [
        "Seis años construyendo y manteniendo una plataforma B2B multi-módulo de maquinaria industrial con Vue.js, Node.js, Express, Sequelize, MySQL y luego PostgreSQL.",
        "Co-diseñé un sistema de permisos por roles y registros (lectura, edición y compartición entre usuarios).",
        "Participé en la migración Ember.js → Vue.js 2 y en tests de integración con Mocha y Cypress.",
      ],
    },
  },
] as const;

export const ui = {
  en: {
    skipLink: "Skip to content",
    nav: {
      projects: "Projects",
      process: "How I work",
      experience: "Experience",
      about: "About",
      faq: "FAQ",
      contact: "Contact",
      cta: "Say hello",
    },
    hero: {
      title: "Matías Moreno.",
      role: "Software Engineer",
      pitch: "I build custom websites and systems that help your business run better.",
      cta: "See my work",
      scrollHint: "Scroll",
      imageAlt: "Illustration of Matías at his desk in Tigre, coding, with his dog Kuma lying beside him",
      chips: ["Tigre, Buenos Aires", "Frontend-focused · Full-stack experienced"],
      intro: {
        label: "Loading portfolio",
        lines: [
          "booting system",
          "loading fonts",
          "applying the warm terminal palette",
          "compiling experience",
          "loading projects",
          "laying out the work steps",
          "setting up the desk",
          "waking kuma up",
          "kuma: ready",
        ],
        enter: "Tap to enter",
        orKey: "or press",
        skip: "Click, Enter or Esc to skip",
      },
    },
    projects: {
      titleBefore: "Some of the projects",
      titleMark: "I've built",
      subtitle: "Custom systems, demos and concepts. Take a look at the screens.",
      live: "Live",
      demo: "Live Demo",
      production: "Production",
      repo: "Source",
      result: "Result",
      problem: "Context",
      role: "Role",
      openProject: "Open project",
      close: "Close",
      previousImage: "Previous image",
      nextImage: "Next image",
      nextLabel: "Next",
      nextTitle: "Your project could be next",
      nextStatus: "Open to projects",
      nextSummary: "Have a system in mind? This is how we build it together, in four steps.",
      nextCta: "See how I work",
      nextHint: "next: tell me your idea",
      openDemo: "Open live demo",
    },
    process: {
      title: "How I work",
      titleMark: "work",
      subtitle: "From your idea to your site online, in four simple steps.",
      giantLabel: "Steps",
      stepWord: "Step",
      kumaIntroLabel: "Placeholder — Kuma pointing (intro)",
      terminal: {
        subtitle: "What working with me looks like, step by step.",
        windowTitle: "matias@tigre: ~/your-project",
        done: "done, it's online! Shall we start the next one?",
        steps: [
          { cmd: "here's what I need", user: "you", checks: ["what you want to achieve", "examples you like, if any"] },
          { cmd: "I'll put together a proposal", user: "matías", checks: ["what the project includes", "how it will look and work"] },
          { cmd: "we try it and adjust", user: "matías & you", checks: ["progress you can try", "changes based on your feedback"] },
          { cmd: "your site goes live", user: "matías", checks: ["your site online", "a walkthrough of how to use it"] },
        ],
      },
      steps: [
        {
          side: "Your part",
          mine: false,
          title: "Tell me your idea",
          body: "Tell me what you want to achieve, who it's for and what you like about other sites. A short chat is enough to start; logos, photos or examples help if you have them.",
          highlight: "A short chat",
          kumaLabel: "Placeholder — Kuma with brief (left)",
          kumaSide: "left" as const,
        },
        {
          side: "My part",
          mine: true,
          title: "We make a plan",
          body: "I propose what the project includes, how it will look and work, and when you'll see progress. Before I build anything, you already know what you'll get.",
          highlight: "you already know what you'll get",
          kumaLabel: "Placeholder — Kuma with notebook (right)",
          kumaSide: "right" as const,
        },
        {
          side: "Together",
          mine: false,
          title: "We build it together",
          body: "I keep showing you progress you can open and try. You tell me what you like and what you'd change, and we adjust as we go.",
          highlight: "progress you can open and try",
          kumaLabel: "Placeholder — Kuma reviewing demo (left)",
          kumaSide: "left" as const,
        },
        {
          side: "My part",
          mine: true,
          title: "We put it online",
          body: "We publish your site so your customers can see it, I show you how to use it, and I'm around if you want to add more later.",
          highlight: "I'm around",
          kumaLabel: "Placeholder — Kuma celebrating launch (right)",
          kumaSide: "right" as const,
        },
      ],
    },
    experience: {
      title: "Experience",
      subtitle: "From freelance products to long-running production platforms.",
      giantLabel: "Path",
      folder: "~/experience",
      stackPrompt: "stack --list",
    },
    about: {
      title: "Who I am",
      giantLabel: "Profile",
      body: [
        "Software Engineer with 10+ years of experience building production web applications across SaaS, B2B, healthcare, banking, and industrial platforms.",
        "Strong frontend background in React, TypeScript, Vue.js, and web performance, combined with full-stack experience in Next.js, Node.js, REST APIs, and PostgreSQL.",
        "Based in Tigre, Buenos Aires. Available for freelance and full-time. Open to remote work.",
      ],
      education: "Advanced Technician Degree in Programming — UTN · 2012–2015",
      languages: "Languages: Spanish (Native), English (B2 — Professional Working Proficiency)",
      portraitLabel: "Placeholder — animated Matías portrait",
      kumaLabel: "Placeholder — dog Kuma",
    },
    faq: {
      title: "Questions",
      items: [
        {
          q: "What kind of work do you do?",
          a: "Websites, online stores and custom systems, from your business's page to an ordering system like Rocha's.",
        },
        {
          q: "Are you available?",
          a: "Yes — available for freelance and full-time roles. Open to remote work.",
        },
        {
          q: "Where are you based?",
          a: "Tigre, Buenos Aires, Argentina.",
        },
        {
          q: "What is your stack?",
          a: "React, TypeScript, Next.js, JavaScript, Node.js, Vue.js, PostgreSQL, Express, Zustand, Git — frontend-strong with full-stack delivery experience.",
        },
        {
          q: "How do I start a conversation?",
          a: "Copy my email or write to me on WhatsApp or LinkedIn. If you want to tell me about your idea in detail, email is best.",
        },
      ],
    },
    contact: {
      title: "Let's talk",
      subtitle: "Got an idea or a project? Write to me and let's talk.",
      copyEmail: "Copy email",
      emailCopied: "Email copied",
      whatsapp: "WhatsApp",
      linkedin: "LinkedIn",
      github: "GitHub",
    },
    cv: {
      label: "Download CV",
      href: "/cv/Matias_Moreno_CV_ATS_EN.pdf",
    },
    footer: {
      note: "Built with Next.js and GSAP · Tigre, Buenos Aires.",
      sections: "Sections",
      social: "Social",
    },
    langSwitch: "ES",
  },
  es: {
    skipLink: "Ir al contenido",
    nav: {
      projects: "Proyectos",
      process: "Cómo trabajo",
      experience: "Experiencia",
      about: "Sobre mí",
      faq: "FAQ",
      contact: "Contacto",
      cta: "Hablemos",
    },
    hero: {
      title: "Matías Moreno.",
      role: "Desarrollador de Software",
      pitch: "Creo webs y sistemas a medida para que tu negocio funcione mejor.",
      cta: "Ver trabajos",
      scrollHint: "Deslizá",
      imageAlt: "Ilustración de Matías programando en su escritorio en Tigre, con su perra Kuma echada al lado",
      chips: ["Tigre, Buenos Aires", "Foco frontend · Experiencia full-stack"],
      intro: {
        label: "Cargando portfolio",
        lines: [
          "iniciando sistema",
          "cargando fuentes",
          "aplicando la paleta terminal cálida",
          "compilando experiencia",
          "cargando proyectos",
          "armando los pasos de trabajo",
          "preparando el escritorio",
          "despertando a kuma",
          "kuma: lista",
        ],
        enter: "Tocá para entrar",
        orKey: "o apretá",
        skip: "Clic, Enter o Esc para saltear",
      },
    },
    projects: {
      titleBefore: "Algunos de los proyectos que",
      titleMark: "construí",
      subtitle: "Sistemas a medida, demos y conceptos. Mirá las pantallas.",
      live: "En vivo",
      demo: "Ver demo",
      production: "Producción",
      repo: "Código",
      result: "Resultado",
      problem: "Contexto",
      role: "Rol",
      openProject: "Abrir proyecto",
      close: "Cerrar",
      previousImage: "Imagen anterior",
      nextImage: "Imagen siguiente",
      nextLabel: "Próximo",
      nextTitle: "Tu proyecto puede ser el próximo",
      nextStatus: "Abierto a proyectos",
      nextSummary: "¿Tenés un sistema en mente? Así lo armamos juntos, en cuatro pasos.",
      nextCta: "Ver cómo trabajo",
      nextHint: "siguiente: contame tu idea",
      openDemo: "Abrir demo en vivo",
    },
    process: {
      title: "Cómo trabajo",
      titleMark: "trabajo",
      subtitle: "De tu idea a tu web online, en cuatro pasos simples.",
      giantLabel: "Pasos",
      stepWord: "Paso",
      kumaIntroLabel: "Placeholder — Kuma señalando (intro)",
      terminal: {
        subtitle: "Así es trabajar conmigo, paso a paso.",
        windowTitle: "matias@tigre: ~/tu-proyecto",
        done: "¡listo, ya está online! ¿Arrancamos el próximo?",
        steps: [
          { cmd: "te cuento qué necesito", user: "vos", checks: ["qué querés lograr", "ejemplos que te gusten, si tenés"] },
          { cmd: "te armo una propuesta", user: "matías", checks: ["qué incluye el proyecto", "cómo se va a ver y usar"] },
          { cmd: "lo probamos y ajustamos", user: "matías y vos", checks: ["avances para probar", "cambios según lo que me digas"] },
          { cmd: "tu web sale online", user: "matías", checks: ["tu web online", "te explico cómo usarla"] },
        ],
      },
      steps: [
        {
          side: "Tu parte",
          mine: false,
          title: "Contame tu idea",
          body: "Contame qué querés lograr, para quién es y qué te gusta de otras webs. Con una charla corta alcanza para arrancar; si tenés logo, fotos o ejemplos, mejor.",
          highlight: "una charla corta",
          kumaLabel: "Placeholder — Kuma con brief (izquierda)",
          kumaSide: "left" as const,
        },
        {
          side: "Mi parte",
          mine: true,
          title: "Armamos el plan",
          body: "Te propongo qué incluye el proyecto, cómo se va a ver y usar, y cuándo vas a ver avances. Antes de construir, ya sabés qué vas a recibir.",
          highlight: "ya sabés qué vas a recibir",
          kumaLabel: "Placeholder — Kuma con notebook (derecha)",
          kumaSide: "right" as const,
        },
        {
          side: "Juntos",
          mine: false,
          title: "Lo construimos juntos",
          body: "Te voy mostrando avances que podés abrir y probar. Me decís qué te gusta y qué cambiarías, y ajustamos sobre la marcha.",
          highlight: "avances que podés abrir y probar",
          kumaLabel: "Placeholder — Kuma revisando demo (izquierda)",
          kumaSide: "left" as const,
        },
        {
          side: "Mi parte",
          mine: true,
          title: "Lo ponemos online",
          body: "Publicamos tu web para que la vean tus clientes, te explico cómo usarla y quedo disponible si después querés sumar cosas.",
          highlight: "quedo disponible",
          kumaLabel: "Placeholder — Kuma celebrando launch (derecha)",
          kumaSide: "right" as const,
        },
      ],
    },
    experience: {
      title: "Experiencia",
      subtitle: "De productos freelance a plataformas en producción de largo aliento.",
      giantLabel: "Camino",
      folder: "~/experiencia",
      stackPrompt: "stack --list",
    },
    about: {
      title: "Quién soy",
      giantLabel: "Perfil",
      body: [
        "Desarrollador de Software con más de 10 años de experiencia desarrollando aplicaciones web en producción para plataformas SaaS, B2B, salud, banca y sector industrial.",
        "Sólida experiencia frontend con React, TypeScript, Vue.js y optimización de rendimiento web, combinada con experiencia full-stack en Next.js, Node.js, APIs REST y PostgreSQL.",
        "Basado en Tigre, Buenos Aires. Disponible freelance y full-time. Abierto a remoto.",
      ],
      education: "Técnico Superior en Programación — UTN · 2012–2015",
      languages: "Idiomas: Español (nativo), Inglés (B2 — profesional)",
      portraitLabel: "Placeholder — retrato animado de Matías",
      kumaLabel: "Placeholder — perro Kuma",
    },
    faq: {
      title: "Preguntas",
      items: [
        {
          q: "¿Qué tipo de trabajo hacés?",
          a: "Webs, tiendas online y sistemas a medida, desde la página de tu negocio hasta un sistema de pedidos como el de Rocha.",
        },
        {
          q: "¿Estás disponible?",
          a: "Sí — disponible para freelance y full-time. Abierto a remoto.",
        },
        {
          q: "¿Dónde estás?",
          a: "Tigre, Buenos Aires, Argentina.",
        },
        {
          q: "¿Cuál es tu stack?",
          a: "React, TypeScript, Next.js, JavaScript, Node.js, Vue.js, PostgreSQL, Express, Zustand, Git — fuerte en frontend con experiencia full-stack.",
        },
        {
          q: "¿Cómo empiezo una conversación?",
          a: "Copiá mi email o escribime por WhatsApp o LinkedIn. Si querés contarme tu idea con detalle, mejor por email.",
        },
      ],
    },
    contact: {
      title: "Hablemos",
      subtitle: "¿Tenés una idea o un proyecto? Escribime y lo charlamos.",
      copyEmail: "Copiar email",
      emailCopied: "Email copiado",
      whatsapp: "WhatsApp",
      linkedin: "LinkedIn",
      github: "GitHub",
    },
    cv: {
      label: "Descargar CV",
      href: "/cv/Matias_Moreno_CV_ATS_ES.pdf",
    },
    footer: {
      note: "Hecho con Next.js y GSAP · Tigre, Buenos Aires.",
      sections: "Secciones",
      social: "Redes",
    },
    langSwitch: "EN",
  },
} as const;

export type UiCopy = (typeof ui)[Locale];

export function getUi(locale: Locale): UiCopy {
  return ui[locale];
}

export function localePath(locale: Locale, hash = "") {
  const base = locale === "en" ? "/" : `/${locale}`;
  return hash ? `${base}${hash}` : base;
}
