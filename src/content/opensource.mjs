import { L } from "./site.mjs";

// Tools catalog. GitHub is the source of truth: every field below was checked
// against the public repository on `verified`. Unknown values stay null and are shown
// as such ("no release published", "no LICENSE file") — never guessed.
//
// status: experimental | alpha | beta | stable | archived
// npm: package name when published there.
// release: null until a GitHub Release exists; then { tag, url, date }.
// license: a string (SPDX id) or L() text; null when the repository has no LICENSE file.
const ALL_RIGHTS = L("Todos los derechos reservados", "All rights reserved");
const ALL_RIGHTS_NOTE = L(
  "Puedes descargarla y usarla gratis. No se puede modificar, copiar ni redistribuir sin permiso por escrito.",
  "You may download and use it free of charge. It may not be modified, copied or redistributed without written permission.",
);

export const TOOLS = [
  {
    slug: "codegurex-path",
    name: L("CodeGurex Path", "CodeGurex Path"),
    repoName: "codegurex-path",
    npm: "codegurex-path",
    category: "learning",
    status: "beta",
    purpose: "educational",
    summary: L(
      "Aprende ciberseguridad desde tu terminal: 88 lecciones, laboratorios y simuladores a pantalla completa, de los fundamentos a la seguridad de IA.",
      "Learn cybersecurity in your terminal: 88 full-screen lessons, labs and simulators, from the fundamentals to AI security.",
    ),
    problem: L(
      "Empezar en ciberseguridad entendiendo primero cómo funcionan los sistemas, con una ruta ordenada, gratis y en español, sin crear una cuenta.",
      "Start in cybersecurity by first understanding how systems work, with an ordered, free path in Spanish and English and no account.",
    ),
    features: [
      L("88 lecciones en 13 etapas: redes, Linux, programación, web, nube, DevSecOps, seguridad de IA y criptografía poscuántica", "88 lessons in 13 stages: networking, Linux, programming, web, cloud, DevSecOps, AI security and post-quantum cryptography"),
      L("8 laboratorios en una terminal simulada que nunca toca tus archivos", "8 labs in a simulated terminal that never touches your files"),
      L("4 simuladores: subredes, efecto avalancha del hash, TLS 1.3 poscuántico y ataque a un agente de IA", "4 simulators: subnets, hash avalanche, post-quantum TLS 1.3 and an attack on an AI agent"),
      L("Repaso espaciado: vuelve a preguntar justo antes de que se te olvide", "Spaced repetition: it asks again right before you forget"),
      L("Todo en español e inglés; detecta el idioma de tu sistema", "Everything in Spanish and English; it detects your system language"),
      L("Sin cuenta ni rastreo, y sin conexión después de instalarlo", "No account, no tracking, and offline once installed"),
    ],
    limits: [
      L("Es una base para aprender, no una certificación.", "It is a foundation for learning, not a certification."),
      L("Los exámenes reutilizan las preguntas de las lecciones.", "Exams reuse the questions from the lessons."),
      L("La pantalla completa necesita 256 colores y al menos 60x20; en otras terminales se abre una versión simple.", "Full screen needs 256 colors and at least 60x20; other terminals get a simple version."),
      L("Las terminales y los simuladores son didácticos: no sirven para auditar sistemas reales.", "The terminals and simulators are for learning: they do not audit real systems."),
    ],
    languages: ["TypeScript"],
    requires: ["Node.js 22.13+ / 24+"],
    installNote: L("Está publicado en npm: se abre con un solo comando.", "It is published on npm: one command opens it."),
    install: `npx codegurex-path
npx codegurex-path labs
npx codegurex-path tools agent`,
    code: null,
    demo: { file: "codegurex-path", alt: L("Así se abre: portada, mapa de la ruta y un laboratorio resuelto", "How it opens: home, route map and a solved lab") },
    images: [
      ["codegurex-path-lab", L("Laboratorio: encontrar un ataque en un registro, en una terminal simulada", "Lab: find an attack in a log, in a simulated terminal")],
    ],
    version: "0.2.1",
    release: null,
    license: ALL_RIGHTS,
    licenseNote: L("Puedes instalarlo y usarlo gratis. No se puede copiar, modificar ni redistribuir sin permiso escrito.", "You may install and use it for free. It may not be copied, modified or redistributed without written permission."),
    docs: "README",
    updated: "2026-12-25",
    verified: "2026-12-25",
    authorization: false,
  },
  {
    slug: "phishvigia",
    name: L("PhishVigia", "PhishVigia"),
    repoName: "phishvigia",
    category: "security",
    status: "alpha",
    purpose: "production",
    summary: L(
      "Vigila los dominios que imitan tu marca para phishing, avisa cuando aparece uno nuevo y explica cada riesgo en lenguaje claro, en español o inglés.",
      "Watches for domains that imitate your brand for phishing, alerts you when a new one appears and explains every risk in plain Spanish or English.",
    ),
    problem: L(
      "Detectar a tiempo un dominio que se hace pasar por el de un negocio (una letra cambiada, una palabra añadida, otra terminación) y explicarlo para que lo entienda quien no es especialista en seguridad.",
      "Spot in time a domain posing as a business's own (a swapped letter, an added word, another ending) and explain it so someone who is not a security specialist understands it.",
    ),
    features: [
      L("Genera imitaciones del dominio y busca la marca en certificados públicos (crt.sh) y en dominios nuevos", "Generates look-alikes of the domain and searches for the brand in public certificates (crt.sh) and new domains"),
      L("Puntuación de 0 a 100 que siempre muestra qué la subió o la bajó", "A 0–100 score that always shows what raised or lowered it"),
      L("Informe en HTML, JSON y CSV, en español o en inglés", "Report in HTML, JSON and CSV, in Spanish or English"),
      L("Vigilancia continua con alertas por Telegram, Slack, Discord o correo", "Continuous monitoring with alerts via Telegram, Slack, Discord or email"),
      L("Borrador de denuncia al registrador, que el usuario revisa y envía", "Draft abuse report to the registrar, which the user reviews and sends"),
      L("Revisa webs sospechosas sin ejecutar su código ni enviar datos, y nunca conecta con direcciones internas", "Checks suspicious sites without running their code or submitting data, and never connects to internal addresses"),
    ],
    limits: [
      L("Versión alfa: las opciones aún pueden cambiar.", "Alpha version: options may still change."),
      L("No lo encuentra todo: la lista de dominios nuevos cubre 7 días y crt.sh a veces no responde; el informe avisa si el resultado está incompleto.", "It does not find everything: the new-domain list covers 7 days and crt.sh sometimes does not answer; the report says when the result is incomplete."),
      L("No ejecuta JavaScript, así que no ve formularios creados después de cargar la página.", "It does not run JavaScript, so it misses forms created after the page loads."),
      L("La puntuación es una señal para revisar, no una prueba de fraude. Úsalo solo para marcas propias o que tengas autorización para proteger.", "The score is a reason to look closer, not proof of fraud. Use it only for brands that are yours or that you are authorized to protect."),
    ],
    languages: ["Python"],
    requires: ["Python 3.11+", "dnspython", "publicsuffixlist"],
    installNote: L("Se instala con pip desde el release v0.1.0 de GitHub. Requiere Python 3.11 o superior.", "Install it with pip from the v0.1.0 GitHub release. Requires Python 3.11 or later."),
    install: `pip install git+https://github.com/gurexdev/phishvigia@v0.1.0
phishvigia demo
phishvigia scan yourcompany.com`,
    code: `def is_public(address: str) -> bool:
    ip = ipaddress.ip_address(address)
    if ip.version == 6:
        for inner in (ip.ipv4_mapped, ip.sixtofour):
            if inner is not None:
                ip = inner
                break
        else:
            if ip in ipaddress.ip_network("64:ff9b::/96"):
                ip = ipaddress.ip_address(int(ip) & 0xFFFFFFFF)
    return ip.is_global and not ip.is_multicast`,
    codeFile: "src/phishvigia/webcheck.py",
    version: "0.1.0",
    release: { tag: "v0.1.0", url: "https://github.com/gurexdev/phishvigia/releases/tag/v0.1.0", date: "2026-12-26" },
    license: ALL_RIGHTS,
    licenseNote: ALL_RIGHTS_NOTE,
    docs: "README",
    updated: "2026-12-26",
    verified: "2026-12-26",
    authorization: false,
  },
  {
    slug: "password-manager",
    name: L("Gestor de contraseñas CLI", "CLI password manager"),
    repoName: "Gestor-Contrase-as",
    category: "security",
    status: "experimental",
    purpose: "educational",
    summary: L(
      "Bóveda local de contraseñas en la terminal que cifra todo, también usuarios y servicios, con Fernet y una clave derivada con scrypt.",
      "A local password vault for the terminal that encrypts everything, including usernames and services, with Fernet and a scrypt-derived key.",
    ),
    problem: L(
      "Entender cómo un gestor de contraseñas protege una bóveda: derivación de clave, sal, cifrado autenticado y por qué la contraseña maestra nunca se guarda.",
      "Understand how a password manager protects a vault: key derivation, salt, authenticated encryption and why the master password is never stored.",
    ),
    features: [
      L("Cifra contraseñas, usuarios y nombres de servicios en un único archivo local", "Encrypts passwords, usernames and service names in a single local file"),
      L("Clave derivada con scrypt; la contraseña maestra nunca se guarda y se puede cambiar", "Key derived with scrypt; the master password is never stored and can be changed"),
      L("Generador de contraseñas y revisión de débiles, repetidas y, si se pide, filtradas (Have I Been Pwned)", "Password generator and checks for weak, reused and, on request, breached passwords (Have I Been Pwned)"),
      L("Copias cifradas: exportar e importar", "Encrypted backups: export and import"),
      L("Menú con bloqueo por inactividad, o comandos directos", "Menu with an inactivity lock, or direct commands"),
      L("Abre las bóvedas de la primera versión y guarda una copia antes de convertirlas", "Opens vaults from the first version and keeps a copy before converting them"),
    ],
    limits: [
      L("Proyecto didáctico: no sustituye a un gestor auditado como Bitwarden o KeePassXC.", "Educational project: it does not replace an audited manager such as Bitwarden or KeePassXC."),
      L("El código no ha tenido una auditoría externa.", "The code has not had an external audit."),
      L("Si olvidas la contraseña maestra, no hay forma de recuperar la bóveda.", "If you forget the master password, there is no way to recover the vault."),
      L("Sin sincronización entre dispositivos ni 2FA. La interfaz está solo en español.", "No sync between devices and no 2FA. The interface is in Spanish only."),
    ],
    languages: ["Python"],
    requires: ["Python 3.9+", "cryptography 42+"],
    install: `git clone https://github.com/gurexdev/Gestor-Contrase-as.git
cd Gestor-Contrase-as
python3 -m pip install -r requirements.txt
python3 gestor_contrasenas.py`,
    code: `def derivar_clave(maestra: str, salt: bytes, n: int = SCRYPT_N,
                  r: int = SCRYPT_R, p: int = SCRYPT_P) -> bytes:
    normalizada = unicodedata.normalize("NFC", maestra).encode("utf-8")
    kdf = Scrypt(salt=salt, length=32, n=n, r=r, p=p)
    return base64.urlsafe_b64encode(kdf.derive(normalizada))`,
    codeFile: "gestor_contrasenas.py",
    version: null,
    release: null,
    license: ALL_RIGHTS,
    licenseNote: ALL_RIGHTS_NOTE,
    docs: "README",
    updated: "2026-12-25",
    verified: "2026-12-25",
    authorization: false,
  },
  {
    slug: "phishing-detector",
    name: L("Detector de phishing", "Phishing detector"),
    repoName: "Detector-Phishing",
    category: "security",
    status: "experimental",
    purpose: "educational",
    summary: L(
      "Herramienta de línea de comandos que analiza URLs y correos, puntúa el riesgo y explica cada señal que encuentra, sin conectarse a internet.",
      "A command-line tool that analyses URLs and emails, scores the risk and explains every signal it finds, without connecting to the internet.",
    ),
    problem: L(
      "Mostrar qué señales delatan un enlace o un correo fraudulento (marcas imitadas, letras de otros alfabetos, remitentes falsos, urgencia) y por qué las reglas solas no bastan.",
      "Show which signals give away a fraudulent link or email (imitated brands, letters from other alphabets, fake senders, urgency) and why rules alone are not enough.",
    ),
    features: [
      L("Puntuación de riesgo con la explicación de cada señal", "Risk score with an explanation of every signal"),
      L("Reconoce marcas imitadas o mal escritas, de todo el mundo, España y Latinoamérica", "Recognises imitated or misspelled brands, from global names to Spain and Latin America"),
      L("Detecta letras de otros alfabetos, IP camufladas, acortadores, redirecciones y alojamientos gratuitos", "Detects letters from other alphabets, disguised IPs, shorteners, redirects and free hosting"),
      L("Analiza correos .eml: remitente, resultados de SPF, DKIM y DMARC, adjuntos y enlaces que muestran una web y llevan a otra", "Analyses .eml emails: sender, SPF, DKIM and DMARC results, attachments and links that show one site and lead to another"),
      L("Menú interactivo o comandos, con listas de URLs y resultados en JSON o CSV", "Interactive menu or commands, with URL lists and JSON or CSV output"),
      L("Solo biblioteca estándar de Python", "Python standard library only"),
    ],
    limits: [
      L("En una prueba del 25 de diciembre de 2026 avisó en el 48,4 % de 94.468 URLs de phishing reales (OpenPhish): se le escapa algo más de la mitad. También avisó por error en el 0,21 % de 20.000 webs populares.", "In a test on 25 December 2026 it flagged 48.4% of 94,468 real phishing URLs (OpenPhish), so it misses slightly more than half. It also wrongly flagged 0.21% of 20,000 popular sites."),
      L("La detección en correos tiene pruebas automáticas, pero no se ha medido con correos reales.", "Email detection has automated tests but has not been measured on real emails."),
      L("Basado en reglas: un atacante que las conozca puede esquivarlas.", "Rule-based: an attacker who knows the rules can evade them."),
      L("No descarga páginas ni sigue redirecciones. SPF, DKIM y DMARC se leen de las cabeceras del correo, no se vuelven a comprobar.", "It does not fetch pages or follow redirects. SPF, DKIM and DMARC are read from the email headers, not checked again."),
      L("Didáctico: no es un filtro de correo para producción. La interfaz está solo en español.", "Educational: it is not a production email filter. The interface is in Spanish only."),
    ],
    languages: ["Python"],
    requires: ["Python 3.8+"],
    install: `git clone https://github.com/gurexdev/Detector-Phishing.git
cd Detector-Phishing
python3 detector_phishing.py
python3 detector_phishing.py url "https://paypa1.com/login"`,
    code: null,
    version: "2.0.0",
    release: null,
    license: ALL_RIGHTS,
    licenseNote: ALL_RIGHTS_NOTE,
    docs: "README",
    updated: "2026-12-25",
    verified: "2026-12-25",
    authorization: false,
  },
  {
    slug: "port-scanner",
    name: L("Escáner de puertos TCP", "TCP port scanner"),
    repoName: "Esc-ner-Puertos",
    category: "networking",
    status: "experimental",
    purpose: "educational",
    summary: L(
      "Escáner de puertos TCP en Python puro que distingue puertos abiertos, cerrados y filtrados, y da consejos de seguridad. Pensado para aprender.",
      "A TCP port scanner in pure Python that tells open, closed and filtered ports apart and gives security advice. Built for learning.",
    ),
    problem: L(
      "Entender qué hace realmente un escáner: abrir conexiones, medir tiempos de espera, paralelizar y reconocer servicios comunes, antes de usar herramientas profesionales como Nmap.",
      "Understand what a scanner actually does: open connections, handle timeouts, run in parallel and recognise common services, before using professional tools such as Nmap.",
    ),
    features: [
      L("Distingue puertos abiertos, cerrados y filtrados con conexiones TCP completas", "Tells open, closed and filtered ports apart using full TCP connections"),
      L("Reconoce 28 servicios comunes y da un consejo de seguridad cuando conviene revisar el puerto", "Recognises 28 common services and gives security advice when a port deserves a closer look"),
      L("Lee el saludo (banner) de cada servicio abierto si se le pide", "Reads the banner of each open service on request"),
      L("Escaneo concurrente con barra de progreso, en IPv4 e IPv6", "Concurrent scanning with a progress bar, over IPv4 and IPv6"),
      L("Menú interactivo o comandos, con resultados en JSON y CSV", "Interactive menu or commands, with JSON and CSV output"),
      L("Pide confirmar que tienes permiso antes de escanear una IP pública", "Asks you to confirm you have permission before scanning a public IP"),
      L("Sin dependencias externas", "No external dependencies"),
    ],
    limits: [
      L("Solo TCP: sin UDP, escaneo SYN, detección de versiones ni de sistema operativo.", "TCP only: no UDP, SYN scanning, version or OS detection."),
      L("El servicio se deduce del número de puerto: es una pista, no una prueba.", "The service is inferred from the port number: a hint, not proof."),
      L("En redes lentas un puerto abierto puede salir como filtrado; ayuda aumentar el tiempo de espera.", "On slow networks an open port may show as filtered; a longer timeout helps."),
      L("Didáctico: para trabajo real, Nmap. La interfaz está solo en español.", "Educational: for real work, use Nmap. The interface is in Spanish only."),
    ],
    languages: ["Python"],
    requires: ["Python 3.8+"],
    install: `git clone https://github.com/gurexdev/Esc-ner-Puertos.git
cd Esc-ner-Puertos
python3 escaner_puertos.py
python3 escaner_puertos.py 127.0.0.1 -p 1-1024 --banner`,
    code: null,
    version: "2.0.0",
    release: null,
    license: ALL_RIGHTS,
    licenseNote: ALL_RIGHTS_NOTE,
    docs: "README",
    updated: "2026-12-25",
    verified: "2026-12-25",
    // Scanning third-party hosts without permission can be illegal.
    authorization: true,
  },
];

export const PURPOSE = {
  educational: L("Educativo", "Educational"),
  production: L("Uso real", "Production use"),
};

export const repoUrl = (tool) => `https://github.com/gurexdev/${tool.repoName}`;
