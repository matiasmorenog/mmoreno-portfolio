export type Locale = "en" | "es";

export const LOCALES: Locale[] = ["en", "es"];
export const DEFAULT_LOCALE: Locale = "en";

/** Canonical production host until cutover (also used for metadata/hreflang). */
export const SITE_URL = "https://mmoreno-portfolio.vercel.app";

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
    stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "NextAuth", "Tailwind CSS"],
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
      summary: "B2B ordering & quotes for a multi-location bakery — live in production.",
      usage:
        "Public demo uses its own development database with no real customer data. Demo authentication lets you explore customer and administrator accounts with different roles and permissions.",
      problem:
        "Wholesale orders were managed through WhatsApp and Excel, without customer self-service or centralized administration. I met face-to-face with the client to understand the business problem, then designed and shipped the full wholesale ordering flow so customers can place orders themselves — with per-customer pricing, stock visibility, quotes delivered as PDFs, Excel sync for existing ops, and push alerts for admins — replacing the WhatsApp/Excel back-and-forth.",
      result:
        "In daily use by 4 ordering locations; 61 wholesale orders (delivery notes) processed in Nov 2026.",
    },
    es: {
      category: "Comercial / Producción",
      statusLabel: "En producción",
      productionSince: "En producción desde jul 2026",
      role: "Desarrollador de Software Independiente — trabajo comercial en producción",
      summary: "Pedidos y cotizaciones B2B para panadería multi-sucursal — en producción.",
      usage:
        "La demo pública usa su propia base de desarrollo y no contiene datos reales de clientes. Incluye autenticación demo para explorar cuentas de cliente y administrador con distintos roles y permisos.",
      problem:
        "Los pedidos mayoristas se gestionaban por WhatsApp y Excel, sin autogestión para clientes ni administración centralizada. Trabajé presencialmente con el cliente para entender el problema de negocio y, a partir de eso, diseñé y entregué el flujo completo de pedidos mayoristas para que los clientes carguen pedidos solos — con precios por cliente, visibilidad de stock, cotizaciones en PDF, sync con Excel para la operación existente y avisos push para administración — reemplazando el ida y vuelta por WhatsApp/Excel.",
      result:
        "En uso diario por 4 sucursales; 61 pedidos mayoristas (remitos) procesados en noviembre 2026.",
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
      summary: "Multi-tenant SaaS e-commerce — storefront, admin, payments, live demo.",
      usage:
        "Public demo includes a navigable demo storefront with sample data — not a real paid customer store.",
      problem:
        "Needed a production-shaped multi-tenant e-commerce foundation with storefront, checkout, merchant administration, payments, and reusable SaaS-oriented capabilities. Built a multi-tenant storefront and merchant admin with store-level isolation, checkout, payments (Mercado Pago / Stripe), transactional email (Resend), and media storage (Vercel Blob) shaped for a reusable SaaS path — plus a navigable demo storefront to show the full experience.",
      result:
        "Live personal SaaS-oriented platform in production with several isolated stores and a navigable demo storefront.",
    },
    es: {
      category: "Producto SaaS personal",
      statusLabel: "Demo activa",
      productionSince: null as string | null,
      role: "Producto personal orientado a SaaS (no es trabajo para un cliente)",
      summary: "E-commerce SaaS multi-tenant — tienda, admin, pagos, demo navegable.",
      usage:
        "La demo pública incluye una tienda demo navegable con datos de ejemplo; no es una tienda de un cliente pago.",
      problem:
        "Necesitaba una base e-commerce multi-tenant con forma de producción: storefront, checkout, administración comercial, pagos y capacidades reutilizables orientadas a SaaS. Armé storefront multi-tenant y admin comercial con aislamiento por tienda, checkout, pagos (Mercado Pago / Stripe), email transaccional (Resend) y media (Vercel Blob) orientados a un camino SaaS reutilizable — más una tienda demo navegable para mostrar la experiencia completa.",
      result:
        "Plataforma personal orientada a SaaS en producción con varias tiendas aisladas y una tienda demo navegable.",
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
      highlights: [
        "Rocha (freelance B2B platform) and Nexus (personal multi-tenant SaaS e-commerce) — see Projects for detail.",
        "Also: Coach app (Expo, on-device pose training) and this portfolio.",
      ],
    },
    es: {
      role: "Desarrollador de Software Independiente",
      company: "Freelance y proyectos propios",
      periodDisplay: "Jun 2026 – Actualidad",
      highlights: [
        "Rocha (freelance B2B) y Nexus (SaaS e-commerce multi-tenant personal) — detalle en Proyectos.",
        "También: Coach app (Expo, pose on-device) y este portfolio.",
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
      highlights: [
        "Supported SQL stored-procedure maintenance while completing technical onboarding and training in Santander's development environment.",
      ],
    },
    es: {
      role: "Desarrollador de Software",
      company: "Santander",
      periodDisplay: "Dic 2021 – Feb 2022",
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
      highlights: [
        "React and Material UI healthcare apps from scratch, including patient registration with Argentine DNI/barcode scanning and a Hospital Austral COVID-19 reporting frontend.",
      ],
    },
    es: {
      role: "Desarrollador de Software",
      company: "Genetrics",
      periodDisplay: "Jul 2021 – Sep 2021",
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
      pitch: "I build production web products with React, TypeScript, Next.js and Node.js.",
      cta: "See my work",
      scrollHint: "Scroll to enter the monitor",
      imageAlt: "Illustration of Matías at his desk in Tigre, coding, with his dog Kuma lying beside him",
      chips: ["Tigre, Buenos Aires", "Frontend-focused · Full-stack experienced"],
      intro: {
        label: "Loading portfolio",
        lines: ["loading projects", "setting up the desk", "kuma: ready"],
        enter: "Tap to enter",
        orKey: "or press",
        skip: "Click, Enter or Esc to skip",
      },
    },
    projects: {
      titleBefore: "Some of the products that are",
      titleMark: "already online",
      subtitle: "A few builds already shipping — peek the screens.",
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
      openDemo: "Open live demo",
    },
    process: {
      title: "How I work",
      titleMark: "work",
      subtitle: "From your brief to a production-ready product — four clear steps.",
      giantLabel: "Steps",
      stepWord: "Step",
      kumaIntroLabel: "Placeholder — Kuma pointing (intro)",
      terminal: {
        subtitle: "What a project with me looks like, one command at a time.",
        windowTitle: "matias@tigre: ~/your-project",
        done: "live in production. Next one?",
        steps: [
          { cmd: "npx brief", checks: ["goals and users", "references, if you have them"] },
          { cmd: "plan --scope --milestones", checks: ["scope agreed", "technical and UX direction"] },
          { cmd: "build --iterate", checks: ["reviewable demos", "feedback on every slice"] },
          { cmd: "deploy --prod", checks: ["live in production", "handoff and next steps"] },
        ],
      },
      steps: [
        {
          side: "Your part",
          mine: false,
          title: "Tell me the problem",
          body: "Share goals, users, constraints, and references. A short brief or a call is enough to start — logos, flows, or competitor links help when you have them.",
          kumaLabel: "Placeholder — Kuma with brief (left)",
          kumaSide: "left" as const,
        },
        {
          side: "My part",
          mine: true,
          title: "Shape the approach",
          body: "I clarify scope, propose a technical and UX direction, and agree on milestones. You see how the product should feel before we commit to full build.",
          kumaLabel: "Placeholder — Kuma with notebook (right)",
          kumaSide: "right" as const,
        },
        {
          side: "Together",
          mine: false,
          title: "Build and iterate",
          body: "I ship in reviewable slices — frontend-strong, full-stack when needed — so you can click through demos, give feedback, and steer priorities as we go.",
          kumaLabel: "Placeholder — Kuma reviewing demo (left)",
          kumaSide: "left" as const,
        },
        {
          side: "My part",
          mine: true,
          title: "Launch and hand off",
          body: "We put it in production, cover the basics for handoff, and leave a clear path for follow-up work if you want ongoing changes.",
          kumaLabel: "Placeholder — Kuma celebrating launch (right)",
          kumaSide: "right" as const,
        },
      ],
    },
    experience: {
      title: "Experience",
      subtitle: "From freelance products to long-running production platforms.",
      giantLabel: "Path",
    },
    about: {
      title: "Who I am",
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
          a: "Production web applications with a strong React/TypeScript/Next.js frontend focus, plus full-stack delivery with Node.js, REST APIs, and PostgreSQL. Recent work includes Rocha (B2B ordering) and Nexus (multi-tenant SaaS e-commerce).",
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
          a: "Copy the email below, write on WhatsApp, or reach out on LinkedIn. Prefer email for longer briefs.",
        },
      ],
    },
    contact: {
      title: "Let's talk",
      subtitle: "Freelance, full-time, or a quick product chat — happy to connect.",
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
      pitch: "Construyo productos web en producción con React, TypeScript, Next.js y Node.js.",
      cta: "Ver trabajos",
      scrollHint: "Deslizá para entrar al monitor",
      imageAlt: "Ilustración de Matías programando en su escritorio en Tigre, con su perra Kuma echada al lado",
      chips: ["Tigre, Buenos Aires", "Foco frontend · Experiencia full-stack"],
      intro: {
        label: "Cargando portfolio",
        lines: ["cargando proyectos", "preparando el escritorio", "kuma: lista"],
        enter: "Tocá para entrar",
        orKey: "o apretá",
        skip: "Clic, Enter o Esc para saltear",
      },
    },
    projects: {
      titleBefore: "Algunos de los productos que",
      titleMark: "ya están online",
      subtitle: "Algunos builds ya en producción — mirá las pantallas.",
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
      openDemo: "Abrir demo en vivo",
    },
    process: {
      title: "Cómo trabajo",
      titleMark: "trabajo",
      subtitle: "De tu brief a un producto en producción — cuatro pasos claros.",
      giantLabel: "Pasos",
      stepWord: "Paso",
      kumaIntroLabel: "Placeholder — Kuma señalando (intro)",
      terminal: {
        subtitle: "Así se ve un proyecto conmigo, comando por comando.",
        windowTitle: "matias@tigre: ~/tu-proyecto",
        done: "en producción. ¿El próximo?",
        steps: [
          { cmd: "npx brief", checks: ["objetivos y usuarios", "referencias, si las tenés"] },
          { cmd: "plan --alcance --hitos", checks: ["alcance acordado", "dirección técnica y de UX"] },
          { cmd: "build --iterar", checks: ["demos para revisar", "feedback en cada entrega"] },
          { cmd: "deploy --prod", checks: ["online en producción", "handoff y próximos pasos"] },
        ],
      },
      steps: [
        {
          side: "Tu parte",
          mine: false,
          title: "Contame el problema",
          body: "Compartí objetivos, usuarios, restricciones y referencias. Un brief corto o una llamada alcanza para arrancar — logo, flujos o links de competencia ayudan si los tenés.",
          kumaLabel: "Placeholder — Kuma con brief (izquierda)",
          kumaSide: "left" as const,
        },
        {
          side: "Mi parte",
          mine: true,
          title: "Armo el enfoque",
          body: "Aclaro alcance, propongo dirección técnica y de UX, y acordamos hitos. Ves cómo debería sentirse el producto antes de comprometer el build completo.",
          kumaLabel: "Placeholder — Kuma con notebook (derecha)",
          kumaSide: "right" as const,
        },
        {
          side: "Juntos",
          mine: false,
          title: "Construyo e itero",
          body: "Entrego en cortes revisables — fuerte en frontend, full-stack cuando hace falta — para que puedas recorrer demos, dar feedback y ajustar prioridades sobre la marcha.",
          kumaLabel: "Placeholder — Kuma revisando demo (izquierda)",
          kumaSide: "left" as const,
        },
        {
          side: "Mi parte",
          mine: true,
          title: "Lanzo y entrego",
          body: "Lo llevamos a producción, dejo lo básico para el handoff y un camino claro si después querés cambios puntuales o seguimiento.",
          kumaLabel: "Placeholder — Kuma celebrando launch (derecha)",
          kumaSide: "right" as const,
        },
      ],
    },
    experience: {
      title: "Experiencia",
      subtitle: "De productos freelance a plataformas en producción de largo aliento.",
      giantLabel: "Camino",
    },
    about: {
      title: "Quién soy",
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
          a: "Aplicaciones web en producción con foco frontend en React/TypeScript/Next.js, más entrega full-stack con Node.js, APIs REST y PostgreSQL. Trabajo reciente: Rocha (pedidos B2B) y Nexus (SaaS e-commerce multi-tenant).",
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
          a: "Copiá el email, escribime por WhatsApp o LinkedIn. Preferí email para briefs más largos.",
        },
      ],
    },
    contact: {
      title: "Hablemos",
      subtitle: "Freelance, full-time o una charla rápida de producto — escribinme.",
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
