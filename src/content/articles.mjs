import { L } from "./site.mjs";

// Blog articles. Written from CodeGurex's verifiable experience; no invented prices,
// client results or statistics. Block types: ["p", text] ["h2", text] ["ul", [items]]
// ["ol", [items]] ["code", language, source] ["note", text]
// ["sources", [[label, url], ...]] (last block: official documentation the article relies on).
// Editorial rules and the publishing procedure: docs/ARTICLES_PLAYBOOK.md.

export const AUTHOR = {
  name: "José Alejandro Gutiérrez Guerrero",
  role: L("Full-Stack Developer & Cybersecurity", "Full-Stack Developer & Cybersecurity"),
};

export const ARTICLES = [
  {
    id: "nextjs-content-security-policy",
    slug: L("csp-nextjs-cabeceras-seguridad", "nextjs-content-security-policy-headers"),
    title: L("CSP en Next.js: cabeceras de seguridad sin romper la web", "Next.js Content Security Policy without breaking your app"),
    h1: L(
      "Content Security Policy en Next.js: nonce, modo informe y cabeceras de seguridad sin romper la web",
      "Next.js Content Security Policy: nonces, report-only mode and security headers without breaking your app",
    ),
    description: L(
      "Cómo configurar una Content Security Policy con nonce y cabeceras de seguridad en Next.js 16, probarla en modo informe y activarla sin romper la aplicación.",
      "How to set a nonce-based Content Security Policy and security headers in Next.js 16, test it in report-only mode and enforce it without breaking your app.",
    ),
    published: "2026-12-31",
    updated: "2026-12-31",
    topic: L("Ciberseguridad", "Cybersecurity"),
    related: [["service", "application-security"], ["service", "web-applications"], ["research", "secure-nextjs-server-actions"], ["research", "website-security-checklist"]],
    body: [
      ["p", L(
        "Una Content Security Policy (CSP) le dice al navegador qué scripts, estilos, imágenes y conexiones puede usar una página. Si un atacante consigue inyectar un script en tu HTML, el navegador se niega a ejecutarlo. La documentación de Next.js la presenta como protección frente a cross-site scripting, clickjacking y otras inyecciones de código.",
        "A Content Security Policy (CSP) tells the browser which scripts, styles, images and connections a page may use. If an attacker manages to inject a script into your HTML, the browser refuses to run it. The Next.js docs describe it as protection against cross-site scripting, clickjacking and other code injection attacks.",
      )],
      ["p", L(
        "El problema es que una CSP mal configurada rompe la aplicación: scripts de Next.js bloqueados, hidratación fallida, analítica que deja de cargar. En esta guía monto una CSP con nonce en Next.js 16.5.3, la pruebo primero en modo informe y después la activo. Todo el código lo compilé, lo ejecuté y lo probé en Chromium.",
        "The catch is that a misconfigured CSP breaks the app: blocked Next.js scripts, failed hydration, analytics that stop loading. In this guide I set up a nonce-based CSP on Next.js 16.5.3, test it in report-only mode first and then enforce it. I built, ran and tested all the code in Chromium.",
      )],
      ["h2", L("Nonce, cabecera fija o SRI: qué opción elegir en Next.js", "Nonce, static header or SRI: which Next.js CSP approach to choose")],
      ["p", L(
        "Next.js documenta tres formas de aplicar una CSP. La diferencia está en lo seguras que son y en cómo afectan al renderizado:",
        "Next.js documents three ways to apply a CSP. They differ in how strict they are and how they affect rendering:",
      )],
      ["ul", [
        L(
          "Con nonce: la más estricta. Exige renderizado dinámico en todas las páginas, desactiva la generación estática y el ISR, impide el caché en CDN sin configuración adicional y no es compatible con Partial Prerendering.",
          "Nonce-based: the strictest. It requires dynamic rendering on every page, disables static generation and ISR, prevents CDN caching without extra setup and is incompatible with Partial Prerendering.",
        ),
        L(
          "Cabecera fija en next.config: mantiene las páginas estáticas, pero el ejemplo oficial usa 'unsafe-inline' en script-src, lo que deja pasar los scripts inline inyectados.",
          "Static header in next.config: keeps pages static, but the official example uses 'unsafe-inline' in script-src, which lets injected inline scripts through.",
        ),
        L(
          "Subresource Integrity (SRI): calcula hashes de los scripts en el build y permite una CSP estricta con páginas estáticas. Es experimental, solo funciona con el App Router y no cubre scripts generados en tiempo de ejecución.",
          "Subresource Integrity (SRI): hashes scripts at build time and allows a strict CSP with static pages. It is experimental, App Router only, and cannot handle scripts generated at runtime.",
        ),
      ]],
      ["p", L(
        "Para una aplicación con sesión de usuario y datos sensibles, que ya se renderiza de forma dinámica, el nonce es la opción natural. Es la que desarrollo en el resto del artículo.",
        "For an app with user sessions and sensitive data, which is already rendered dynamically, nonces are the natural fit. That is the approach the rest of this article follows.",
      )],
      ["h2", L("Cómo generar el nonce en el Proxy de Next.js 16", "How to generate the nonce in Next.js 16 Proxy")],
      ["p", L(
        "El nonce es una cadena aleatoria que cambia en cada petición. El Proxy (antes middleware) lo genera, lo mete en la política y pasa esa política tanto a la respuesta como a la petición que llega al renderizado. Parto del ejemplo oficial con tres cambios: modo informe por defecto, connect-src explícito y un endpoint de informes.",
        "The nonce is a random string that changes on every request. Proxy (formerly middleware) generates it, adds it to the policy and passes that policy both to the response and to the request that reaches rendering. I start from the official example with three changes: report-only by default, an explicit connect-src and a reporting endpoint.",
      )],
      ["code", "typescript", `// proxy.ts
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  // A fresh, unpredictable nonce for every request
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDev = process.env.NODE_ENV === "development";

  const csp = [
    "default-src 'self'",
    \`script-src 'self' 'nonce-\${nonce}' 'strict-dynamic'\${isDev ? " 'unsafe-eval'" : ""}\`,
    \`style-src 'self' \${isDev ? "'unsafe-inline'" : \`'nonce-\${nonce}'\`}\`,
    "img-src 'self' blob: data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
    "report-uri /api/csp-report",
  ].join("; ");

  // Start in report-only mode: the browser reports violations but blocks nothing
  const header = process.env.CSP_ENFORCE === "true"
    ? "Content-Security-Policy"
    : "Content-Security-Policy-Report-Only";

  // Next.js reads the nonce from the request header and adds it to its own scripts
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set(header, csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set(header, csp);
  return response;
}

export const config = {
  matcher: [
    {
      // Skip API routes, static files, image optimization and prefetches
      source: "/((?!api|_next/static|_next/image|favicon.ico).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};`],
      ["p", L(
        "Durante el renderizado, Next.js lee el nonce de la cabecera de la petición y lo añade a sus scripts, a los bundles de cada página y a los componentes Script que reciben la prop nonce. Comprobé en el código de Next.js 16.5.3 que, si no encuentra Content-Security-Policy, lo busca en Content-Security-Policy-Report-Only, así que el modo informe también funciona.",
        "During rendering, Next.js reads the nonce from the request header and adds it to its own scripts, to each page's bundles and to Script components that receive the nonce prop. I checked the Next.js 16.5.3 source: if it finds no Content-Security-Policy header, it falls back to Content-Security-Policy-Report-Only, so report-only mode works too.",
      )],
      ["p", L(
        "'strict-dynamic' hace que los scripts que cargan los scripts con nonce hereden esa confianza, y que se ignoren las listas como 'self'. 'unsafe-eval' solo se añade en desarrollo, porque React lo usa para depurar y, según la documentación, ni React ni Next.js usan eval en producción.",
        "'strict-dynamic' makes scripts loaded by nonce-bearing scripts inherit that trust, and makes allowlists such as 'self' be ignored. 'unsafe-eval' is only added in development, because React uses it for debugging and, according to the docs, neither React nor Next.js uses eval in production.",
      )],
      ["h2", L("Cómo usar el nonce en tus propios scripts", "How to use the nonce in your own scripts")],
      ["p", L(
        "Los scripts de Next.js reciben el nonce solos, pero los tuyos no. Léelo con headers() y pásalo al componente Script. La página tiene que renderizarse en cada petición; connection() lo garantiza.",
        "Next.js scripts get the nonce automatically, but yours do not. Read it with headers() and pass it to the Script component. The page has to render on every request, and connection() guarantees that.",
      )],
      ["code", "typescript", `// app/page.tsx
import { connection } from "next/server";
import { headers } from "next/headers";
import Script from "next/script";
import { Counter } from "./counter/counter";

export default async function Page() {
  // Nonces need a fresh render per request, so opt out of static rendering
  await connection();
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <main>
      <h1>CSP test</h1>
      <Counter />
      {/* Your own inline script: it only runs if it carries the nonce */}
      <Script id="app-config" nonce={nonce} strategy="afterInteractive">
        {\`window.__appReady = true;\`}
      </Script>
    </main>
  );
}`],
      ["h2", L("Cómo probar la CSP en modo informe antes de activarla", "How to test the CSP in report-only mode before enforcing it")],
      ["p", L(
        "Con Content-Security-Policy-Report-Only el navegador no bloquea nada: solo informa de lo que habría bloqueado. Así puedes desplegar la política, recoger las infracciones reales durante unos días y corregirlas antes de activarla. Este Route Handler recibe los informes que envía el navegador:",
        "With Content-Security-Policy-Report-Only the browser blocks nothing: it only reports what it would have blocked. That lets you deploy the policy, collect real violations for a few days and fix them before enforcing it. This Route Handler receives the reports the browser sends:",
      )],
      ["code", "typescript", `// app/api/csp-report/route.ts
// Receives violation reports sent by the browser (report-uri)
export async function POST(request: Request) {
  const body = await request.text();
  if (body.length > 10_000) return new Response(null, { status: 413 });
  try {
    const report = JSON.parse(body)["csp-report"] ?? {};
    console.warn("CSP violation", {
      directive: report["effective-directive"],
      blocked: report["blocked-uri"],
      page: report["document-uri"],
    });
  } catch {
    return new Response(null, { status: 400 });
  }
  return new Response(null, { status: 204 });
}`],
      ["p", L(
        "Lo probé con una página que simula un XSS: un script inline sin nonce dentro del HTML. En modo informe, la aplicación funcionó, el script se ejecutó y llegó el informe al endpoint. Con CSP_ENFORCE=true, el script inyectado quedó bloqueado, se envió el informe y la aplicación siguió funcionando.",
        "I tested it with a page that simulates XSS: an inline script without a nonce inside the HTML. In report-only mode the app worked, the script ran and the report reached the endpoint. With CSP_ENFORCE=true the injected script was blocked, the report was sent and the app kept working.",
      )],
      ["p", L(
        "En ambos modos los 11 scripts que generó Next.js llevaban el nonce correcto, el nonce cambiaba en cada petición, el componente cliente se hidrató y el script propio con nonce se ejecutó. El endpoint respondió 204 a un informe válido, 400 a un cuerpo que no es JSON y 413 a uno de 20 KB.",
        "In both modes all 11 scripts Next.js generated carried the correct nonce, the nonce changed on every request, the client component hydrated and my own nonce-bearing script ran. The endpoint answered 204 to a valid report, 400 to a non-JSON body and 413 to a 20 KB body.",
      )],
      ["note", L(
        "Dos detalles. En modo informe, Chromium avisa en la consola de que ignora upgrade-insecure-requests; es esperable y desaparece al activar la política. Y MDN marca report-uri como obsoleta en favor de report-to: si pones ambas, los navegadores que soportan report-to ignoran report-uri.",
        "Two details. In report-only mode Chromium logs that it ignores upgrade-insecure-requests; that is expected and goes away once the policy is enforced. And MDN marks report-uri as deprecated in favor of report-to: if you set both, browsers that support report-to ignore report-uri.",
      )],
      ["h2", L("Cabeceras de seguridad que conviene añadir en next.config", "Security headers worth adding in next.config")],
      ["p", L(
        "La CSP depende del nonce y vive en el Proxy. El resto de cabeceras son fijas y van mejor en next.config. Esta configuración pasó la comprobación de tipos de Next.js 16.5.3 y las cuatro cabeceras aparecieron en la respuesta:",
        "The CSP depends on the nonce, so it lives in Proxy. The other headers are fixed and fit better in next.config. This configuration passed the Next.js 16.5.3 type check and all four headers showed up in the response:",
      )],
      ["code", "typescript", `// next.config.ts
import type { NextConfig } from "next";

const securityHeaders = [
  // HTTPS only, for two years, including subdomains
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  // Do not guess content types (blocks MIME sniffing)
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Send only the origin to other sites, never the full URL
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Turn off browser features the app does not use
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;`],
      ["p", L(
        "Con includeSubDomains, todos los subdominios quedan obligados a usar HTTPS: la documentación de Next.js advierte que bloquea los que solo se sirven por HTTP. X-Frame-Options ya no hace falta, porque frame-ancestors de la CSP la sustituye. poweredByHeader: false elimina la cabecera x-powered-by, que en la prueba dejó de aparecer.",
        "With includeSubDomains every subdomain must use HTTPS: the Next.js docs warn that it blocks subdomains served only over HTTP. X-Frame-Options is no longer needed, because the CSP frame-ancestors directive supersedes it. poweredByHeader: false removes the x-powered-by header, which no longer appeared in my test.",
      )],
      ["h2", L("Errores comunes al configurar CSP en Next.js", "Common Next.js CSP mistakes")],
      ["ul", [
        L("Activar la política directamente en producción sin pasar por el modo informe.", "Enforcing the policy straight in production without a report-only phase."),
        L("Usar un nonce fijo o generado una sola vez: tiene que ser nuevo e impredecible en cada petición.", "Using a fixed nonce or one generated once: it must be new and unpredictable on every request."),
        L("Aplicar nonces a páginas estáticas: no hay petición en el build, así que no hay nonce que inyectar.", "Using nonces on static pages: there is no request at build time, so there is no nonce to inject."),
        L("Dejar 'unsafe-eval' o 'unsafe-inline' en producción porque eran necesarios en desarrollo.", "Leaving 'unsafe-eval' or 'unsafe-inline' in production because development needed them."),
        L("Olvidar el nonce en scripts propios o de terceros, como la analítica.", "Forgetting the nonce on your own or third-party scripts, such as analytics."),
        L("Un matcher del Proxy que deja fuera rutas que sirven HTML.", "A Proxy matcher that leaves out routes that serve HTML."),
      ]],
      ["h2", L("Cómo activar la CSP paso a paso", "How to roll out the CSP step by step")],
      ["ol", [
        L("Añade las cabeceras fijas en next.config y comprueba que aparecen en la respuesta.", "Add the fixed headers in next.config and check they appear in the response."),
        L("Despliega el Proxy en modo informe con el endpoint de informes.", "Deploy Proxy in report-only mode with the reporting endpoint."),
        L("Recorre la aplicación, incluidos el login, los pagos y la analítica, y revisa los informes.", "Walk through the app, including login, payments and analytics, and review the reports."),
        L("Corrige cada infracción: añade el nonce al script o el dominio a la directiva que corresponda.", "Fix each violation: add the nonce to the script or the domain to the matching directive."),
        L("Cuando ya no lleguen informes nuevos, activa la política con CSP_ENFORCE=true y sigue vigilando el endpoint.", "Once no new reports arrive, enforce the policy with CSP_ENFORCE=true and keep watching the endpoint."),
      ]],
      ["p", L(
        "Si necesitas revisar las cabeceras de seguridad y la CSP de tu aplicación Next.js, CodeGurex hace esa revisión con autorización por escrito, junto con el resto de controles de seguridad de la aplicación. Puedes escribir desde la página de contacto.",
        "If you need a review of your Next.js app's security headers and CSP, CodeGurex does it with written authorization, together with the rest of the application's security controls. You can get in touch from the contact page.",
      )],
      ["sources", [
        [L("Next.js: cómo configurar una Content Security Policy", "Next.js: How to set a Content Security Policy"), "https://nextjs.org/docs/app/guides/content-security-policy"],
        [L("Next.js: headers en next.config y cabeceras de seguridad", "Next.js: headers in next.config and security headers"), "https://nextjs.org/docs/app/api-reference/config/next-config-js/headers"],
        [L("MDN: Content-Security-Policy-Report-Only", "MDN: Content-Security-Policy-Report-Only"), "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy-Report-Only"],
        [L("MDN: directiva report-uri", "MDN: report-uri directive"), "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/report-uri"],
        [L("MDN: script-src y 'strict-dynamic'", "MDN: script-src and 'strict-dynamic'"), "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src"],
      ]],
    ],
  },
  {
    id: "secure-nextjs-server-actions",
    slug: L("seguridad-server-actions-nextjs-zod", "secure-nextjs-server-actions-zod"),
    title: L("Seguridad de Server Actions en Next.js: auth y Zod", "Secure Next.js Server Actions: auth, roles and Zod"),
    h1: L(
      "Seguridad de Server Actions en Next.js: autenticación, autorización y validación con Zod",
      "How to secure Next.js Server Actions: authentication, authorization and Zod validation",
    ),
    description: L(
      "Cómo proteger las Server Actions de Next.js: autenticar y autorizar dentro de cada acción, validar FormData con Zod 4 y evitar los errores que exponen datos.",
      "How to secure Next.js Server Actions: authenticate and authorize inside every action, validate FormData with Zod 4 and avoid the mistakes that expose data.",
    ),
    published: "2026-12-29",
    updated: "2026-12-29",
    topic: L("Ciberseguridad", "Cybersecurity"),
    related: [["service", "application-security"], ["service", "web-applications"], ["research", "nextjs-security-release-december-2026"], ["research", "nextjs-content-security-policy"]],
    body: [
      ["p", L(
        "Las Server Actions permiten que un formulario de Next.js llame a una función del servidor sin escribir una API. Es cómodo, pero esconde un detalle: cada acción es un endpoint que cualquiera puede llamar con una petición POST, haya o no un botón en la pantalla.",
        "Server Actions let a Next.js form call a server function without writing an API route. That convenience hides one detail: every action is an endpoint that anyone can call with a POST request, whether or not a button for it is on screen.",
      )],
      ["p", L(
        "En esta guía explico cómo protegerlas en tres capas: quién llama (autenticación), qué puede hacer sobre ese recurso (autorización) y qué datos manda (validación con Zod 4). Todo el código está probado con Next.js 16.5.3, React 19.3.1 y Zod 4.6.7.",
        "This guide covers three layers of protection: who is calling (authentication), what they may do to that resource (authorization) and what data they send (validation with Zod 4). All the code was tested with Next.js 16.5.3, React 19.3.1 and Zod 4.6.7.",
      )],
      ["h2", L("Por qué una Server Action es un endpoint público", "Why a Server Action is a public endpoint")],
      ["p", L(
        "La guía de seguridad de Next.js lo dice sin rodeos: una Server Action exportada se puede llamar con una petición POST directa, no solo desde la interfaz. Next.js genera identificadores cifrados y elimina del bundle las acciones que no se usan, pero pide tratarlas igualmente como accesibles y verificar la autenticación y la autorización dentro de cada una.",
        "The Next.js data security guide is blunt about it: an exported Server Action can be reached with a direct POST request, not only through your UI. Next.js generates encrypted IDs and strips unused actions from the client bundle, but it still tells you to treat every action as reachable and to verify authentication and authorization inside each one.",
      )],
      ["p", L(
        "La consecuencia más importante: comprobar la sesión en la página no protege las acciones definidas en esa página. La página decide qué interfaz se muestra; la acción es otra puerta de entrada y tiene que comprobar por su cuenta quién llama.",
        "The most important consequence: checking the session in a page does not protect the actions defined in that page. The page decides which UI is rendered; the action is a separate entry point and has to check the caller on its own.",
      )],
      ["h2", L("Cómo autenticar y autorizar dentro de cada Server Action", "How to authenticate and authorize inside every Server Action")],
      ["p", L(
        "Autenticar responde a si el usuario inició sesión. Autorizar responde a si ese usuario puede actuar sobre ese recurso concreto. Saltarse lo segundo produce un IDOR: un usuario cambia el identificador del formulario y modifica datos de otra cuenta.",
        "Authentication answers whether the user is signed in. Authorization answers whether that user may act on this specific resource. Skipping the second one creates an IDOR: a user changes the ID in the form and modifies another account's data.",
      )],
      ["p", L(
        "Next.js recomienda llevar estas comprobaciones a una capa de acceso a datos marcada con import \"server-only\", para que las acciones queden finas y la lógica de permisos viva en un solo sitio. En el ejemplo las dejo dentro de la acción para que se vea el orden completo.",
        "Next.js recommends moving these checks into a data access layer marked with import \"server-only\", so actions stay thin and permission logic lives in one place. In the example I keep them inside the action so the whole sequence is visible.",
      )],
      ["h2", L("Cómo validar FormData con Zod 4 en una Server Action", "How to validate FormData with Zod 4 in a Server Action")],
      ["p", L(
        "Este es un caso típico de un SaaS: renombrar un proyecto que pertenece a una organización. La acción sigue cuatro pasos en orden: autenticar, validar, autorizar y escribir solo los campos validados.",
        "Here is a typical SaaS case: renaming a project that belongs to an organization. The action runs four steps in order: authenticate, validate, authorize and write only the validated fields.",
      )],
      ["code", "typescript", `// app/projects/actions.ts
"use server";

import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

const RenameProject = z.object({
  projectId: z.uuid(),
  name: z.string().trim().min(1, "Name is required").max(80, "Use 80 characters or fewer"),
});

export type ActionState =
  | { ok: true }
  | { ok: false; message: string; fieldErrors?: Record<string, string[] | undefined> };

export async function renameProject(_prev: ActionState, formData: FormData): Promise<ActionState> {
  // 1. Authentication: the action is a public POST endpoint, not just a button
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Sign in to continue." };

  // 2. Validation: FormData comes from the client, so pick and check each field
  const parsed = RenameProject.safeParse({
    projectId: formData.get("projectId"),
    name: formData.get("name"),
  });
  if (!parsed.success) {
    return { ok: false, message: "Check the form.", fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  // 3. Authorization: the project must belong to the user's organization
  const project = await db.project.findById(parsed.data.projectId);
  if (!project || project.orgId !== user.orgId) {
    return { ok: false, message: "Project not found." };
  }
  if (user.role === "member") {
    return { ok: false, message: "Only owners and admins can rename projects." };
  }

  // 4. Mutation: write only the validated fields, and return only what the UI needs
  await db.project.update(project.id, { name: parsed.data.name });
  return { ok: true };
}`],
      ["p", L(
        "getCurrentUser y db representan tu sistema de sesión y tu base de datos. Para probar la acción los sustituí por versiones en memoria y la llamé directamente con FormData, como haría un atacante. Pasó cinco casos: usuario anónimo, datos inválidos, proyecto de otra organización, usuario sin permiso y un renombrado válido.",
        "getCurrentUser and db stand for your session system and your database. To test the action I replaced them with in-memory versions and called it directly with FormData, the way an attacker would. It passed five cases: anonymous user, invalid data, a project from another organization, a user without permission and a valid rename.",
      )],
      ["p", L(
        "En el caso válido envié además campos plan y orgId que el formulario no tiene. No llegaron a la base de datos, porque la acción lee cada campo por su nombre y escribe solo el nombre validado. Devolver \"Project not found\" para proyectos ajenos evita confirmar que ese identificador existe.",
        "In the valid case I also sent plan and orgId fields that the form does not have. They never reached the database, because the action reads each field by name and writes only the validated name. Returning \"Project not found\" for someone else's project avoids confirming that the ID exists.",
      )],
      ["note", L(
        "El ejemplo de la guía de formularios de Next.js usa invalid_type_error y error.flatten(), que son de Zod 3. En Zod 4, invalid_type_error ya no existe y .flatten() está obsoleto: usa z.flattenError(error) para formularios planos, o z.treeifyError(error) para estructuras anidadas.",
        "The Next.js forms guide example uses invalid_type_error and error.flatten(), which come from Zod 3. In Zod 4, invalid_type_error is gone and .flatten() is deprecated: use z.flattenError(error) for flat forms, or z.treeifyError(error) for nested structures.",
      )],
      ["h2", L("Cómo mostrar los errores en el formulario con useActionState", "How to show validation errors with useActionState")],
      ["p", L(
        "Con useActionState, la acción recibe el estado anterior como primer argumento y el formulario muestra lo que devuelve. Este componente cliente usa la acción anterior y pasa tsc en modo estricto contra los tipos de Next.js 16.5.3 y React 19.3.1.",
        "With useActionState, the action receives the previous state as its first argument and the form shows whatever it returns. This client component uses the action above and passes tsc in strict mode against the Next.js 16.5.3 and React 19.3.1 types.",
      )],
      ["code", "typescript", `// app/projects/rename-form.tsx
"use client";

import { useActionState } from "react";
import { renameProject, type ActionState } from "./actions";

const initialState: ActionState = { ok: true };

export function RenameForm({ projectId }: { projectId: string }) {
  const [state, formAction, pending] = useActionState(renameProject, initialState);

  return (
    <form action={formAction}>
      <input type="hidden" name="projectId" value={projectId} />
      <label htmlFor="name">Project name</label>
      <input id="name" name="name" required maxLength={80} />
      {!state.ok && state.fieldErrors?.name && <p role="alert">{state.fieldErrors.name[0]}</p>}
      {!state.ok && !state.fieldErrors && <p role="alert">{state.message}</p>}
      <button disabled={pending}>Save</button>
    </form>
  );
}`],
      ["p", L(
        "Los atributos required y maxLength mejoran la experiencia, pero no son seguridad: quien llama a la acción directamente no pasa por el formulario. El campo oculto projectId también lo puede cambiar cualquiera, y por eso la acción vuelve a comprobar a quién pertenece el proyecto.",
        "The required and maxLength attributes improve the experience, but they are not security: whoever calls the action directly never sees the form. Anyone can change the hidden projectId field too, which is why the action checks again who owns the project.",
      )],
      ["h2", L("Qué protege Next.js por ti y qué no", "What Next.js protects for you and what it does not")],
      ["p", L(
        "Contra CSRF, Next.js solo acepta Server Actions por POST y compara el host de la cabecera Origin con X-Forwarded-Host, o con Host si no existe. Si no coinciden, rechaza la petición. La documentación aclara que las peticiones sin cabecera Origin no pasan por esta comparación, así que no sustituye a la autenticación.",
        "Against CSRF, Next.js only accepts Server Actions over POST and compares the host in the Origin header with X-Forwarded-Host, or with Host when that is absent. A mismatch is rejected. The docs note that requests without an Origin header skip this comparison, so it does not replace authentication.",
      )],
      ["p", L(
        "El cuerpo de la petición está limitado a 1 MB por defecto. Las variables que una acción definida dentro de un componente captura de su entorno se cifran antes de viajar al cliente, aunque Next.js advierte que no conviene confiar solo en ese cifrado para proteger valores sensibles.",
        "The request body is limited to 1 MB by default. Variables that an action defined inside a component captures from its scope are encrypted before they travel to the client, although Next.js warns against relying on that encryption alone to protect sensitive values.",
      )],
      ["p", L(
        "Si alojas la aplicación en varios servidores, cada instancia puede acabar con una clave de cifrado distinta. Para ese caso, Next.js permite fijar una clave compartida con la variable de entorno NEXT_SERVER_ACTIONS_ENCRYPTION_KEY.",
        "If you self-host across several servers, each instance may end up with a different encryption key. For that case Next.js lets you set one shared key with the NEXT_SERVER_ACTIONS_ENCRYPTION_KEY environment variable.",
      )],
      ["p", L(
        "Si un proxy o una CDN sirve la aplicación con otro host, o una acción recibe archivos, se ajusta en next.config. Ambas opciones siguen bajo experimental.serverActions. Esta configuración pasa la comprobación de tipos de Next.js 16.5.3:",
        "If a proxy or CDN serves the app under a different host, or an action receives files, you adjust it in next.config. Both options still live under experimental.serverActions. This configuration passes the Next.js 16.5.3 type check:",
      )],
      ["code", "typescript", `// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Only if a proxy or CDN serves the app under another host
      allowedOrigins: ["app.example.com"],
      // Default is 1 MB; raise it only for actions that receive files
      bodySizeLimit: "2mb",
    },
  },
};

export default nextConfig;`],
      ["h2", L("Errores comunes en Server Actions", "Common Server Action security mistakes")],
      ["ul", [
        L("Comprobar la sesión solo en la página o en el Proxy y no dentro de la acción.", "Checking the session only in the page or in Proxy, not inside the action."),
        L("Comprobar que hay sesión, pero no que el recurso pertenece a ese usuario u organización.", "Checking that a session exists but not that the resource belongs to that user or organization."),
        L("Pasar Object.fromEntries(formData) directamente al update: el cliente puede añadir campos como role, plan u orgId.", "Passing Object.fromEntries(formData) straight to the update: the client can add fields such as role, plan or orgId."),
        L("Devolver el registro completo de la base de datos. Lo que retorna una acción se serializa y llega al navegador.", "Returning the full database record. Whatever an action returns is serialized and sent to the browser."),
        L("Fiarse del campo oculto con el identificador o de los atributos HTML de validación.", "Trusting the hidden ID field or HTML validation attributes."),
        L("Acciones caras, como enviar correos, sin límite de peticiones.", "Expensive actions, such as sending email, without rate limiting."),
      ]],
      ["h2", L("Checklist para revisar tus Server Actions", "Checklist for reviewing your Server Actions")],
      ["ol", [
        L("Busca todos los archivos con \"use server\" y las acciones definidas dentro de componentes.", "Find every file with \"use server\" and every action defined inside a component."),
        L("Confirma que cada acción obtiene el usuario de la sesión en el servidor, nunca de un campo del formulario.", "Confirm each action reads the user from the server-side session, never from a form field."),
        L("Comprueba que cada acción verifica que el recurso pertenece al usuario o a su organización y que su rol lo permite.", "Check that each action verifies the resource belongs to the user or their organization and that their role allows it."),
        L("Valida cada campo con un esquema de Zod y escribe solo los datos validados.", "Validate every field with a Zod schema and write only the validated data."),
        L("Revisa qué devuelve cada acción y recórtalo a lo que la interfaz necesita.", "Review what each action returns and trim it to what the UI needs."),
        L("Prueba las acciones llamándolas directamente, sin pasar por la interfaz, con un usuario de otra organización.", "Test the actions by calling them directly, without the UI, as a user from another organization."),
      ]],
      ["p", L(
        "Si necesitas una revisión de seguridad de tu aplicación Next.js, incluidas las Server Actions, el control de acceso y la validación de datos, CodeGurex hace esa revisión con autorización por escrito. Puedes escribir desde la página de contacto.",
        "If you want a security review of your Next.js app, including Server Actions, access control and input validation, CodeGurex does it with written authorization. You can get in touch from the contact page.",
      )],
      ["sources", [
        [L("Next.js: guía de seguridad de datos", "Next.js: Data Security guide"), "https://nextjs.org/docs/app/guides/data-security"],
        [L("Next.js: formularios con Server Actions", "Next.js: Forms with Server Actions"), "https://nextjs.org/docs/app/guides/forms"],
        [L("Next.js: referencia de serverActions en next.config", "Next.js: serverActions config reference"), "https://nextjs.org/docs/app/api-reference/config/next-config-js/serverActions"],
        [L("Zod: formato de errores (z.flattenError)", "Zod: Formatting errors (z.flattenError)"), "https://zod.dev/error-formatting"],
        [L("Zod 4: cambios respecto a Zod 3", "Zod 4: migration guide and changelog"), "https://zod.dev/v4/changelog"],
      ]],
    ],
  },
  {
    id: "pgbouncer-security-release-december-2026",
    slug: L("pgbouncer-1-26-2-vulnerabilidades-supabase", "pgbouncer-1-26-2-security-fixes-supabase"),
    title: L("PgBouncer 1.26.2: vulnerabilidades y aviso de Supabase", "PgBouncer 1.26.2 security fixes and the Supabase pooler"),
    h1: L(
      "PgBouncer 1.26.2: qué vulnerabilidades corrige, qué cambió en Supabase y cómo revisar tus roles de PostgreSQL",
      "PgBouncer 1.26.2: what it fixes, what changed in the Supabase pooler and how to audit your Postgres roles",
    ),
    description: L(
      "PgBouncer 1.26.2 corrige diez vulnerabilidades y Supabase ya parcheó su pooler. Cómo saber si te afecta, revisar roles en PostgreSQL y actualizar.",
      "PgBouncer 1.26.2 fixes ten vulnerabilities and Supabase has patched its dedicated pooler. How to check exposure, audit Postgres roles and upgrade.",
    ),
    published: "2026-12-24",
    updated: "2026-12-24",
    topic: L("Ciberseguridad", "Cybersecurity"),
    related: [["service", "infrastructure-security"], ["service", "application-security"], ["research", "supabase-rls"], ["research", "nextjs-security-release-december-2026"]],
    body: [
      ["p", L(
        "El 15 de diciembre de 2026 PgBouncer publicó la versión 1.26.2, que corrige diez vulnerabilidades. Varias permiten iniciar sesión sin la contraseña correcta o ejecutar consultas con los permisos de otro usuario. Dos días después, Supabase anunció que ya había corregido su pooler dedicado, que funciona con PgBouncer.",
        "PgBouncer 1.26.2 shipped on December 15, 2026 with fixes for ten vulnerabilities. Several of them let a client log in without the right password or run queries with another user's privileges. Two days later Supabase announced that its dedicated pooler, which runs PgBouncer, was already patched.",
      )],
      ["p", L(
        "Si usas Supabase, la mayoría de los proyectos no tiene que hacer nada, pero hay un caso que conviene revisar. Si administras tu propio PgBouncer delante de PostgreSQL, en un servidor, un contenedor o un Supabase autoalojado, tienes que actualizar. Aquí explico cómo comprobar ambas cosas y qué cambiar.",
        "Most Supabase projects need no action, but there is one case worth checking. If you run your own PgBouncer in front of PostgreSQL, on a server, in a container or in a self-hosted Supabase stack, you need to upgrade. This guide shows how to check both and what to change.",
      )],
      ["h2", L("Qué vulnerabilidades corrige PgBouncer 1.26.2", "Which vulnerabilities PgBouncer 1.26.2 fixes")],
      ["p", L(
        "El changelog oficial recoge diez CVE, de CVE-2026-145678 a CVE-2026-145687. No todas afectan a todas las instalaciones: cada una depende del método de autenticación, del modo de pooling o de una opción concreta. Las agrupo por tipo de riesgo.",
        "The official changelog lists ten CVEs, CVE-2026-145678 through CVE-2026-145687. Not all of them apply to every setup: each depends on the authentication method, the pooling mode or a specific setting. Here they are grouped by risk.",
      )],
      ["ul", [
        L(
          "Acceso sin contraseña válida · CVE-2026-145678: si auth_query devuelve una contraseña NULL, las versiones 1.6.0 a 1.26.1 aceptan md5 como contraseña. Con el auth_query por defecto ocurre con roles cuya contraseña caducó; con cualquier auth_query, con roles sin contraseña.",
          "Login without a valid password · CVE-2026-145678: when auth_query returns a NULL password, versions 1.6.0 to 1.26.1 accept md5 as the password. With the default auth_query this hits roles whose password has expired; with any auth_query, roles with no password.",
        ),
        L(
          "Acceso sin contraseña válida · CVE-2026-145680: con auth_type = scram-sha-256, un usuario con la contraseña almacenada vacía podía entrar con una contraseña vacía. Incluye usuarios de auth_file sin contraseña y el usuario interno pgbouncer cuando se usa auth_user.",
          "Login without a valid password · CVE-2026-145680: with auth_type = scram-sha-256, a user whose stored password is empty could log in with an empty password. That includes auth_file users without a password and the built-in pgbouncer user when auth_user is set.",
        ),
        L(
          "Acceso sin contraseña válida · CVE-2026-145679: con auth_type = hba y reglas ldap, las versiones 1.25.0 a 1.26.1 comprobaban la regla equivocada en las conexiones de replicación.",
          "Login without a valid password · CVE-2026-145679: with auth_type = hba and ldap rules, versions 1.25.0 to 1.26.1 checked the wrong HBA rule for replication connections.",
        ),
        L(
          "Permisos de otro usuario · CVE-2026-145682: con auth_query y autenticación plain, trust, cert o peer, un cliente podía terminar de iniciar sesión con la conexión de auth_user y ejecutar consultas con sus privilegios. md5, scram-sha-256 y pam no están afectados.",
          "Another user's privileges · CVE-2026-145682: with auth_query and plain, trust, cert or peer authentication, a client could finish logging in while holding the auth_user connection and run queries with its privileges. md5, scram-sha-256 and pam are not affected.",
        ),
        L(
          "Permisos de otro usuario · CVE-2026-145683: en modo transaction o statement, el resto de un paquete grande podía llegar a otra conexión, incluso de otro usuario y otra base de datos. El modo session, el predeterminado, no está afectado.",
          "Another user's privileges · CVE-2026-145683: in transaction or statement pooling, the rest of a large packet could reach another server connection, even one for a different user and database. The default session mode is not affected.",
        ),
        L(
          "Caídas y errores de memoria · CVE-2026-145681, 145684, 145685, 145686 y 145687: fallos con prepared statements, al eliminar una base de datos con KILL, con nonces SCRAM largos de un backend malicioso, con contraseñas en texto claro demasiado largas y con nombres de usuario largos si log_connections está activo, que es lo predeterminado.",
          "Crashes and memory errors · CVE-2026-145681, 145684, 145685, 145686 and 145687: bugs with prepared statements, when a database is killed with KILL, with long SCRAM nonces from a malicious backend, with over-long clear-text passwords, and with long user names when log_connections is on, which is the default.",
        ),
      ]],
      ["p", L(
        "Para un SaaS, las más delicadas son las tres primeras. Según el changelog, en CVE-2026-145678 bastaba con conocer el nombre de un rol olvidado sin contraseña o con la contraseña caducada para entrar como ese rol.",
        "For a SaaS, the first three are the ones to worry about. According to the changelog, CVE-2026-145678 only required knowing the name of a forgotten role with no password or an expired one to log in as that role.",
      )],
      ["h2", L("Qué cambió en el pooler dedicado de Supabase", "What changed in the Supabase dedicated pooler")],
      ["p", L(
        "Supabase publicó el aviso en su changelog el 17 de diciembre e indica que aplicó la corrección el 16. Antes del cambio, el pooler dedicado podía aceptar el inicio de sesión de algunos roles de Postgres sin una contraseña válida. Supabase cambió su configuración para que rechace esos inicios de sesión, igual que Postgres en una conexión directa.",
        "Supabase posted the advisory to its changelog on December 17 and says the fix went live on December 16. Before the change, the dedicated pooler could accept a login for some Postgres roles without a valid password. Supabase changed the pooler configuration so it refuses those logins, just as Postgres does on a direct connection.",
      )],
      ["p", L(
        "El aviso cita CVE-2026-145680 y señala dos tipos de roles afectados en los proyectos que usan el pooler dedicado: roles sin contraseña y roles con la contraseña caducada, es decir, con una fecha valid until en el pasado. Supabase afirma que no encontró señales de que alguien usara la vulnerabilidad para acceder a proyectos.",
        "The advisory cites CVE-2026-145680 and names two kinds of affected roles in projects that use the dedicated pooler: roles with no password, and roles whose password has expired because their valid until date is in the past. Supabase says it found no sign that anyone used the vulnerability to access projects.",
      )],
      ["p", L(
        "La consecuencia práctica va en sentido contrario: si una aplicación, un cron o un script se conectaba por el pooler con uno de esos roles, ahora recibe un error de autenticación. Ese es el caso que hay que revisar.",
        "The practical effect runs the other way: if an app, a cron job or a script connected through the pooler with one of those roles, it now gets an authentication error. That is the case to look for.",
      )],
      ["p", L(
        "Las versiones de Supabase Postgres 17.12.0.010, 15.20.0.010 y 17.11.0.092-orioledb ya incluyen PgBouncer 1.26.2. Para pasar a esa versión, Supabase indica actualizar la extensión pgbouncer con su guía de actualización de extensiones.",
        "Supabase Postgres 17.12.0.010, 15.20.0.010 and 17.11.0.092-orioledb now ship PgBouncer 1.26.2. To move a project to it, Supabase says to upgrade the pgbouncer extension by following its upgrade extensions guide.",
      )],
      ["h2", L("Cómo comprobar qué versión de PgBouncer usas", "How to check which PgBouncer version you run")],
      ["p", L(
        "Si administras tu propio PgBouncer, conéctate a su consola de administración: la base de datos virtual pgbouncer, en el puerto donde escucha, que por defecto es el 6432. Solo pueden entrar los usuarios incluidos en admin_users o stats_users.",
        "If you run your own PgBouncer, connect to its admin console: the virtual pgbouncer database on the port it listens on, 6432 by default. Only users listed in admin_users or stats_users can log in to it.",
      )],
      ["code", "bash", `# PgBouncer admin console (listens on port 6432 by default)
psql -h 127.0.0.1 -p 6432 -U postgres pgbouncer -c "SHOW VERSION;"

# Settings that decide which of the December CVEs apply to you
psql -h 127.0.0.1 -p 6432 -U postgres pgbouncer -At -c "SHOW CONFIG;" \\
  | grep -E '^(auth_type|auth_query|auth_user|pool_mode|max_prepared_statements|log_connections)\\|'`],
      ["p", L(
        "Si SHOW VERSION muestra una versión anterior a la 1.26.2, tu instalación necesita la actualización. La salida de SHOW CONFIG te dice qué vulnerabilidades te afectan más de cerca:",
        "If SHOW VERSION reports anything older than 1.26.2, your installation needs the upgrade. The SHOW CONFIG output tells you which vulnerabilities matter most for you:",
      )],
      ["ul", [
        L("auth_query o auth_user con valor: revisa los roles como se explica en la siguiente sección (CVE-2026-145678 y CVE-2026-145682).", "auth_query or auth_user set: audit your roles as shown in the next section (CVE-2026-145678 and CVE-2026-145682)."),
        L("auth_type = scram-sha-256: busca usuarios sin contraseña en auth_file (CVE-2026-145680).", "auth_type = scram-sha-256: look for users without a password in auth_file (CVE-2026-145680)."),
        L("pool_mode = transaction o statement: aplica CVE-2026-145683, que permite ejecutar SQL como otro usuario con un solo inicio de sesión válido.", "pool_mode = transaction or statement: CVE-2026-145683 applies, which lets a single valid login run SQL as another user."),
        L("max_prepared_statements distinto de 0: aplica CVE-2026-145681.", "max_prepared_statements other than 0: CVE-2026-145681 applies."),
      ]],
      ["h2", L("Cómo encontrar roles sin contraseña o con la contraseña caducada", "How to find Postgres roles with no password or an expired one")],
      ["p", L(
        "Aunque actualices, conviene saber qué roles estaban expuestos. Cualquier rol puede leer la vista pg_roles, que muestra la fecha de caducidad pero no la contraseña. Para saber qué roles no tienen contraseña hay que consultar pg_authid, que contiene las contraseñas y por eso solo la puede leer un superusuario.",
        "Even after upgrading, you want to know which roles were exposed. Any role can read the pg_roles view, which shows the expiry date but blanks out the password. To find roles with no password you need pg_authid, which stores the passwords and is therefore readable only by a superuser.",
      )],
      ["code", "sql", `-- 1. Login roles whose password has expired (any role can run this)
SELECT rolname, rolvaliduntil
FROM pg_roles
WHERE rolcanlogin
  AND rolvaliduntil < now()
ORDER BY rolname;

-- 2. Login roles with no password or an expired one (superuser only)
SELECT rolname,
       rolpassword IS NULL AS no_password,
       rolvaliduntil < now() AS expired
FROM pg_authid
WHERE rolcanlogin
  AND (rolpassword IS NULL OR rolvaliduntil < now())
ORDER BY rolname;`],
      ["p", L(
        "Probé ambas consultas en PostgreSQL 16 con roles sin contraseña, caducados y correctos. La primera devuelve solo los caducados; la segunda, todos los problemáticos. Con un rol sin privilegios, la segunda falla con permission denied for table pg_authid, que es lo esperado.",
        "I tested both queries on PostgreSQL 16 with roles that had no password, an expired one and a valid one. The first returns only the expired roles; the second returns every problem role. Run as an unprivileged role, the second fails with permission denied for table pg_authid, as expected.",
      )],
      ["p", L(
        "No todo resultado es un fallo. El superusuario de la instalación suele aparecer sin contraseña cuando se autentica de otra forma, por ejemplo con peer en conexiones locales. Lo que importa es si ese rol puede entrar a través de PgBouncer.",
        "Not every row is a problem. The installation superuser often shows up with no password because it authenticates another way, such as peer on local connections. What matters is whether that role can log in through PgBouncer.",
      )],
      ["h2", L("Cómo corregir los roles y actualizar PgBouncer", "How to fix the roles and upgrade PgBouncer")],
      ["p", L(
        "Para cada rol de la lista, decide si debe poder iniciar sesión. Si no debe, quítale el permiso de login. Si debe, dale una contraseña o una nueva fecha de caducidad. Supabase recuerda en su aviso que cambiar la contraseña no borra la fecha de caducidad: hay que fijar una nueva.",
        "For each role on the list, decide whether it should be able to log in at all. If not, remove its login. If it should, give it a password or a new expiry date. As the Supabase advisory points out, a new password does not clear the expiry date: you have to set a new one.",
      )],
      ["code", "sql", `-- Role that should not log in at all
ALTER ROLE old_report_user NOLOGIN;

-- Role with an expired password that must keep working
ALTER ROLE app_backend VALID UNTIL '2027-12-31';

-- Role with no password: set one from psql without leaving it in any log
\\password app_worker`],
      ["p", L(
        "\\password pide la contraseña dos veces, la cifra y la envía al servidor como un ALTER ROLE. Así no queda en texto claro ni en el historial de psql ni en el log del servidor. Lo comprobé después de ejecutarlo: la contraseña no aparecía en ninguno de los dos.",
        "\\password prompts for the password twice, encrypts it and sends it to the server as an ALTER ROLE command, so it never appears in clear text in the psql history or the server log. I checked both after running it and the password was in neither.",
      )],
      ["p", L(
        "Para tu propio PgBouncer, actualiza a la 1.26.2 o posterior con el mismo método con el que lo instalaste: paquete del sistema, imagen de contenedor o compilación desde el código. Reinicia el proceso y repite SHOW VERSION para confirmar que corre la versión nueva, no solo que está instalada.",
        "For your own PgBouncer, upgrade to 1.26.2 or later the same way you installed it: system package, container image or a source build. Restart the process and run SHOW VERSION again to confirm the new version is the one running, not just the one installed.",
      )],
      ["p", L(
        "En un Supabase autoalojado, el aviso es claro: solo te afecta si ejecutas tu propio PgBouncer delante de la base de datos, y en ese caso tienes que actualizarlo a la 1.26.2 o posterior.",
        "For self-hosted Supabase the advisory is clear: it only applies if you run your own PgBouncer in front of the database, and in that case you need to upgrade it to 1.26.2 or later.",
      )],
      ["h2", L("Errores comunes al aplicar la corrección", "Common mistakes when applying the fix")],
      ["ul", [
        L("Cambiar la contraseña de un rol caducado y esperar que funcione: la fecha valid until sigue en el pasado.", "Changing the password of an expired role and expecting it to work: the valid until date is still in the past."),
        L("Actualizar el paquete sin reiniciar PgBouncer: el proceso antiguo sigue atendiendo conexiones.", "Upgrading the package without restarting PgBouncer: the old process keeps serving connections."),
        L("Dar contraseña a roles que nadie usa en lugar de quitarles el login.", "Giving a password to roles nobody uses instead of removing their login."),
        L("Revisar solo pg_roles, que no muestra qué roles no tienen contraseña.", "Checking only pg_roles, which cannot tell you which roles have no password."),
        L("Olvidar los usuarios de auth_file sin contraseña, que también cuentan para CVE-2026-145680.", "Forgetting password-less users in auth_file, which also count for CVE-2026-145680."),
        L("Suponer que el modo session lo protege todo: evita CVE-2026-145683, pero no las vulnerabilidades de autenticación.", "Assuming session mode protects you from everything: it avoids CVE-2026-145683, not the authentication bugs."),
      ]],
      ["h2", L("Qué hacer hoy", "What to do today")],
      ["ol", [
        L("Si usas Supabase, revisa los logs de las aplicaciones y scripts que se conectan por el pooler dedicado: un error de autenticación nuevo apunta a un rol sin contraseña o caducado.", "On Supabase, check the logs of apps and scripts that connect through the dedicated pooler: a new authentication error points to a role with no password or an expired one."),
        L("Ejecuta las consultas de roles y corrige cada resultado con NOLOGIN, VALID UNTIL o \\password.", "Run the role queries and fix each result with NOLOGIN, VALID UNTIL or \\password."),
        L("Si administras PgBouncer, comprueba SHOW VERSION y actualiza a la 1.26.2 o posterior.", "If you run PgBouncer yourself, check SHOW VERSION and upgrade to 1.26.2 or later."),
        L("Revisa SHOW CONFIG para saber qué vulnerabilidades te afectan, empezando por auth_query y el modo transaction.", "Review SHOW CONFIG to see which vulnerabilities apply, starting with auth_query and transaction mode."),
        L("En Supabase, si quieres pasar a PgBouncer 1.26.2, actualiza la extensión pgbouncer con la guía oficial.", "On Supabase, to move to PgBouncer 1.26.2, upgrade the pgbouncer extension with the official guide."),
      ]],
      ["p", L(
        "Si necesitas revisar la seguridad de tu base de datos PostgreSQL o de tu proyecto en Supabase, incluidos los roles, las políticas de Row Level Security y las conexiones, CodeGurex hace esa revisión con autorización por escrito. Puedes escribir desde la página de contacto.",
        "If you need a security review of your PostgreSQL database or Supabase project, covering roles, Row Level Security policies and connections, CodeGurex does it with written authorization. You can get in touch from the contact page.",
      )],
      ["sources", [
        [L("Supabase: corrección de seguridad del pooler dedicado (CVE-2026-145680)", "Supabase: Security fix for the dedicated pooler (PgBouncer): CVE-2026-145680"), "https://supabase.com/changelog/pgbouncer-pooler-cve-2026-145680"],
        [L("PgBouncer: changelog oficial (NEWS.md)", "PgBouncer: official changelog (NEWS.md)"), "https://github.com/pgbouncer/pgbouncer/blob/master/NEWS.md"],
        [L("PgBouncer: uso y consola de administración", "PgBouncer: usage and admin console"), "https://github.com/pgbouncer/pgbouncer/blob/master/doc/usage.md"],
        [L("PostgreSQL: catálogo pg_authid", "PostgreSQL: pg_authid catalog"), "https://www.postgresql.org/docs/current/catalog-pg-authid.html"],
        [L("PostgreSQL: psql y el comando \\password", "PostgreSQL: psql and the \\password command"), "https://www.postgresql.org/docs/current/app-psql.html"],
      ]],
    ],
  },
  {
    id: "nextjs-webpack-to-turbopack",
    slug: L("migrar-nextjs-webpack-a-turbopack", "migrate-nextjs-webpack-to-turbopack"),
    title: L("Migrar Next.js de webpack a Turbopack antes de Next.js 17", "Migrate Next.js from webpack to Turbopack"),
    h1: L("Next.js deja webpack: cómo migrar tu proyecto a Turbopack antes de Next.js 17", "Next.js is dropping webpack: how to migrate your project to Turbopack before Next.js 17"),
    description: L("Next.js 17 eliminará webpack a principios de 2027. Cómo detectar qué ata tu proyecto a webpack y pasar loaders, alias y DefinePlugin a Turbopack.", "Next.js 17 removes webpack in early 2027. How to find what ties your project to webpack and move loaders, aliases and DefinePlugin to Turbopack."),
    published: "2026-12-22",
    updated: "2026-12-22",
    topic: L("Desarrollo de software", "Software development"),
    related: [["service", "web-applications"], ["service", "custom-systems"], ["research", "nextjs-security-release-december-2026"], ["research", "secure-nextjs-server-actions"]],
    body: [
      ["p", L("El 16 de diciembre de 2026 el equipo de Next.js anunció que Next.js 17, previsto para principios de 2027, tendrá Turbopack como único bundler y eliminará el soporte de webpack. Si tu proyecto todavía compila con webpack, ahora es buen momento para planificar el cambio.", "On December 16, 2026, the Next.js team announced that Next.js 17, planned for early 2027, will make Turbopack the only bundler and remove webpack support. If your project still builds with webpack, now is a good time to plan the switch.")],
      ["p", L("En este artículo explico cómo saber qué ata tu proyecto a webpack, cómo traducir las configuraciones más comunes y cómo comprobar que la migración no rompe nada. Todo el código lo he probado con Next.js 16.5.3.", "This article covers how to find what ties your project to webpack, how to translate the most common configurations and how to check that the migration breaks nothing. I tested all the code with Next.js 16.5.3.")],
      ["h2", L("Qué anunció Next.js y a quién afecta", "What Next.js announced and who is affected")],
      ["p", L("Turbopack ya es el bundler por defecto de next dev y next build desde Next.js 16. Según el blog oficial, en el último mes generó el 90,4 % de los builds de producción de proyectos con Next.js 16. El resto sigue con webpack, normalmente con el flag --webpack.", "Turbopack has been the default bundler for next dev and next build since Next.js 16. According to the official blog, it ran 90.4% of Next.js 16 production builds over the past month. The rest still use webpack, usually through the --webpack flag.")],
      ["p", L("El motivo, según el equipo de Next.js, es mantener un solo compilador. Con webpack, Next.js coordina varias instancias para servidor, navegador y edge, mientras que Turbopack usa un único grafo de módulos. Funciones recientes como \"use cache: remote\" o los assets estáticos inmutables dependen de esa integración.", "According to the Next.js team, the reason is to maintain a single compiler. With webpack, Next.js coordinates several compiler instances for server, browser and edge, while Turbopack uses one module graph. Recent features such as \"use cache: remote\" and immutable static assets depend on that integration.")],
      ["p", L("Te afecta si cualquiera de estos puntos se cumple en tu proyecto:", "You are affected if any of these applies to your project:")],
      ["ul", [
        L("Algún script de package.json, del CI o del despliegue usa next build --webpack o next dev --webpack.", "A package.json, CI or deployment script runs next build --webpack or next dev --webpack."),
        L("Tu next.config tiene una función webpack(), propia o añadida por un wrapper como withBundleAnalyzer.", "Your next.config has a webpack() function, your own or added by a wrapper such as withBundleAnalyzer."),
        L("Usas loaders o plugins de webpack: raw-loader, @svgr/webpack, DefinePlugin o similares.", "You use webpack loaders or plugins: raw-loader, @svgr/webpack, DefinePlugin and the like."),
      ]],
      ["note", L("No hay que migrar con prisas: Next.js amplió el soporte de la versión 16 LTS, que recibirá correcciones críticas y de seguridad durante al menos 18 meses después de que salga Next.js 17, hasta finales de 2028.", "There is no need to rush: Next.js extended support for Next.js 16 LTS, which will get critical bug fixes and security updates for at least 18 months after Next.js 17 ships, through late 2028.")],
      ["h2", L("Cómo saber qué ata tu proyecto a webpack", "How to find what ties your project to webpack")],
      ["p", L("La guía oficial recomienda revisar los scripts, la función webpack() y los wrappers de configuración antes de tocar nada. Este script sin dependencias hace esa revisión inicial y termina con código 1 si encuentra algo, así que también sirve en el CI.", "The official guide recommends reviewing scripts, the webpack() function and config wrappers before changing anything. This dependency-free script does that first pass and exits with code 1 when it finds something, so it also works in CI.")],
      ["code", "javascript", `// scripts/find-webpack.mjs — lists what ties a Next.js project to webpack
import { existsSync, readFileSync } from "node:fs";

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const findings = [];

for (const [name, cmd] of Object.entries(pkg.scripts ?? {})) {
  if (/--webpack\\b/.test(cmd)) findings.push(\`script "\${name}" uses --webpack\`);
}

const configs = ["next.config.js", "next.config.mjs", "next.config.ts"];
for (const file of configs.filter((f) => existsSync(f))) {
  const src = readFileSync(file, "utf8");
  if (/\\bwebpack\\s*[(:]/.test(src)) findings.push(\`\${file} defines a webpack() callback\`);
  if (/\\bwith[A-Z]\\w*\\(/.test(src)) findings.push(\`\${file} uses a config wrapper: check whether it adds webpack config\`);
}

const webpackOnly = /^(@next\\/bundle-analyzer|@svgr\\/webpack|webpack-bundle-analyzer|.*-loader|.*-webpack-plugin|webpack.*)$/;
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
for (const name of Object.keys(deps)) {
  if (webpackOnly.test(name)) findings.push(\`dependency \${name} is webpack-specific\`);
}

if (findings.length === 0) {
  console.log("No webpack customizations found.");
} else {
  for (const f of findings) console.log(\`- \${f}\`);
  process.exitCode = 1;
}`],
      ["p", L("Ejecútalo con node scripts/find-webpack.mjs en la raíz del proyecto. Es una primera pasada, no un análisis completo: un wrapper puede añadir reglas de webpack sin que se vean en tu archivo, así que revisa también lo que hace cada uno.", "Run it with node scripts/find-webpack.mjs in the project root. It is a first pass, not a full analysis: a wrapper can add webpack rules that do not appear in your file, so also check what each one does.")],
      ["p", L("Antes de cambiar la configuración, guarda una referencia: ejecuta next build --webpack y anota el resultado. Así podrás distinguir un fallo de la migración de uno que ya existía.", "Before changing the config, record a baseline: run next build --webpack and note the result. That way you can tell a migration regression from a pre-existing issue.")],
      ["h2", L("Cómo pasar la configuración de webpack a Turbopack", "How to move your webpack config to Turbopack")],
      ["p", L("Turbopack puede ejecutar la mayoría de loaders de webpack mediante turbopack.rules, pero no admite la API de plugins de webpack. Los plugins se sustituyen por funciones de Next.js u opciones de Turbopack. Este es un caso típico: importar archivos .sql como texto e inyectar la versión de la app con DefinePlugin.", "Turbopack can run most webpack loaders through turbopack.rules, but it does not support the webpack plugin API. Plugins are replaced by Next.js features or Turbopack options. Here is a typical case: importing .sql files as text and injecting the app version with DefinePlugin.")],
      ["code", "typescript", `// next.config.ts — before (webpack)
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack(config, { webpack }) {
    config.module.rules.push({ test: /\\.sql$/, type: "asset/source" });
    config.plugins.push(
      new webpack.DefinePlugin({ __APP_VERSION__: JSON.stringify("2.3.0") })
    );
    return config;
  },
};

export default nextConfig;`],
      ["code", "typescript", `// next.config.ts — after (Turbopack, Next.js 16.4+)
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.sql": { type: "text" },
    },
  },
  compiler: {
    define: {
      __APP_VERSION__: "2.3.0",
    },
  },
};

export default nextConfig;`],
      ["p", L("Compilé las dos versiones con una página que muestra la versión y el contenido del .sql. Con webpack el log dice Next.js 16.5.3 (webpack) y con la nueva configuración dice (Turbopack). El HTML generado es idéntico en ambos casos.", "I built both versions with a page that renders the version and the .sql contents. With webpack the log reads Next.js 16.5.3 (webpack), and with the new config it reads (Turbopack). The generated HTML is identical in both cases.")],
      ["p", L("Si dependes de un plugin de webpack, la guía propone ver qué hace su método apply y buscar el reemplazo según el caso: un loader si transforma archivos uno a uno, un paso previo al build si genera archivos, o un script posterior a next build si solo procesa la salida.", "If you depend on a webpack plugin, the guide suggests reading its apply method and picking a replacement by case: a loader if it transforms files one by one, a pre-build step if it generates files, or a script after next build if it only processes the output.")],
      ["h2", L("Equivalencias de webpack en Turbopack más habituales", "Common webpack equivalents in Turbopack")],
      ["p", L("La guía oficial tiene una tabla completa. Estas son las equivalencias que más aparecen en proyectos reales:", "The official guide has a full table. These are the equivalents that come up most often in real projects:")],
      ["ul", [
        L("resolve.alias: turbopack.resolveAlias. Para alias de tu propio código, usa paths en tsconfig.json, que funciona con los dos bundlers.", "resolve.alias: turbopack.resolveAlias. For aliases to your own code, use paths in tsconfig.json, which works with both bundlers."),
        L("raw-loader o asset/source: una regla con type: 'text' (16.4+).", "raw-loader or asset/source: a rule with type: 'text' (16.4+)."),
        L("file-loader o asset/resource: una regla con type: 'asset' (16.2+).", "file-loader or asset/resource: a rule with type: 'asset' (16.2+)."),
        L("@svgr/webpack: se reutiliza el mismo loader en turbopack.rules con as: '*.js'.", "@svgr/webpack: reuse the same loader in turbopack.rules with as: '*.js'."),
        L("DefinePlugin: compiler.define, o compiler.defineServer para valores que solo deben existir en el servidor.", "DefinePlugin: compiler.define, or compiler.defineServer for values that must only exist on the server."),
        L("@next/bundle-analyzer: el analizador integrado, con next analyze o next build --analyze (16.4+).", "@next/bundle-analyzer: the built-in analyzer, with next analyze or next build --analyze (16.4+)."),
        L("babel-loader, ts-loader, css-loader o sass-loader: normalmente se eliminan, porque Next.js ya lo resuelve con su compilador y su soporte de CSS y Sass.", "babel-loader, ts-loader, css-loader or sass-loader: usually removed, because Next.js already handles them with its compiler and built-in CSS and Sass support."),
      ]],
      ["h2", L("Errores comunes al migrar a Turbopack", "Common mistakes when migrating to Turbopack")],
      ["p", L("Estos son los fallos que vi al probar la migración o que la documentación oficial señala expresamente:", "These are the failures I saw while testing the migration, or that the official docs call out explicitly:")],
      ["ul", [
        L("Dejar JSON.stringify en compiler.define. A diferencia de DefinePlugin, espera el valor literal. Lo comprobé: con JSON.stringify(\"2.3.0\") la página muestra \"2.3.0\" con las comillas incluidas, y el build no da ningún aviso.", "Keeping JSON.stringify in compiler.define. Unlike DefinePlugin, it expects the literal value. I checked: with JSON.stringify(\"2.3.0\") the page renders \"2.3.0\" with the quotes included, and the build gives no warning."),
        L("Quitar el flag --webpack sin migrar la configuración. Si next.config tiene webpack() y no tiene turbopack, next build se detiene con un error que lo explica.", "Dropping the --webpack flag without migrating the config. If next.config has webpack() and no turbopack key, next build stops with an error that says so."),
        L("Alias sin comodín. En resolveAlias, una clave sin comodín solo coincide con ese import exacto. Para subrutas como @content/post usa '@content/*': './content/*'.", "Aliases without a wildcard. In resolveAlias, a key without a wildcard matches only that exact import. For subpaths such as @content/post, use '@content/*': './content/*'."),
        L("Reglas de loader demasiado amplias. En Turbopack cada loader cuesta más por archivo que en webpack. Limita cada regla con un glob concreto y condition: { not: 'foreign' } para excluir node_modules.", "Loader rules that are too broad. In Turbopack each loader costs more per file than in webpack. Scope each rule with a narrow glob and condition: { not: 'foreign' } to skip node_modules."),
      ]],
      ["h2", L("Cómo comprobar que la migración funciona", "How to verify the migration works")],
      ["p", L("Que el build pase no demuestra que la aplicación funcione igual. Antes de borrar las dependencias de webpack, revisa esto:", "A passing build does not prove the app behaves the same. Before removing your webpack dependencies, check the following:")],
      ["ol", [
        L("Que next dev y next build muestren (Turbopack) en el log, y que ningún script auxiliar siga usando webpack.", "That next dev and next build show (Turbopack) in the log, and that no auxiliary script still uses webpack."),
        L("El HTML generado, la hidratación en el navegador, los estilos y las URL de los archivos estáticos.", "The rendered HTML, browser hydration, styles and static asset URLs."),
        L("Que los cambios en archivos fuente y loaders se reflejen con next dev en marcha.", "That edits to source files and loaders show up while next dev is running."),
        L("El artefacto que despliegas, por ejemplo la salida standalone, en un entorno limpio.", "The artifact you actually deploy, such as standalone output, in a clean environment."),
      ]],
      ["h2", L("Qué hacer esta semana", "What to do this week")],
      ["ol", [
        L("Ejecuta el script de detección en cada proyecto Next.js que mantengas.", "Run the detection script in every Next.js project you maintain."),
        L("Si no encuentra nada, quita --webpack de los scripts y comprueba el build.", "If it finds nothing, remove --webpack from your scripts and check the build."),
        L("Si encuentra algo, migra una regla cada vez, comparando con el build de referencia.", "If it finds something, migrate one rule at a time and compare against the baseline build."),
        L("Si hay un loader o plugin sin equivalente, consulta la discusión oficial de migración antes de que salga Next.js 17.", "If a loader or plugin has no equivalent, check the official migration discussion before Next.js 17 ships."),
      ]],
      ["p", L("Si mantienes una aplicación Next.js con una configuración de webpack compleja y quieres ayuda con la migración, puedes escribirme desde la página de contacto.", "If you maintain a Next.js app with a complex webpack setup and want help with the migration, you can reach me through the contact page.")],
      ["sources", [
        [L("Next.js: Deprecating webpack support as Next.js moves to Turbopack", "Next.js: Deprecating webpack support as Next.js moves to Turbopack"), "https://nextjs.org/blog/deprecating-webpack-support-as-nextjs-moves-to-turbopack"],
        [L("Next.js: guía de migración de webpack a Turbopack", "Next.js: Migrating from webpack to Turbopack"), "https://nextjs.org/docs/app/guides/migrating/turbopack"],
        [L("Next.js: referencia de la opción turbopack en next.config", "Next.js: turbopack option in next.config"), "https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopack"],
        [L("Next.js: discusión oficial sobre la migración", "Next.js: official migration discussion"), "https://github.com/vercel/next.js/discussions/103420"],
      ]],
    ],
  },
  {
    id: "nextjs-security-release-december-2026",
    slug: L("actualizacion-seguridad-nextjs-16-5-2", "nextjs-security-update-16-5-2"),
    title: L("Actualización de seguridad de Next.js: 16.5.2 y 15.5.31", "Next.js security update: 16.5.2 and 15.5.31"),
    h1: L("Actualización de seguridad de Next.js de diciembre de 2026: qué corrige y cómo proteger tu aplicación", "Next.js December 2026 security update: what it fixes and how to protect your app"),
    description: L("Next.js 16.5.2 y 15.5.31 corrigen ocho vulnerabilidades. Cómo saber si tu proyecto está afectado, actualizar y mover la autorización fuera del Proxy.", "Next.js 16.5.2 and 15.5.31 fix eight vulnerabilities. How to check whether your project is affected, update safely and move authorization out of Proxy."),
    published: "2026-12-20",
    updated: "2026-12-20",
    topic: L("Ciberseguridad", "Cybersecurity"),
    related: [["service", "application-security"], ["service", "web-applications"], ["research", "website-security-checklist"], ["research", "nextjs-webpack-to-turbopack"]],
    body: [
      ["p", L("El 15 de diciembre de 2026 Next.js publicó las versiones 16.5.2 y 15.5.31, que corrigen ocho vulnerabilidades: cinco de severidad alta y tres media. Si mantienes una aplicación en producción con Next.js 15 o 16, conviene actualizar esta semana.", "On December 15, 2026, Next.js released versions 16.5.2 and 15.5.31, fixing eight vulnerabilities: five rated high and three medium. If you run a production app on Next.js 15 or 16, plan to update this week.")],
      ["p", L("El boletín trae además un cambio de criterio que afecta a cómo se diseña la seguridad: el Proxy (antes middleware) deja de considerarse una frontera de autorización.", "The release also brings a policy change that affects how you design security: Proxy (formerly middleware) is no longer treated as an authorization boundary.")],
      ["h2", L("Qué vulnerabilidades corrige la actualización de diciembre", "Which vulnerabilities the December release fixes")],
      ["p", L("Estas son las ocho, con su identificador GHSA tal como aparecen en el anuncio oficial. Cada una exige condiciones concretas, así que no todas afectan a todas las aplicaciones.", "These are the eight issues, with the GHSA identifiers listed in the official announcement. Each requires specific conditions, so not every app is affected by all of them.")],
      ["ul", [
        L("Alta · GHSA-4f2j-f7g9-g3gf: una cadena de redirecciones desde una Server Action puede enviar credenciales de la plataforma a un origen del atacante.", "High · GHSA-4f2j-f7g9-g3gf: a Server Action redirect chain can send platform credentials to an attacker-controlled origin."),
        L("Alta · GHSA-rq6j-fh97-5944: un distDir que se solapa con una carpeta estática servida expone artefactos del build, incluidas las claves de cifrado de Server Actions. La carpeta .next por defecto no está afectada.", "High · GHSA-rq6j-fh97-5944: a distDir that overlaps a served static folder exposes build artifacts, including Server Action encryption keys. The default .next folder is not affected."),
        L("Alta · GHSA-88fg-wmqf-r2vf: una petición HEAD sin autenticar a un Route Handler GET con streaming puede consumir memoria sin límite.", "High · GHSA-88fg-wmqf-r2vf: an unauthenticated HEAD request to a streaming GET Route Handler can allocate unbounded memory."),
        L("Alta · GHSA-8887-pcm3-cj28 y GHSA-7v27-pfr2-q832: imágenes TIFF manipuladas o PNG con proporciones extremas pueden tumbar la optimización de imágenes.", "High · GHSA-8887-pcm3-cj28 and GHSA-7v27-pfr2-q832: crafted TIFF images or PNGs with extreme aspect ratios can take down Image Optimization."),
        L("Media · GHSA-v7pf-f7p7-pj9g: el prefetch de un Link hacia otro origen puede provocar cross-site scripting si el destino lo controla un atacante.", "Medium · GHSA-v7pf-f7p7-pj9g: prefetching a cross-origin Link can lead to cross-site scripting when an attacker controls the target."),
        L("Media · GHSA-v3w4-h9c5-whmh: parámetros de consulta duplicados pueden saltarse una autorización hecha en el Proxy.", "Medium · GHSA-v3w4-h9c5-whmh: duplicate query parameters can bypass authorization enforced in Proxy."),
        L("Media · GHSA-ccxq-p9j9-rxm5: la descarga de fuentes de Turbopack confía en autoridades de certificación comprometidas.", "Medium · GHSA-ccxq-p9j9-rxm5: Turbopack font fetching trusts compromised certificate authorities."),
      ]],
      ["h2", L("Cómo saber si tu proyecto está afectado", "How to check whether your project is affected")],
      ["p", L("Lo primero es ver qué versión tienes instalada. Ejecuta npm ls next en la raíz del proyecto. Están corregidas la 16.5.2 o superior de la rama 16.5, y la 15.5.31 o superior de la rama 15.5.", "Start by checking the installed version. Run npm ls next in the project root. Fixed versions are 16.5.2 or later on the 16.5 line, and 15.5.31 or later on the 15.5 line.")],
      ["p", L("Para que nadie despliegue una versión vulnerable por descuido, puedes añadir este comprobador al pipeline de CI. No usa dependencias y también trata como no corregidas las versiones canary anteriores al parche.", "To stop anyone from deploying a vulnerable version by accident, add this check to your CI pipeline. It has no dependencies and also treats canary builds that predate the patch as unfixed.")],
      ["code", "javascript", `// scripts/check-next.mjs — fails the build if Next.js predates the December 2026 fixes
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { version } = require("next/package.json");

export function isPatched(v) {
  const [core, pre] = v.split("-");
  const [major, minor, patch] = core.split(".").map(Number);
  const atLeast = (min) => patch > min || (patch === min && !pre); // 16.5.2-canary.1 < 16.5.2
  if (major > 16) return true;
  if (major === 16) return minor > 5 || (minor === 5 && atLeast(2));
  if (major === 15) return minor === 5 && atLeast(31);
  return false; // older lines are not covered by this release
}

if (!isPatched(version)) {
  console.error(\`next@\${version} is missing the December 2026 security fixes. Update to 16.5.2+ or 15.5.31+.\`);
  process.exit(1);
}
console.log(\`next@\${version} includes the December 2026 security fixes.\`);`],
      ["p", L("Ejecútalo con node scripts/check-next.mjs después de instalar las dependencias. Si la versión no está corregida, termina con código 1 y el pipeline se detiene.", "Run it with node scripts/check-next.mjs after installing dependencies. If the version is not fixed, it exits with code 1 and the pipeline stops.")],
      ["h2", L("Cómo actualizar Next.js a la versión corregida", "How to update Next.js to a fixed version")],
      ["p", L("Actualiza dentro de tu rama: npm install next@16.5.2 si estás en la 16.5, o npm install next@15.5.31 si estás en la 15.5. Cualquier parche posterior de la misma rama también sirve. Después ejecuta tus pruebas y revisa el build antes de desplegar.", "Update within your line: npm install next@16.5.2 on 16.5, or npm install next@15.5.31 on 15.5. Any later patch on the same line works too. Then run your tests and check the build before deploying.")],
      ["note", L("Según la política de soporte de Next.js, la rama 15 recibirá actualizaciones de seguridad hasta el 31 de enero de 2027. Si sigues en la 15, este es buen momento para planificar el paso a la 16.", "According to the Next.js support policy, the 15 line will receive security releases through January 31, 2027. If you are still on 15, this is a good time to plan the move to 16.")],
      ["h2", L("El Proxy ya no es una frontera de autorización", "Proxy is no longer an authorization boundary")],
      ["p", L("Desde esta versión, Next.js trata los bypass del Proxy como errores normales, no como vulnerabilidades. La razón: el equipo lleva tiempo recomendando autorizar cerca de los datos, en Server Components, Server Actions, Route Handlers o una capa de acceso a datos.", "Starting with this release, Next.js treats Proxy bypasses as regular bugs, not vulnerabilities. The reason: the team has long recommended authorizing close to the data, in Server Components, Server Actions, Route Handlers or a data access layer.")],
      ["p", L("En la práctica, si tu aplicación decide quién puede ver qué solo en el Proxy, un fallo de configuración del matcher o un bypass deja los datos expuestos, y ya no habrá un aviso de seguridad que te alerte. La comprobación tiene que estar también donde se leen los datos.", "In practice, if your app decides who can see what only in Proxy, a matcher mistake or a bypass leaves data exposed, and there will be no security advisory to warn you. The check must also live where the data is read.")],
      ["p", L("Este Route Handler aplica tres lecciones del boletín: autentica, comprueba que el recurso pertenece a la organización del usuario y define un HEAD explícito sin cuerpo.", "This Route Handler applies three lessons from the release: it authenticates, checks that the resource belongs to the user's organization, and defines an explicit, bodyless HEAD.")],
      ["code", "typescript", `// app/api/reports/[id]/route.ts
import { getCurrentUser } from "@/lib/auth";
import { findReport } from "@/lib/reports";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  // 1. Authentication: who is making the request?
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  // 2. Authorization next to the data: does this report belong to their organization?
  const { id } = await params;
  const report = await findReport(id);
  if (!report || report.orgId !== user.orgId) {
    return new Response("Not found", { status: 404 });
  }

  return Response.json({ id: report.id, title: report.title });
}

// Explicit, bodyless HEAD: Next.js no longer answers HEAD by running GET.
export async function HEAD() {
  return new Response(null, { status: 204 });
}`],
      ["p", L("Devolver 404 en lugar de 403 cuando el recurso es de otra organización evita confirmar que ese identificador existe. El HEAD explícito no sustituye a la actualización, pero impide que Next.js ejecute el GET completo para responder a un HEAD.", "Returning 404 instead of 403 when the resource belongs to another organization avoids confirming that the ID exists. The explicit HEAD does not replace the update, but it stops Next.js from running the full GET to answer a HEAD request.")],
      ["h2", L("Patrones de código que conviene revisar", "Code patterns worth reviewing")],
      ["p", L("Actualizar corrige las vulnerabilidades, pero el boletín también señala patrones que merece la pena revisar en cualquier proyecto:", "Updating fixes the vulnerabilities, but the release also points to patterns worth reviewing in any project:")],
      ["ul", [
        L("Server Actions que redirigen a una ruta propia que, a su vez, redirige a un dominio externo.", "Server Actions that redirect to an app route which then redirects to an external domain."),
        L("Un distDir personalizado dentro de public o de cualquier carpeta que sirva archivos estáticos.", "A custom distDir inside public or any folder that serves static files."),
        L("Route Handlers GET que devuelven streams y no tienen un HEAD propio.", "GET Route Handlers that return streams and have no HEAD handler of their own."),
        L("Imágenes subidas por usuarios que pasan por la optimización de imágenes.", "User-uploaded images that go through Image Optimization."),
        L("Componentes Link cuyo href viene de datos que puede controlar un usuario.", "Link components whose href comes from data a user can control."),
        L("Reglas de autorización en el Proxy que dependen de parámetros de la URL.", "Authorization rules in Proxy that depend on URL query parameters."),
      ]],
      ["h2", L("Qué hacer hoy", "What to do today")],
      ["ol", [
        L("Ejecuta npm ls next en cada proyecto y apunta la versión.", "Run npm ls next in every project and note the version."),
        L("Actualiza a 16.5.2 o 15.5.31 (o un parche posterior de tu rama) y despliega después de pasar las pruebas.", "Update to 16.5.2 or 15.5.31 (or a later patch on your line) and deploy once tests pass."),
        L("Añade el comprobador de versión al CI.", "Add the version check to CI."),
        L("Busca autorizaciones que solo vivan en el Proxy y repítelas donde se leen los datos.", "Find authorization that lives only in Proxy and repeat it where the data is read."),
      ]],
      ["p", L("Si quieres que revise la seguridad de tu aplicación Next.js, incluidas las Server Actions, los Route Handlers y el control de acceso, puedes escribirme desde la página de contacto.", "If you want me to review your Next.js app's security, including Server Actions, Route Handlers and access control, you can reach me through the contact page.")],
      ["sources", [
        [L("Next.js: anuncio de seguridad de diciembre de 2026", "Next.js: December 2026 Security Release"), "https://nextjs.org/blog/december-2026-security-release"],
        [L("Next.js: guía de seguridad de datos", "Next.js: Data Security guide"), "https://nextjs.org/docs/app/guides/data-security"],
        [L("Next.js: referencia de Route Handlers (route.js)", "Next.js: Route Handlers reference (route.js)"), "https://nextjs.org/docs/app/api-reference/file-conventions/route"],
        [L("Next.js: referencia de Proxy", "Next.js: Proxy reference"), "https://nextjs.org/docs/app/api-reference/file-conventions/proxy"],
        [L("Next.js: política de soporte", "Next.js: Support policy"), "https://nextjs.org/support-policy"],
      ]],
    ],
  },
  {
    id: "choose-software-company",
    slug: L("como-elegir-desarrollador-software", "how-to-choose-a-software-developer"),
    title: L("Cómo elegir quién desarrolla tu software", "How to choose who builds your software"),
    h1: L(
      "Cómo elegir quién desarrolla tu software: 9 preguntas antes de firmar",
      "How to choose who builds your software: 9 questions to ask before you sign",
    ),
    description: L(
      "Nueve preguntas para elegir a un desarrollador o una empresa de software: propiedad del código, seguridad, pruebas, soporte y señales de alerta.",
      "Nine questions to ask before hiring a software developer or company: code ownership, security, testing, support and the red flags to watch for.",
    ),
    published: "2026-11-15",
    updated: "2026-12-14",
    topic: L("Desarrollo de software", "Software development"),
    related: [["service", "web-applications"], ["service", "custom-systems"], ["project", "crm"]],
    body: [
      ["p", L(
        "Contratar software a medida es una decisión cara de revertir. Si el proveedor desaparece, si el código no es tuyo o si el sistema no protege los datos de tus clientes, el problema aparece meses después, cuando ya dependes de él. Estas son las preguntas que yo haría si estuviera del otro lado de la mesa.",
        "Commissioning custom software is an expensive decision to undo. If the provider disappears, if the code is not yours or if the system does not protect your customers' data, the problem shows up months later, when you already depend on it. These are the questions I would ask if I were on the other side of the table.",
      )],
      ["h2", L("1. ¿Han construido algo parecido y lo puedo ver?", "1. Have you built something similar, and can I see it?")],
      ["p", L(
        "Pide proyectos en uso, no capturas sueltas. Una demo pública, un sitio en producción o un repositorio dicen más que un logotipo en una presentación. Pregunta también qué parte hizo exactamente el proveedor: no es lo mismo diseñar una pantalla que construir la base de datos, los permisos y el despliegue.",
        "Ask for projects in use, not loose screenshots. A public demo, a live site or a repository says more than a logo on a slide. Also ask what exactly the provider built: designing a screen is not the same as building the database, the permissions and the deployment.",
      )],
      ["h2", L("2. ¿El código y las cuentas quedan a mi nombre?", "2. Will the code and accounts be in my name?")],
      ["p", L(
        "El repositorio, el dominio, la cuenta de hosting y la base de datos deberían pertenecer a tu empresa desde el primer día. Si el proveedor es dueño de todo, cambiar de equipo será casi imposible. Pídelo por escrito en la propuesta.",
        "The repository, domain, hosting account and database should belong to your company from day one. If the provider owns everything, changing teams will be almost impossible. Get it in writing in the proposal.",
      )],
      ["h2", L("3. ¿Cómo separan los datos de cada usuario o cliente?", "3. How do you separate each user's or customer's data?")],
      ["p", L(
        "Es la pregunta que más rápido distingue a un equipo con experiencia. La respuesta correcta no es “ocultamos los botones”: la autorización tiene que aplicarse en el servidor y, idealmente, en la propia base de datos, con mecanismos como Row Level Security en PostgreSQL. Si el sistema maneja datos de pacientes, ventas o pagos, esto no es opcional.",
        "This question separates experienced teams fastest. The right answer is not “we hide the buttons”: authorization must be enforced on the server and, ideally, in the database itself, with mechanisms such as Row Level Security in PostgreSQL. If the system handles patient, sales or payment data, this is not optional.",
      )],
      ["h2", L("4. ¿Qué pruebas hacen antes de publicar?", "4. What do you test before release?")],
      ["p", L(
        "Pregunta por pruebas automatizadas, no solo por “lo revisamos”. En proyectos serios se prueban los formularios, el inicio de sesión, los permisos y la accesibilidad, y esas pruebas se ejecutan cada vez que cambia el código.",
        "Ask about automated tests, not just “we check it”. Serious projects test forms, sign-in, permissions and accessibility, and those tests run every time the code changes.",
      )],
      ["h2", L("5. ¿Quién revisa la seguridad?", "5. Who reviews security?")],
      ["p", L(
        "Las cabeceras de seguridad, las contraseñas, los secretos y las dependencias desactualizadas son la causa de muchos incidentes. Quien también hace evaluaciones de seguridad suele detectar estos fallos antes de publicar, porque sabe dónde buscarlos.",
        "Security headers, passwords, secrets and outdated dependencies cause many incidents. Someone who also performs security assessments tends to catch these issues before release, because it knows where to look.",
      )],
      ["h2", L("6. ¿Cómo se divide el proyecto y cuándo veo avances?", "6. How is the project phased, and when do I see progress?")],
      ["p", L(
        "Desconfía de los proyectos que se entregan de una sola vez al final. Lo sano es trabajar por fases cortas, con un entorno de vista previa donde puedas probar y criterios de aceptación definidos antes de empezar cada fase.",
        "Be wary of projects delivered all at once at the end. A healthy project works in short phases, with a preview environment where you can test and acceptance criteria defined before each phase starts.",
      )],
      ["h2", L("7. ¿Qué pasa después de la entrega?", "7. What happens after delivery?")],
      ["p", L(
        "Todo sistema necesita ajustes cuando la gente empieza a usarlo. Pregunta por el soporte, por el tiempo de respuesta ante un fallo y por cómo se cobran las mejoras.",
        "Every system needs adjustments once people start using it. Ask about support, response time when something breaks and how improvements are billed.",
      )],
      ["h2", L("8. ¿Me explican las decisiones técnicas en lenguaje claro?", "8. Will you explain technical decisions in plain language?")],
      ["p", L(
        "No necesitas saber programar para tomar buenas decisiones, pero sí entender las opciones y sus costos. Si las respuestas siempre son vagas, la comunicación durante el proyecto también lo será.",
        "You do not need to code to make good decisions, but you do need to understand the options and their costs. If the answers are always vague, communication during the project will be too.",
      )],
      ["h2", L("9. ¿Qué no van a hacer?", "9. What will you not do?")],
      ["p", L(
        "Un buen proveedor sabe decir que no: que una función no vale la pena, que conviene usar una herramienta existente o que algo queda fuera del alcance. Esa honestidad suele ahorrar más dinero que cualquier descuento.",
        "A good provider knows how to say no: that a feature is not worth it, that an existing tool is a better fit or that something is out of scope. That honesty usually saves more money than any discount.",
      )],
      ["h2", L("Señales de alerta", "Red flags")],
      ["ul", [
        L("No pueden mostrar ningún proyecto en uso.", "They cannot show any project in use."),
        L("El código o el dominio quedan a nombre del proveedor.", "The code or domain stays in the provider's name."),
        L("No hay propuesta escrita con alcance y entregables.", "There is no written proposal with scope and deliverables."),
        L("Prometen “seguridad total” o resultados garantizados en Google.", "They promise “total security” or guaranteed Google rankings."),
        L("Piden contraseñas o accesos por chat sin un proceso definido.", "They ask for passwords or access over chat with no defined process."),
      ]],
      ["p", L(
        "Yo respondo estas preguntas por escrito antes de empezar. Si estás evaluando un proyecto, puedo revisarlo contigo sin compromiso.",
        "I answer these questions in writing before I start. If you are evaluating a project, I can review it with you, no strings attached.",
      )],
    ],
  },
  {
    id: "what-is-pentest",
    slug: L("que-es-un-pentest-web", "what-is-a-web-pentest"),
    title: L("Qué es un pentest web y cuándo lo necesitas", "What is a web pentest and when do you need one?"),
    h1: L("Qué es un pentest web y cuándo lo necesita tu empresa", "What is a web pentest, and when does your company need one?"),
    description: L(
      "Qué es un pentest web, en qué se diferencia de un escaneo automático, cómo es el proceso paso a paso, qué recibes al final y cuándo conviene hacerlo.",
      "What a web pentest is, how it differs from an automated scan, how the process works step by step, what you receive and when to schedule one.",
    ),
    published: "2026-11-15",
    updated: "2026-12-14",
    topic: L("Ciberseguridad", "Cybersecurity"),
    related: [["service", "application-security"], ["service", "api-security"], ["tool", "port-scanner"]],
    body: [
      ["p", L(
        "Un pentest web —o prueba de penetración— es una evaluación autorizada: un especialista busca fallos de seguridad explotables en tu aplicación, igual que lo haría un atacante. La diferencia es que trabaja con permiso, con un alcance acordado y para que corrijas esos fallos antes de que alguien los aproveche.",
        "A web pentest — or penetration test — is an authorized assessment: a specialist looks for exploitable security flaws in your application the way an attacker would. The difference is permission, an agreed scope and a single goal — getting those flaws fixed before anyone abuses them.",
      )],
      ["h2", L("Pentest no es lo mismo que un escaneo automático", "A pentest is not the same as an automated scan")],
      ["p", L(
        "Un escáner de vulnerabilidades revisa patrones conocidos y produce una lista larga, con muchos falsos positivos. Un pentest añade criterio humano: verifica qué hallazgos son reales, encadena fallos pequeños y, sobre todo, revisa la lógica de tu aplicación. Un escáner no sabe que un usuario no debería ver las facturas de otro; una persona sí.",
        "A vulnerability scanner checks known patterns and produces a long list with many false positives. A pentest adds human judgement: it verifies which findings are real, chains small issues together and, above all, reviews your application's logic. A scanner does not know that one user should not see another user's invoices; a person does.",
      )],
      ["h2", L("Qué se revisa en una aplicación web", "What gets reviewed in a web application")],
      ["ul", [
        L("Autenticación: inicio de sesión, recuperación de contraseña y doble factor.", "Authentication: sign-in, password recovery and multi-factor."),
        L("Sesiones: duración, cierre y robo de sesión.", "Sessions: lifetime, sign-out and session theft."),
        L("Control de acceso: si un usuario puede ver o modificar datos de otro cambiando un identificador.", "Access control: whether a user can view or change someone else's data by changing an identifier."),
        L("Validación de entradas: formularios, archivos subidos y parámetros.", "Input handling: forms, uploads and parameters."),
        L("Configuración: cabeceras de seguridad, HTTPS y errores que revelan información.", "Configuration: security headers, HTTPS and errors that leak information."),
        L("Dependencias y secretos expuestos.", "Dependencies and exposed secrets."),
      ]],
      ["p", L(
        "Como referencia se usan marcos públicos como OWASP Top 10 y OWASP ASVS, adaptados al alcance de cada proyecto.",
        "Public frameworks such as the OWASP Top 10 and OWASP ASVS are used as a reference, adapted to each project's scope.",
      )],
      ["h2", L("Cómo es el proceso", "How the process works")],
      ["ol", [
        L("Contexto: qué hace la aplicación, qué datos maneja y qué te preocupa.", "Context: what the application does, what data it handles and what worries you."),
        L("Alcance y autorización por escrito: qué se prueba, con qué cuentas y en qué ventana de tiempo.", "Scope and written authorization: what is tested, with which accounts and in which time window."),
        L("Evaluación: reconocimiento, pruebas manuales y verificación de cada hallazgo.", "Assessment: reconnaissance, manual testing and verification of every finding."),
        L("Priorización: cada fallo se ordena por exposición, impacto y esfuerzo de corrección.", "Prioritization: each flaw is ranked by exposure, impact and remediation effort."),
        L("Informe y, según el alcance, revalidación de las correcciones.", "Report and, depending on scope, revalidation of the fixes."),
      ]],
      ["h2", L("Qué recibes al final", "What you receive")],
      ["p", L(
        "Un informe útil no es un PDF de cien páginas. Para cada hallazgo debería incluir la evidencia, el componente afectado, la severidad, el impacto en el negocio y una recomendación concreta de corrección, además de un orden sugerido para atacarlos.",
        "A useful report is not a hundred-page PDF. For each finding it should include the evidence, the affected component, the severity, the business impact and a concrete fix, plus a suggested order for tackling them.",
      )],
      ["h2", L("Cuándo conviene hacerlo", "When to schedule one")],
      ["ul", [
        L("Antes de lanzar una aplicación que maneja datos de clientes, pacientes o pagos.", "Before launching an application that handles customer, patient or payment data."),
        L("Después de cambios grandes: nuevo sistema de inicio de sesión, nueva API, integración de IA.", "After major changes: a new sign-in system, a new API, an AI integration."),
        L("Cuando un cliente, inversionista o socio te pide evidencia de seguridad.", "When a customer, investor or partner asks for security evidence."),
        L("De forma periódica, si la aplicación es crítica para tu negocio.", "Periodically, if the application is critical to your business."),
      ]],
      ["note", L(
        "Un pentest solo se hace sobre sistemas propios o con autorización expresa del dueño. Probar sistemas ajenos sin permiso puede ser un delito.",
        "A pentest is only performed on systems you own or with the owner's explicit authorization. Testing other people's systems without permission can be a crime.",
      )],
    ],
  },
  {
    id: "supabase-rls",
    slug: L("row-level-security-supabase-saas", "supabase-row-level-security-saas"),
    title: L("Row Level Security en Supabase para un SaaS", "Supabase Row Level Security for multi-tenant SaaS"),
    h1: L(
      "Row Level Security en Supabase: cómo aislar los datos de cada cliente en un SaaS",
      "Supabase Row Level Security: how to isolate each customer's data in a SaaS",
    ),
    description: L(
      "Cómo usar Row Level Security en Supabase y PostgreSQL para que cada cliente de un SaaS vea solo sus datos, con políticas de ejemplo y cómo probarlas.",
      "How to use Row Level Security in Supabase and PostgreSQL so each SaaS customer only sees their own data, with example policies and how to test them.",
    ),
    published: "2026-11-15",
    updated: "2026-12-14",
    topic: L("SaaS y bases de datos", "SaaS & databases"),
    related: [["service", "web-applications"], ["service", "api-security"], ["project", "prez"], ["research", "pgbouncer-security-release-december-2026"]],
    body: [
      ["p", L(
        "En un SaaS multi-tenant, muchas empresas comparten la misma base de datos. El error más grave que puede tener es que un cliente vea los datos de otro. En productos como BARBUS y PREZ resuelvo ese riesgo en la capa que no se puede saltar: la propia base de datos, con Row Level Security (RLS).",
        "In a multi-tenant SaaS, many companies share one database. The most serious bug it can have is one customer seeing another's data. In products such as BARBUS and PREZ I address that risk at the layer that cannot be bypassed: the database itself, using Row Level Security (RLS).",
      )],
      ["h2", L("Por qué no basta con filtrar en la aplicación", "Why filtering in the application is not enough")],
      ["p", L(
        "Si la única protección es un filtro en el código —“trae las citas de esta barbería”—, basta un endpoint olvidado o una consulta mal escrita para exponer todo. Con Supabase el riesgo es mayor, porque el navegador puede consultar la base de datos directamente a través de su API. Sin RLS, la clave pública da acceso a todas las filas.",
        "If the only protection is a filter in the code — “fetch this barbershop's appointments” — one forgotten endpoint or badly written query is enough to expose everything. With Supabase the risk is higher, because the browser can query the database directly through its API. Without RLS, the public key grants access to every row.",
      )],
      ["h2", L("El modelo: cada fila pertenece a una organización", "The model: every row belongs to an organization")],
      ["p", L(
        "La base es sencilla: cada tabla con datos de clientes tiene una columna que indica a qué organización pertenece, y una tabla de membresías relaciona a cada usuario con sus organizaciones.",
        "The foundation is simple: every table with customer data has a column saying which organization it belongs to, and a membership table links each user to their organizations.",
      )],
      ["code", "sql", `-- Each user can belong to one or more organizations
create table memberships (
  user_id uuid references auth.users not null,
  org_id  uuid references organizations not null,
  role    text not null default 'member',
  primary key (user_id, org_id)
);

create table appointments (
  id      uuid primary key default gen_random_uuid(),
  org_id  uuid references organizations not null,
  starts_at timestamptz not null
);

alter table appointments enable row level security;

-- Members can read their organization's rows
create policy "members read own org"
on appointments for select
to authenticated
using (
  org_id in (select org_id from memberships where user_id = (select auth.uid()))
);

-- Members can only insert rows into their own organization
create policy "members insert own org"
on appointments for insert
to authenticated
with check (
  org_id in (select org_id from memberships where user_id = (select auth.uid()))
);`],
      ["p", L(
        "Con RLS activado, una tabla sin políticas no devuelve nada: el acceso queda cerrado por defecto y cada permiso se abre de forma explícita. Escribir auth.uid() dentro de un select permite que PostgreSQL lo evalúe una sola vez por consulta, lo que mejora el rendimiento en tablas grandes.",
        "With RLS enabled, a table with no policies returns nothing: access is closed by default and every permission is opened explicitly. Wrapping auth.uid() in a select lets PostgreSQL evaluate it once per query, which improves performance on large tables.",
      )],
      ["h2", L("Errores comunes", "Common mistakes")],
      ["ul", [
        L("Activar RLS en unas tablas y olvidarlo en otras, sobre todo en tablas nuevas.", "Enabling RLS on some tables and forgetting others, especially new ones."),
        L("Escribir una política de lectura y ninguna para insertar o editar, o usar using donde hace falta with check.", "Writing a read policy but none for insert or update, or using using where with check is needed."),
        L("Permitir que el usuario edite su propio rol o su organización desde el navegador.", "Letting users edit their own role or organization from the browser."),
        L("Usar la clave de servicio (service role) en el frontend: esa clave ignora RLS.", "Using the service-role key in the frontend: that key bypasses RLS."),
        L("Confiar en el middleware para autorizar y no en la base de datos.", "Relying on middleware for authorization instead of the database."),
      ]],
      ["h2", L("Cómo probar que funciona", "How to prove it works")],
      ["p", L(
        "Una política que no se prueba es una suposición. En PREZ uso pgTAP para escribir pruebas que se ejecutan contra la base de datos: un usuario de la organización A intenta leer, crear, editar y borrar datos de la organización B, y cada intento debe fallar. Esas pruebas corren en cada cambio, así una migración nueva no puede abrir un hueco sin que nadie lo note.",
        "An untested policy is an assumption. In PREZ I use pgTAP to write tests that run against the database: a user from organization A tries to read, create, update and delete organization B's data, and every attempt must fail. Those tests run on every change, so a new migration cannot open a gap unnoticed.",
      )],
      ["p", L(
        "Además, Supabase ofrece un asesor de seguridad que avisa de tablas sin RLS y de funciones con permisos demasiado amplios. Vale la pena revisarlo antes de cada lanzamiento.",
        "Supabase also provides a security advisor that flags tables without RLS and functions with overly broad permissions. It is worth checking before every release.",
      )],
      ["note", L(
        "El código de este artículo es un ejemplo genérico para explicar el patrón. Cada producto necesita políticas diseñadas para su propio modelo de datos.",
        "The code in this article is a generic example to explain the pattern. Every product needs policies designed for its own data model.",
      )],
    ],
  },
  {
    id: "website-security-checklist",
    slug: L("checklist-seguridad-pagina-web", "website-security-checklist"),
    title: L("Checklist de seguridad para tu página web", "Website security checklist before launch"),
    h1: L(
      "Checklist de seguridad antes de lanzar tu página web: 12 puntos",
      "Website security checklist before launch: 12 points",
    ),
    description: L(
      "Doce controles de seguridad para revisar antes de publicar una página web: HTTPS, cabeceras, formularios, dependencias, copias de seguridad y más.",
      "Twelve security checks to run before publishing a website: HTTPS, security headers, forms, dependencies, backups, privacy and more.",
    ),
    published: "2026-11-15",
    updated: "2026-12-14",
    topic: L("Ciberseguridad", "Cybersecurity"),
    related: [["service", "websites"], ["service", "infrastructure-security"], ["project", "codegurex-com"], ["research", "nextjs-security-release-december-2026"]],
    body: [
      ["p", L(
        "Una página web corporativa parece de bajo riesgo, pero es la puerta de entrada de tu empresa: recibe datos de contacto, carga scripts de terceros y representa tu marca. Esta es la lista que aplico antes de publicar mis propios sitios, incluido codegurex.com.",
        "A corporate website looks low-risk, but it is your company's front door: it receives contact details, loads third-party scripts and represents your brand. This is the checklist I apply before publishing my own sites, including codegurex.com.",
      )],
      ["h2", L("Conexión y servidor", "Connection and server")],
      ["ol", [
        L("HTTPS en todas las páginas y redirección automática desde HTTP.", "HTTPS on every page, with an automatic redirect from HTTP."),
        L("HSTS activado, para que el navegador nunca vuelva a usar HTTP con tu dominio.", "HSTS enabled, so browsers never fall back to HTTP for your domain."),
        L("Una versión canónica del dominio (con o sin www) y la otra redirigida con 301.", "One canonical version of the domain (with or without www) and the other redirected with a 301."),
      ]],
      ["h2", L("Cabeceras de seguridad", "Security headers")],
      ["ol", [
        L("Content-Security-Policy: define desde dónde puede cargar scripts y estilos tu página. Es la defensa más fuerte contra la inyección de código.", "Content-Security-Policy: defines where your page may load scripts and styles from. It is the strongest defence against code injection."),
        L("X-Frame-Options o frame-ancestors, para que nadie incruste tu sitio dentro de otro y engañe a tus visitantes.", "X-Frame-Options or frame-ancestors, so nobody can embed your site inside another and trick your visitors."),
        L("X-Content-Type-Options, Referrer-Policy y Permissions-Policy, para reducir comportamientos innecesarios del navegador.", "X-Content-Type-Options, Referrer-Policy and Permissions-Policy, to reduce unnecessary browser behaviour."),
      ]],
      ["h2", L("Formularios y datos", "Forms and data")],
      ["ol", [
        L("Pide solo los datos que necesitas. Un formulario de contacto no necesita cédula ni dirección.", "Ask only for the data you need. A contact form does not need an ID number or a home address."),
        L("Valida los datos y protege el formulario contra el spam: un campo trampa (honeypot) y un límite de envíos ayudan mucho.", "Validate input and protect the form against spam: a honeypot field and a submission limit go a long way."),
        L("Publica una política de privacidad clara y pide consentimiento antes de activar analítica.", "Publish a clear privacy policy and ask for consent before enabling analytics."),
      ]],
      ["h2", L("Código y operación", "Code and operations")],
      ["ol", [
        L("Ninguna clave, token ni contraseña en el código público ni en el repositorio.", "No keys, tokens or passwords in public code or in the repository."),
        L("Dependencias actualizadas, sin plugins abandonados. Cuanto menos código de terceros, menos riesgo.", "Up-to-date dependencies and no abandoned plugins. The less third-party code, the lower the risk."),
        L("Copias de seguridad probadas: una copia que nunca se ha restaurado no es una copia confiable.", "Tested backups: a backup that has never been restored is not a reliable backup."),
      ]],
      ["h2", L("Cómo verificarlo tú mismo", "How to check it yourself")],
      ["p", L(
        "Abre las herramientas de desarrollo del navegador, ve a la pestaña Red, recarga la página y revisa las cabeceras de respuesta del documento. Si no ves Content-Security-Policy ni Strict-Transport-Security, tu sitio tiene trabajo pendiente. También puedes ejecutar Lighthouse desde Chrome para revisar buenas prácticas, accesibilidad y SEO en un solo informe.",
        "Open your browser's developer tools, go to the Network tab, reload the page and check the document's response headers. If you do not see Content-Security-Policy and Strict-Transport-Security, your site has work to do. You can also run Lighthouse from Chrome to review best practices, accessibility and SEO in one report.",
      )],
      ["p", L(
        "Si tu sitio ya está publicado y no sabes cómo está, puedo revisarlo con autorización: rendimiento, SEO técnico y seguridad.",
        "If your site is already live and you are not sure where it stands, I can review it with your authorization: performance, technical SEO and security.",
      )],
    ],
  },
];

// Primary-location landing page (HQ city). One page only: no city-swapped doorway pages.
