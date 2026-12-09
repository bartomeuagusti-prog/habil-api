// Legal notice (LSSI), privacy policy (GDPR) and short terms of use, in EN / ES / CA.
export const OWNER = { name: 'CHEFANDVIP SL', cif: 'B-55304117', address: 'Gran Via de Jaume I, 22, 17001 Girona (Spain)', email: 'contact@emasepp.com' };
export const LEGAL_UPDATED = '2026-12-10';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const mail = `<a href="mailto:${OWNER.email}">${OWNER.email}</a>`;
const PD = '<a href="https://github.com/vacanza/holidays">python-holidays</a>';

const L = {
  en: {
    lang: 'en', home: '/', back: '← Hàbil API', legalPath: '/legal', privPath: '/privacy', navLegal: 'Legal notice & terms', navPriv: 'Privacy policy', updated: 'Last updated',
    legalTitle: 'Legal notice & terms of use', privTitle: 'Privacy policy',
    legal: [
      ['Owner of the website (Law 34/2002, LSSI-CE)', `<p>This website and API are operated by <b>${OWNER.name}</b>, tax ID (CIF) ${OWNER.cif}, registered office at ${OWNER.address}. Contact: ${mail}.</p>`],
      ['The service', '<p>Hàbil API provides public holidays, business-day calculations and deadline calculations through a REST API, an OpenAPI description and an MCP server. It is not an official government service. Data comes from official publications and open datasets (see below) and is offered as a calculation aid, without warranty. It is not legal advice: you are responsible for verifying any deadline that has legal consequences against the official sources.</p>'],
      ['Terms of use', '<p>By creating an API key or using the API you accept these terms. Use the service lawfully and do not try to disrupt it or circumvent its limits. Free keys include 1,000 requests per month and 60 per minute; the shared <code>demo</code> key is rate-limited per IP address. We may disable keys that are abused. Paid plans, when available, will show their price and conditions before purchase. The service is provided "as is" and may change or be interrupted; to the extent permitted by law, CHEFANDVIP SL is not liable for indirect damages or for decisions taken on the basis of the data. Spanish law applies; courts of Girona, without prejudice to the rights of consumers.</p>'],
      ['Intellectual property and sources', `<p>The software is published under the MIT licence. Global holiday and market calendars (/v2, /holidays pages, MCP) are derived from ${PD}, MIT License, Copyright (c) Vacanza Team and individual contributors (2017–present), (c) dr-prodigy 2017–2023, (c) ryanss 2014–2017. Some dates are estimates (flagged <code>estimated</code>). Spanish data: Agencia Estatal Boletín Oficial del Estado (boe.es), BOE-A-2025-21667 and BOE-A-2026-21254; Generalitat de Catalunya, Departament d'Empresa i Treball, <i>Calendari de festes locals a Catalunya</i> (open data, dataset b4eh-r8up).</p>`],
    ],
    priv: [
      ['Controller', `<p><b>${OWNER.name}</b>, CIF ${OWNER.cif}, ${OWNER.address}. Contact for any privacy matter: ${mail}.</p>`],
      ['What we collect, why and on what legal basis', `<table><tr><th>Data</th><th>Purpose</th><th>Legal basis (GDPR)</th><th>Retention</th></tr>
<tr><td>E-mail address and creation date of your API key, plus a hash of the key (the key itself is never stored)</td><td>Provide your key, apply limits, prevent abuse, send service notices about your key</td><td>Contract / pre-contractual measures (art. 6.1.b)</td><td>Until you delete the key</td></tr>
<tr><td>E-mail, chosen plan and use case on the paid-plan waiting list</td><td>One e-mail when paid plans open</td><td>Consent (art. 6.1.a), withdrawable at any time</td><td>Until paid plans open and you reply, or until you ask us to delete it</td></tr>
<tr><td>Technical logs: IP address, URL requested, status, timestamp; hashed-IP daily counters for sign-up limits; aggregated monthly usage counters per key</td><td>Security, abuse prevention, operation and capacity of the service</td><td>Legitimate interest (art. 6.1.f)</td><td>Counters: 2 days (IP) / 70 days (usage). Logs: the short period kept by our host</td></tr></table>
<p>We do not store the parameters of your API requests beyond the aggregated counters. We do not use cookies and have no analytics or advertising trackers. We do not sell personal data and do not send commercial e-mails without your consent.</p>`],
      ['Recipients and transfers', '<p>Our hosting provider Cloudflare, Inc. processes the data on our behalf (Cloudflare Workers and KV). Where data is processed outside the EEA, transfers rely on the EU–US Data Privacy Framework and/or standard contractual clauses. The documentation page loads a script from cdn.redoc.ly, which may receive your IP address. We do not share data with anyone else except where the law requires it.</p>'],
      ['Your rights', `<p>You may request access, rectification, erasure, restriction, portability and object to processing by writing to ${mail}. You can delete your key and the e-mail stored with it yourself with <code>DELETE /v1/keys</code> and your key. You may also lodge a complaint with the Spanish data protection authority, <a href="https://www.aepd.es">Agencia Española de Protección de Datos (aepd.es)</a>.</p>`],
    ],
  },
  es: {
    lang: 'es', home: '/es', back: '← Hàbil API', legalPath: '/es/legal', privPath: '/es/privacy', navLegal: 'Aviso legal y términos', navPriv: 'Política de privacidad', updated: 'Última actualización',
    legalTitle: 'Aviso legal y términos de uso', privTitle: 'Política de privacidad',
    legal: [
      ['Titular del sitio web (Ley 34/2002, LSSI-CE)', `<p>Este sitio web y la API son titularidad de <b>${OWNER.name}</b>, CIF ${OWNER.cif}, con domicilio social en ${OWNER.address}. Contacto: ${mail}.</p>`],
      ['El servicio', '<p>Hàbil API ofrece festivos, cálculo de días hábiles y cálculo de plazos mediante una API REST, una descripción OpenAPI y un servidor MCP. No es un servicio oficial de ninguna administración. Los datos proceden de publicaciones oficiales y conjuntos de datos abiertos (ver más abajo) y se ofrecen como ayuda de cálculo, sin garantía. No constituye asesoramiento jurídico: eres responsable de verificar con las fuentes oficiales cualquier plazo con consecuencias legales.</p>'],
      ['Condiciones de uso', '<p>Al crear una clave de API o usar la API aceptas estas condiciones. Usa el servicio de forma lícita y no intentes interrumpirlo ni eludir sus límites. Las claves gratuitas incluyen 1.000 peticiones al mes y 60 por minuto; la clave compartida <code>demo</code> tiene un límite por dirección IP. Podemos desactivar las claves que se usen de forma abusiva. Los planes de pago, cuando estén disponibles, mostrarán su precio y condiciones antes de la compra. El servicio se presta «tal cual» y puede cambiar o interrumpirse; en la medida en que la ley lo permita, CHEFANDVIP SL no responde de daños indirectos ni de decisiones tomadas a partir de los datos. Se aplica la ley española; juzgados de Girona, sin perjuicio de los derechos de los consumidores.</p>'],
      ['Propiedad intelectual y fuentes', `<p>El software se publica bajo licencia MIT. Los calendarios globales de festivos y mercados (/v2, páginas /holidays, MCP) derivan de ${PD}, licencia MIT, Copyright (c) Vacanza Team y colaboradores (2017–actualidad), (c) dr-prodigy 2017–2023, (c) ryanss 2014–2017. Algunas fechas son estimaciones (marcadas <code>estimated</code>). Datos de España: Agencia Estatal Boletín Oficial del Estado (boe.es), BOE-A-2025-21667 y BOE-A-2026-21254; Generalitat de Catalunya, Departament d'Empresa i Treball, <i>Calendari de festes locals a Catalunya</i> (datos abiertos, dataset b4eh-r8up).</p>`],
    ],
    priv: [
      ['Responsable', `<p><b>${OWNER.name}</b>, CIF ${OWNER.cif}, ${OWNER.address}. Contacto para cualquier asunto de privacidad: ${mail}.</p>`],
      ['Qué datos tratamos, para qué y con qué base jurídica', `<table><tr><th>Datos</th><th>Finalidad</th><th>Base jurídica (RGPD)</th><th>Conservación</th></tr>
<tr><td>Correo electrónico y fecha de creación de tu clave de API, y un hash de la clave (la clave en sí no se guarda)</td><td>Proporcionar tu clave, aplicar límites, prevenir abusos y enviar avisos de servicio sobre tu clave</td><td>Ejecución de un contrato / medidas precontractuales (art. 6.1.b)</td><td>Hasta que borres la clave</td></tr>
<tr><td>Correo, plan elegido y caso de uso en la lista de espera de planes de pago</td><td>Un único correo cuando abran los planes de pago</td><td>Consentimiento (art. 6.1.a), revocable en cualquier momento</td><td>Hasta que abran los planes de pago y respondas, o hasta que pidas su supresión</td></tr>
<tr><td>Registros técnicos: dirección IP, URL solicitada, estado, fecha y hora; contadores diarios de IP con hash para limitar altas; contadores mensuales agregados por clave</td><td>Seguridad, prevención de abusos, operación y capacidad del servicio</td><td>Interés legítimo (art. 6.1.f)</td><td>Contadores: 2 días (IP) / 70 días (uso). Registros: el breve plazo que conserve nuestro proveedor</td></tr></table>
<p>No guardamos los parámetros de tus peticiones más allá de los contadores agregados. No usamos cookies ni herramientas de analítica o publicidad. No vendemos datos personales y no enviamos correos comerciales sin tu consentimiento.</p>`],
      ['Destinatarios y transferencias', '<p>Nuestro proveedor de alojamiento, Cloudflare, Inc., trata los datos por cuenta nuestra (Cloudflare Workers y KV). Cuando el tratamiento se realiza fuera del EEE, las transferencias se amparan en el Marco de Privacidad de Datos UE–EE. UU. y/o en cláusulas contractuales tipo. La página de documentación carga un script de cdn.redoc.ly, que puede recibir tu dirección IP. No cedemos datos a terceros salvo obligación legal.</p>'],
      ['Tus derechos', `<p>Puedes solicitar el acceso, la rectificación, la supresión, la limitación, la portabilidad y oponerte al tratamiento escribiendo a ${mail}. Puedes borrar tú mismo tu clave y el correo asociado con <code>DELETE /v1/keys</code> y tu clave. También puedes presentar una reclamación ante la <a href="https://www.aepd.es">Agencia Española de Protección de Datos (aepd.es)</a>.</p>`],
    ],
  },
  ca: {
    lang: 'ca', home: '/ca', back: '← Hàbil API', legalPath: '/ca/legal', privPath: '/ca/privacy', navLegal: 'Avís legal i termes', navPriv: 'Política de privadesa', updated: 'Darrera actualització',
    legalTitle: 'Avís legal i termes d\'ús', privTitle: 'Política de privadesa',
    legal: [
      ['Titular del lloc web (Llei 34/2002, LSSI-CE)', `<p>Aquest lloc web i l'API són titularitat de <b>${OWNER.name}</b>, CIF ${OWNER.cif}, amb domicili social a ${OWNER.address}. Contacte: ${mail}.</p>`],
      ['El servei', '<p>Hàbil API ofereix festius, càlcul de dies hàbils i càlcul de terminis mitjançant una API REST, una descripció OpenAPI i un servidor MCP. No és un servei oficial de cap administració. Les dades provenen de publicacions oficials i conjunts de dades oberts (vegeu més avall) i s\'ofereixen com a ajuda de càlcul, sense garantia. No constitueix assessorament jurídic: ets responsable de verificar amb les fonts oficials qualsevol termini amb conseqüències legals.</p>'],
      ['Condicions d\'ús', '<p>En crear una clau d\'API o usar l\'API acceptes aquestes condicions. Usa el servei de manera lícita i no intentis interrompre\'l ni eludir-ne els límits. Les claus gratuïtes inclouen 1.000 peticions al mes i 60 per minut; la clau compartida <code>demo</code> té un límit per adreça IP. Podem desactivar les claus que s\'usin de manera abusiva. Els plans de pagament, quan estiguin disponibles, mostraran el preu i les condicions abans de la compra. El servei es presta «tal com és» i pot canviar o interrompre\'s; en la mesura que la llei ho permeti, CHEFANDVIP SL no respon de danys indirectes ni de decisions preses a partir de les dades. S\'aplica la llei espanyola; jutjats de Girona, sense perjudici dels drets dels consumidors.</p>'],
      ['Propietat intel·lectual i fonts', `<p>El programari es publica sota llicència MIT. Els calendaris globals de festius i mercats (/v2, pàgines /holidays, MCP) deriven de ${PD}, llicència MIT, Copyright (c) Vacanza Team i col·laboradors (2017–actualitat), (c) dr-prodigy 2017–2023, (c) ryanss 2014–2017. Algunes dates són estimacions (marcades <code>estimated</code>). Dades d'Espanya: Agencia Estatal Boletín Oficial del Estado (boe.es), BOE-A-2025-21667 i BOE-A-2026-21254; Generalitat de Catalunya, Departament d'Empresa i Treball, <i>Calendari de festes locals a Catalunya</i> (dades obertes, dataset b4eh-r8up).</p>`],
    ],
    priv: [
      ['Responsable', `<p><b>${OWNER.name}</b>, CIF ${OWNER.cif}, ${OWNER.address}. Contacte per a qualsevol afer de privadesa: ${mail}.</p>`],
      ['Quines dades tractem, per què i amb quina base jurídica', `<table><tr><th>Dades</th><th>Finalitat</th><th>Base jurídica (RGPD)</th><th>Conservació</th></tr>
<tr><td>Correu electrònic i data de creació de la teva clau d'API, i un hash de la clau (la clau en si no es desa)</td><td>Proporcionar la teva clau, aplicar límits, prevenir abusos i enviar avisos de servei sobre la clau</td><td>Execució d'un contracte / mesures precontractuals (art. 6.1.b)</td><td>Fins que esborris la clau</td></tr>
<tr><td>Correu, pla triat i cas d'ús a la llista d'espera de plans de pagament</td><td>Un únic correu quan obrin els plans de pagament</td><td>Consentiment (art. 6.1.a), revocable en qualsevol moment</td><td>Fins que obrin els plans de pagament i responguis, o fins que en demanis la supressió</td></tr>
<tr><td>Registres tècnics: adreça IP, URL sol·licitada, estat, data i hora; comptadors diaris d'IP amb hash per limitar altes; comptadors mensuals agregats per clau</td><td>Seguretat, prevenció d'abusos, operació i capacitat del servei</td><td>Interès legítim (art. 6.1.f)</td><td>Comptadors: 2 dies (IP) / 70 dies (ús). Registres: el breu termini que conservi el nostre proveïdor</td></tr></table>
<p>No desem els paràmetres de les teves peticions més enllà dels comptadors agregats. No fem servir galetes ni eines d'analítica o publicitat. No venem dades personals i no enviem correus comercials sense el teu consentiment.</p>`],
      ['Destinataris i transferències', '<p>El nostre proveïdor d\'allotjament, Cloudflare, Inc., tracta les dades per compte nostre (Cloudflare Workers i KV). Quan el tractament es fa fora de l\'EEE, les transferències es basen en el Marc de Privadesa de Dades UE–EUA i/o clàusules contractuals tipus. La pàgina de documentació carrega un script de cdn.redoc.ly, que pot rebre la teva adreça IP. No cedim dades a tercers llevat d\'obligació legal.</p>'],
      ['Els teus drets', `<p>Pots sol·licitar l'accés, la rectificació, la supressió, la limitació, la portabilitat i oposar-te al tractament escrivint a ${mail}. Pots esborrar tu mateix la teva clau i el correu associat amb <code>DELETE /v1/keys</code> i la teva clau. També pots presentar una reclamació davant l'<a href="https://www.aepd.es">Agencia Española de Protección de Datos (aepd.es)</a> o l'<a href="https://apdcat.gencat.cat">Autoritat Catalana de Protecció de Dades</a>.</p>`],
    ],
  },
};

const CSS = `:root{--ink:#14110f;--paper:#f6f1e7;--accent:#b4441f;--muted:#6b6259;--line:#d9cfbf}@media(prefers-color-scheme:dark){:root{--ink:#efe8dc;--paper:#16130f;--accent:#e2774f;--muted:#a59a8c;--line:#3a332b}}
body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.6 Charter,'Iowan Old Style',Georgia,serif}a{color:var(--accent)}.w{max-width:820px;margin:0 auto;padding:28px 22px 60px}
h1{font-size:38px;letter-spacing:-.02em;margin:18px 0 6px}h2{font-size:21px;margin:30px 0 8px}table{border-collapse:collapse;width:100%;font-size:14.5px}th,td{border:1px solid var(--line);padding:8px;text-align:left;vertical-align:top}
nav{display:flex;flex-wrap:wrap;gap:16px;font:14px ui-sans-serif,system-ui,sans-serif}.m{color:var(--muted);font:14px ui-sans-serif,system-ui,sans-serif}code{font:14px ui-monospace,Menlo,monospace}`;

export function legalPath(lang, kind) { return (lang === 'en' ? '' : '/' + lang) + '/' + kind; }

export function legalPage(lang, kind, base) {
  const t = L[lang] || L.en; const isPriv = kind === 'privacy';
  const sections = isPriv ? t.priv : t.legal; const title = isPriv ? t.privTitle : t.legalTitle;
  const alt = ['en', 'es', 'ca'].map((l) => `<link rel="alternate" hreflang="${l}" href="${base}${legalPath(l, kind)}">`).join('');
  return `<!doctype html><html lang="${t.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} — Hàbil API</title><meta name="robots" content="index,follow"><link rel="canonical" href="${base}${legalPath(lang, kind)}">${alt}<style>${CSS}</style></head><body><div class="w">
<nav><a href="${t.home}">${t.back}</a><a href="${t.legalPath}">${t.navLegal}</a><a href="${t.privPath}">${t.navPriv}</a><span style="flex:1"></span><a href="/${kind}">EN</a><a href="/es/${kind}">ES</a><a href="/ca/${kind}">CA</a></nav>
<h1>${esc(title)}</h1><div class="m">${t.updated}: ${LEGAL_UPDATED}</div>
${sections.map(([h, b]) => `<h2>${h}</h2>${b}`).join('\n')}
</div></body></html>`;
}

// Short owner line + links, for page footers.
export function legalFooter(lang) {
  const t = L[lang] || L.en;
  return `<span class="legalfoot">© ${OWNER.name} · CIF ${OWNER.cif} · ${esc(OWNER.address)} · <a href="mailto:${OWNER.email}">${OWNER.email}</a> · <a href="${t.legalPath}">${t.navLegal}</a> · <a href="${t.privPath}">${t.navPriv}</a></span>`;
}
