import { PAGE_SEO, meta } from "../content/seo.mjs";
import { TRACKS, METHOD } from "../content/services.mjs";
import { METRICS, TECH } from "../content/engineering.mjs";
import { LEARNING } from "../content/labs.mjs";
import {
  t,
  tx,
  esc,
  tr,
  route,
  hero,
  secHead,
  ficha,
  notice,
  pad,
  page,
  closing,
  breadcrumbSchema,
  webPage,
  personSchema,
  organizationSchema,
  orgRef,
  projectPath,
  external,
  ROUTES,
  SITE,
  UI,
  absolute,
} from "./base.mjs";
import { serviceRows, methodList } from "./security.mjs";

/* ---------- Engineering ---------- */
export function engineering(lang) {
  const _ = tr(lang);
  const trail = [[route("engineering", lang), t(PAGE_SEO.engineering.h1, lang)]];
  const metrics = METRICS.map(([n, label, where]) => `<li><strong>${esc(n)}</strong><span>${t(label, lang)}</span><small class="mono">${t(where, lang)}</small></li>`).join("");
  const groups = TECH.map(
    (g) => `<details class="tech">
  <summary><span class="mono">${g.code}</span><strong>${t(g.name, lang)}</strong></summary>
  <p>${t(g.why, lang)}</p>
  <div class="table-scroll"><table class="spec"><thead><tr><th scope="col">${_("Tecnología", "Technology")}</th><th scope="col">${_("Cómo se usa", "How it is used")}</th><th scope="col">${_("Dónde", "Where")}</th></tr></thead><tbody>
  ${g.rows.map(([a, b, c]) => `<tr><th scope="row">${t(a, lang)}</th><td>${t(b, lang)}</td><td class="mono">${t(c, lang)}</td></tr>`).join("")}
  </tbody></table></div>
</details>`,
  ).join("");

  const body = `
${hero({
  lang,
  trail,
  kicker: _("Desarrollo de software", "Software development"),
  h1: _("Desarrollo full-stack de aplicaciones web, SaaS y APIs", "Full-stack development of web apps, SaaS and APIs"),
  lead: _("Next.js, React, TypeScript, Supabase y PostgreSQL, con Row Level Security, pruebas automatizadas y CI/CD en cada proyecto.", "Next.js, React, TypeScript, Supabase and PostgreSQL, with Row Level Security, automated testing and CI/CD on every project."),
  side: ficha([
    [_("Para quién", "For whom"), _("Negocios y profesionales sin equipo técnico propio", "Businesses and professionals without an in-house tech team")],
    [_("Código", "Code"), _("En un repositorio a nombre del cliente", "In a repository owned by the client")],
    [_("Modalidad", "Mode"), _("Remoto", "Remote")],
  ]),
})}
<section class="section" aria-labelledby="e-services">
  <div class="wrap">
    ${secHead("01", "e-services", _("Servicios de desarrollo", "Development services"))}
    ${serviceRows("engineering", lang)}
  </div>
</section>
<section class="section" aria-labelledby="e-metrics">
  <div class="wrap">
    ${secHead("02", "e-metrics", _("Evidencia contada en el código", "Evidence counted in the code"), _("Contado en los repositorios el 17 de noviembre de 2026.", "Counted in the repositories on 17 November 2026."))}
    <ul class="metrics">${metrics}</ul>
  </div>
</section>
<section class="section" aria-labelledby="e-method">
  <div class="wrap">
    ${secHead("03", "e-method", _("Cómo se trabaja un proyecto", "How a project runs"))}
    ${methodList("engineering", lang)}
  </div>
</section>
<section class="section" aria-labelledby="e-tech">
  <div class="wrap">
    ${secHead("04", "e-tech", _("Tecnología por disciplina", "Technology by discipline"))}
    <div class="tech-list">${groups}</div>
  </div>
</section>
${closing(lang, { track: "engineering" })}`;

  return page({
    lang,
    paths: ROUTES.engineering,
    current: "engineering",
    ...meta("engineering", lang),
    body,
    schema: [webPage("WebPage", lang, route("engineering", lang), tx(PAGE_SEO.engineering.h1, lang), tx(PAGE_SEO.engineering.description, lang)), breadcrumbSchema(lang, trail)],
  });
}

/* ---------- About ---------- */
export function about(lang) {
  const _ = tr(lang);
  const trail = [[route("about", lang), t(PAGE_SEO.about.h1, lang)]];
  const principles = [
    [_("Seguridad por diseño", "Security by design"), _("Modelado de amenazas, permisos y validación antes de la interfaz.", "Threat modeling, permissions and validation before the interface.")],
    [_("Evidencia verificable", "Verifiable evidence"), _("Código, pruebas y capturas que respaldan cada afirmación.", "Code, tests and screenshots behind every claim.")],
    [_("Pruebas autorizadas", "Authorized testing"), _("Solo sistemas con autorización escrita del propietario.", "Only systems with the owner's written authorization.")],
    [_("Propiedad del cliente", "Client ownership"), _("Repositorio, accesos y documentación a nombre del cliente.", "Repository, access and documentation in the client's name.")],
  ];
  const stack = [
    [_("Frontend", "Frontend"), ["Next.js", "React", "TypeScript", "Astro", "Tailwind CSS"]],
    [_("Backend y datos", "Backend & data"), ["Node.js", "Supabase", "PostgreSQL", "Row Level Security", "Prisma", "Zod"]],
    [_("Calidad y DevOps", "Quality & DevOps"), ["Vitest", "Playwright", "pgTAP", "GitHub Actions", "Cloudflare", "Vercel"]],
    [_("Seguridad", "Security"), ["OWASP ASVS", "OWASP WSTG", "API Security Top 10", "LLM Top 10", "STRIDE", "Python"]],
  ];

  const body = `
${hero({
  lang,
  trail,
  kicker: t(UI.tagline, lang),
  h1: _("CodeGurex crea software y lo protege", "CodeGurex builds software and secures it"),
  lead: _(
    "CodeGurex diseña, desarrolla y protege aplicaciones web, plataformas SaaS y APIs. Crea y opera sus propios productos y desarrolla software para clientes desde 2022.",
    "CodeGurex designs, builds and secures web applications, SaaS platforms and APIs. It creates and runs its own products and has built software for clients since 2022.",
  ),
  side: ficha([
    [_("Fundador", "Founder"), esc(SITE.person)],
    [_("Productos propios", "In-house products"), "BARBUS · PhishVigia · PREZ · SonoraTrino"],
    [_("Especialidad", "Focus"), _("Desarrollo full-stack y seguridad de aplicaciones y APIs", "Full-stack development and application and API security")],
    [_("Clientes desde", "Clients since"), "2022"],
    [_("Modalidad", "Work mode"), _("Remoto · Clientes de cualquier país", "Remote · Clients in any country")],
  ]),
})}
<section class="section" aria-labelledby="a-story">
  <div class="wrap split">
    <div>${secHead("01", "a-story", _("Qué hace CodeGurex", "What CodeGurex does"))}</div>
    <div class="prose">
      <p class="big">${_(
        "CodeGurex trabaja en todo el ciclo: arquitectura, base de datos, backend, interfaz, despliegue y pruebas de seguridad. Esa visión completa es la que aplica al construir sus productos y al auditar aplicaciones de terceros.",
        "CodeGurex works across the whole lifecycle: architecture, database, backend, interface, deployment and security testing. It applies that end-to-end view to its own products and to auditing other teams' applications.",
      )}</p>
      <p>${_(
        "Productos propios: BARBUS (SaaS de gestión para barberías), PhishVigia (vigilancia de dominios que imitan una marca, open source), PREZ (rendimiento deportivo y salud, en desarrollo) y SonoraTrino (aprender trompeta, beta). Trabajos para clientes: el catálogo mayorista BRISEL, el sitio del consultorio ADULAM y un CRM comercial a medida.",
        "In-house products: BARBUS (management SaaS for barbershops), PhishVigia (monitoring for domains that imitate a brand, open source), PREZ (sports performance and health, in development) and SonoraTrino (learning the trumpet, beta). Client work: the BRISEL wholesale catalog, the ADULAM practice website and a custom sales CRM.",
      )}</p>
    </div>
  </div>
</section>
<section class="section" aria-labelledby="a-founder">
  <div class="wrap split">
    <div>${secHead("02", "a-founder", _("Fundador", "Founder"))}</div>
    <div class="prose">
      <p class="big">${esc(SITE.person)}</p>
      <p>${_(
        "Fundó CodeGurex y dirige el desarrollo y la seguridad de sus proyectos. Desarrollador full-stack especializado en seguridad de aplicaciones y APIs, desarrolla software para clientes desde 2022.",
        "Founded CodeGurex and leads development and security on its projects. A full-stack developer specialised in application and API security, building software for clients since 2022.",
      )}</p>
    </div>
  </div>
</section>
<section class="section" aria-labelledby="a-stack">
  <div class="wrap">
    ${secHead("03", "a-stack", _("Stack técnico", "Tech stack"))}
    <div class="grid-4 spec-grid">${stack.map(([h, items]) => `<div><h3 class="mono">${h}</h3><ul class="tags">${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("")}</div>
  </div>
</section>
<section class="section" aria-labelledby="a-principles">
  <div class="wrap">
    ${secHead("04", "a-principles", _("Principios de trabajo", "Working principles"))}
    <ul class="grid-4 cells">${principles.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join("")}</ul>
  </div>
</section>
<section class="section" aria-labelledby="a-learning">
  <div class="wrap split">
    <div>${secHead("05", "a-learning", _("Formación del fundador", "Founder's training"))}
      <p class="muted"><small>${_("Preparación en curso; no se presentan como certificaciones obtenidas.", "In progress; not presented as certifications held.")}</small></p>
    </div>
    <ul class="tags">${LEARNING.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>
  </div>
</section>
<section class="section" aria-labelledby="a-links">
  <div class="wrap split">
    <div>${secHead("06", "a-links", _("Perfiles y contacto", "Profiles and contact"))}</div>
    ${ficha([
      ["GitHub", external(SITE.github, "github.com/gurexdev")],
      ["LinkedIn", external(SITE.linkedin, "linkedin.com/in/gurexdev")],
      ["Facebook", external(SITE.facebook, "facebook.com/CodeGurex")],
      ["Instagram", external(SITE.instagram, "@codegurex.co")],
      [_("Correo", "Email"), `<a href="mailto:${SITE.email}">${SITE.email}</a>`],
    ])}
  </div>
</section>
${closing(lang)}`;

  return page({
    lang,
    paths: ROUTES.about,
    current: "about",
    ...meta("about", lang),
    body,
    schema: [
      { ...webPage("AboutPage", lang, route("about", lang), tx(PAGE_SEO.about.title, lang), tx(PAGE_SEO.about.description, lang)), mainEntity: orgRef },
      organizationSchema(lang),
      personSchema(lang),
      breadcrumbSchema(lang, trail),
    ],
  });
}

export { absolute };
