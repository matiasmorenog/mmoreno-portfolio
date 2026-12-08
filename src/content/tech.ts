export type TechKey =
  | "nextjs"
  | "typescript"
  | "prisma"
  | "postgresql"
  | "nextauth"
  | "tailwindcss"
  | "mercadopago"
  | "stripe"
  | "resend"
  | "vercelblob"
  | "zustand"
  | "react"
  | "nodejs"
  | "vue"
  | "express"
  | "git"
  | "jest"
  | "cypress"
  | "mysql"
  | "javascript"
  | "vercel";

type TechMeta = {
  key: TechKey;
  label: string;
  icon: string;
};

const techByKey: Record<TechKey, TechMeta> = {
  nextjs: { key: "nextjs", label: "Next.js", icon: "/tech-icons/nextjs-on-dark.png" },
  typescript: {
    key: "typescript",
    label: "TypeScript",
    icon: "/tech-icons/typescript-on-dark.png",
  },
  prisma: { key: "prisma", label: "Prisma", icon: "/tech-icons/prisma-on-dark.png" },
  postgresql: {
    key: "postgresql",
    label: "PostgreSQL",
    icon: "/tech-icons/postgresql-on-dark.png",
  },
  nextauth: { key: "nextauth", label: "NextAuth", icon: "/tech-icons/nextauth-on-dark.png" },
  tailwindcss: {
    key: "tailwindcss",
    label: "Tailwind CSS",
    icon: "/tech-icons/tailwindcss-on-dark.png",
  },
  mercadopago: {
    key: "mercadopago",
    label: "Mercado Pago",
    icon: "/tech-icons/mercadopago-on-dark.png",
  },
  stripe: { key: "stripe", label: "Stripe", icon: "/tech-icons/stripe-on-dark.png" },
  resend: { key: "resend", label: "Resend", icon: "/tech-icons/resend-on-dark.png" },
  vercelblob: {
    key: "vercelblob",
    label: "Vercel Blob",
    icon: "/tech-icons/vercelblob-on-dark.png",
  },
  zustand: { key: "zustand", label: "Zustand", icon: "/tech-icons/zustand-on-dark.png" },
  react: { key: "react", label: "React", icon: "/tech-icons/react-on-dark.png" },
  nodejs: { key: "nodejs", label: "Node.js", icon: "/tech-icons/nodejs-on-dark.png" },
  vue: { key: "vue", label: "Vue.js", icon: "/tech-icons/vue-on-dark.png" },
  express: { key: "express", label: "Express", icon: "/tech-icons/express-on-dark.png" },
  git: { key: "git", label: "Git", icon: "/tech-icons/git-on-dark.png" },
  jest: { key: "jest", label: "Jest", icon: "/tech-icons/jest-on-dark.png" },
  cypress: { key: "cypress", label: "Cypress", icon: "/tech-icons/cypress-on-dark.png" },
  mysql: { key: "mysql", label: "MySQL", icon: "/tech-icons/mysql-on-dark.png" },
  javascript: {
    key: "javascript",
    label: "JavaScript",
    icon: "/tech-icons/javascript-on-dark.png",
  },
  vercel: { key: "vercel", label: "Vercel", icon: "/tech-icons/vercel-on-dark.png" },
};

const labelToKey: Record<string, TechKey> = {
  "Next.js": "nextjs",
  TypeScript: "typescript",
  Prisma: "prisma",
  PostgreSQL: "postgresql",
  NextAuth: "nextauth",
  "Tailwind CSS": "tailwindcss",
  "Mercado Pago": "mercadopago",
  Stripe: "stripe",
  Resend: "resend",
  "Vercel Blob": "vercelblob",
  Zustand: "zustand",
  React: "react",
  "Node.js": "nodejs",
  "Vue.js": "vue",
  Express: "express",
  Git: "git",
  Jest: "jest",
  Cypress: "cypress",
  MySQL: "mysql",
  JavaScript: "javascript",
  Vercel: "vercel",
};

export function resolveTechItems(labels: readonly string[]): Array<TechMeta | { label: string }> {
  return labels.map((label) => {
    const key = labelToKey[label];
    if (key) return techByKey[key];
    return { label };
  });
}
