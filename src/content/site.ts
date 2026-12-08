export type Locale = "en" | "es";

export const LOCALES: Locale[] = ["en", "es"];
export const DEFAULT_LOCALE: Locale = "en";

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
    es: "Ingeniero de Software | React, TypeScript, Next.js y Node.js",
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
    en: {
      category: "Commercial / Production",
      statusLabel: "Live",
      productionSince: "In production since Jul 2026",
      summary:
        "Production B2B ordering and quotation platform for a multi-location bakery, replacing WhatsApp/Excel wholesale workflows with customer self-service, PDF quotes, web push, and centralized administration.",
      result:
        "In daily use by 4 ordering locations; 61 wholesale orders (delivery notes) processed in Nov 2026.",
    },
    es: {
      category: "Comercial / Producción",
      statusLabel: "En producción",
      productionSince: "En producción desde jul 2026",
      summary:
        "Plataforma B2B de pedidos y cotizaciones en producción para una panadería con múltiples sucursales, con autogestión, PDFs, push y administración centralizada.",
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
    en: {
      category: "Personal SaaS Product",
      statusLabel: "Live Demo",
      productionSince: null as string | null,
      summary:
        "Production multi-tenant SaaS e-commerce platform with several isolated stores and integrations for Mercado Pago, Stripe, Resend, and Vercel Blob. Includes a navigable demo storefront.",
      result:
        "Live personal SaaS-oriented platform in production with several isolated stores and a navigable demo storefront.",
    },
    es: {
      category: "Producto SaaS personal",
      statusLabel: "Demo activa",
      productionSince: null as string | null,
      summary:
        "Plataforma SaaS e-commerce multi-tenant en producción con varias tiendas aisladas e integraciones con Mercado Pago, Stripe, Resend y Vercel Blob. Incluye una tienda demo navegable.",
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
      periodDisplay: "Aug 2025 – Present",
      highlights: [
        "Freelance and personal product work since Aug 2025 — no employment gap after INE.",
        "Rocha (freelance B2B platform) and Nexus (personal multi-tenant SaaS e-commerce) — see Projects for detail.",
        "Also: Coach app (Expo, on-device pose training), this portfolio, and Moreno Hub (job-application automation/tracking).",
      ],
    },
    es: {
      role: "Ingeniero de Software Independiente",
      company: "Freelance y proyectos propios",
      periodDisplay: "Ago 2025 – Actualidad",
      highlights: [
        "Freelance y productos propios desde ago 2025 — sin hueco laboral luego de INE.",
        "Rocha (freelance B2B) y Nexus (SaaS e-commerce multi-tenant personal) — detalle en Proyectos.",
        "También: Coach app (Expo, pose on-device), este portfolio y Moreno Hub (automatizar/trackear postulaciones).",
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
      experience: "Experience",
      about: "About",
      faq: "FAQ",
      contact: "Contact",
      cta: "Say hello",
    },
    hero: {
      title: "Soy Matías.",
      role: "Software Engineer for 10+ years.",
      pitch:
        "I build production web applications with a strong frontend focus and full-stack experience across SaaS, B2B, and modern web products.",
      cta: "Enter my universe",
      scrollHint: "Scroll",
      chips: ["10+ years of experience", "Frontend-focused · Full-stack experienced"],
    },
    projects: {
      titleBefore: "Some of the products that are",
      titleMark: "already online",
      live: "Live",
      demo: "Live Demo",
      production: "Production",
      repo: "Source",
      result: "Result",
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
    footer: {
      note: "Rewrite in progress — production still serves v1 until cutover.",
      sections: "Sections",
      social: "Social",
    },
    langSwitch: "ES",
  },
  es: {
    skipLink: "Ir al contenido",
    nav: {
      projects: "Proyectos",
      experience: "Experiencia",
      about: "Sobre mí",
      faq: "FAQ",
      contact: "Contacto",
      cta: "Hablemos",
    },
    hero: {
      title: "Soy Matías.",
      role: "Ingeniero de Software hace más de 10 años.",
      pitch:
        "Desarrollo aplicaciones web en producción con una fuerte especialización frontend y experiencia full-stack en productos SaaS, B2B y aplicaciones web modernas.",
      cta: "Entrá a mi universo",
      scrollHint: "Scroll",
      chips: ["Más de 10 años de experiencia", "Foco frontend · Experiencia full-stack"],
    },
    projects: {
      titleBefore: "Algunos de los productos que",
      titleMark: "ya están online",
      live: "En vivo",
      demo: "Ver demo",
      production: "Producción",
      repo: "Código",
      result: "Resultado",
    },
    experience: {
      title: "Experiencia",
      subtitle: "De productos freelance a plataformas en producción de largo aliento.",
      giantLabel: "Camino",
    },
    about: {
      title: "Quién soy",
      body: [
        "Ingeniero de Software con más de 10 años de experiencia desarrollando aplicaciones web en producción para plataformas SaaS, B2B, salud, banca y sector industrial.",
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
    footer: {
      note: "Rewrite en curso — producción sigue en v1 hasta el cutover.",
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
