// Formal Privacy Policy text for Arabic, Spanish, and French.
// Section ids, block order, and block types match the English document.
// A native speaker should review this text.

import type { LegalDocument } from "./legalContent";

function ltr(text: string): string {
    return "\u2066" + text + "\u2069";
}

export const PRIVACY_POLICY_ES: LegalDocument = {
    title: "Política de Privacidad",
    description: "Esta Política de Privacidad explica qué información recopilamos, cómo la utilizamos y las opciones que usted tiene.",
    lastUpdated: "Fecha de entrada en vigor: December 14, 2026 | Última actualización: December 14, 2026",
    intro: [
        "**American Lebanon Education Foundation Inc.**",
        "American Lebanon Education Foundation Inc. (\"ALEF\", \"nosotros\", \"nos\" o \"nuestro\") es una corporación sin fines de lucro de Nueva York y una organización benéfica pública 501(c)(3), EIN 41-3957218. Respetamos la privacidad de toda persona que visita usalef.org, se inscribe para recibir nuestras actualizaciones, asiste a nuestros eventos o apoya nuestra labor. Esta Política de Privacidad explica qué información recopilamos, cómo la utilizamos y las opciones que usted tiene. Se aplica a usalef.org y a sus subdominios, a nuestros formularios en línea y páginas de donación, a nuestras actualizaciones por correo electrónico y a nuestros eventos (en conjunto, los \"Servicios\").",
    ],
    sections: [
        {
            id: "information-we-collect",
            heading: "1. Información que recopilamos",
            blocks: [
                { type: "p", text: "**Información que usted nos facilita.** Recopilamos la información que usted decide proporcionar, por ejemplo cuando usted:" },
                { type: "ul", items: [
                    "se inscribe para recibir actualizaciones por correo electrónico, se une a nuestra lista de correo, firma una petición, envía un artículo o completa un formulario de contacto;",
                    "hace una donación, establece un donativo mensual, patrocina un programa o formula una promesa de donación;",
                    "se registra para un evento de ALEF, compra una entrada o registra su asistencia al llegar;",
                    "usa la función de chat de nuestro sitio web, reserva una reunión con nosotros o nos escribe; o",
                    "se ofrece como voluntario o solicita participar en un programa.",
                ] },
                { type: "p", text: "Esto puede incluir su nombre, dirección de correo electrónico, dirección postal, número de teléfono, empleador u organización, importe e historial de donaciones, preferencias de eventos, datos de homenaje o dedicatoria, y todo lo que usted escriba en un mensaje dirigido a nosotros." },
                { type: "p", text: "**Información de pago.** Las donaciones en línea, los donativos mensuales, las entradas a eventos y los patrocinios son procesados por procesadores de pago de terceros que cumplen la Payment Card Industry Data Security Standard (PCI DSS):" },
                { type: "ul", items: [
                    "**Stripe**, para las donaciones realizadas en usalef.org. Consulte la [Política de privacidad de Stripe](https://stripe.com/privacy).",
                    "**Zeffy**, para las donaciones, entradas a eventos y patrocinios realizados a través de Zeffy. Consulte la [Política de privacidad de Zeffy](https://support.zeffy.com/privacy-policy-6d7zh).",
                    "**Every.org**, si usted elige donar acciones o criptomonedas a través de Every.org. Consulte la [Política de privacidad de Every.org](https://www.every.org/privacy).",
                ] },
                { type: "p", text: "El número completo de su tarjeta o de su cuenta bancaria se envía directamente al procesador. **ALEF no recibe ni almacena números completos de tarjeta.** Recibimos datos limitados, como su nombre, el importe, la fecha, los últimos cuatro dígitos de la tarjeta y el tipo de tarjeta, para poder registrar su donación y enviarle el recibo." },
                { type: "p", text: "**Información recopilada automáticamente.** Cuando usted visita usalef.org, nosotros y nuestros proveedores de servicios recopilamos automáticamente información técnica, como su dirección IP, el tipo de navegador y de dispositivo, el sistema operativo, la página de referencia, las páginas consultadas y la ubicación general (ciudad o región, a partir de la dirección IP). Recopilamos esta información mediante cookies y herramientas similares." },
                { type: "ul", items: [
                    "**Cookies esenciales.** Hacen funcionar el sitio, el inicio de sesión, los formularios y el pago de las donaciones. Nuestro sitio web usa Firebase (Google) para el inicio de sesión.",
                    "**Analítica.** Usamos Google Analytics (identificador de medición G-ZMFX7TNF9P), cargado a través de Google Tag Manager, y Vercel Web Analytics para entender cómo los visitantes usan el sitio y así poder mejorarlo. Consulte la [Política de privacidad de Google](https://policies.google.com/privacy) y el [Aviso de privacidad de Vercel](https://vercel.com/legal/privacy-notice).",
                    "**Chat.** La función de chat de nuestro sitio web la proporciona HighLevel. Si usted la usa, HighLevel procesa los mensajes y los datos de contacto que usted introduce. Consulte la [Política de privacidad de HighLevel](https://www.gohighlevel.com/privacy-policy).",
                    "**Correo electrónico.** Nuestra plataforma de correo electrónico puede registrar si un correo se abrió o si se hizo clic en un enlace.",
                    "**Publicidad.** Actualmente no usamos píxeles publicitarios ni herramientas de reorientación en usalef.org.",
                ] },
                { type: "p", text: "Usted puede bloquear o eliminar las cookies en la configuración de su navegador. Algunas partes del sitio, como el pago de las donaciones y el inicio de sesión, pueden no funcionar sin las cookies esenciales. También puede excluirse de Google Analytics con el [complemento de navegador para excluirse de Google Analytics](https://tools.google.com/dlpage/gaoptout). Algunos navegadores envían una señal \"Do Not Track\". Como no existe una norma común del sector para estas señales, nuestro sitio actualmente no responde a ellas." },
                { type: "p", text: "**Información procedente de otras personas.** Podemos recibir información sobre usted de coorganizadores de eventos, recaudadores de fondos entre pares, patrocinadores de fondos asesorados por el donante (por regalos que usted recomienda), programas de donaciones de contrapartida, plataformas de pago y fuentes de acceso público. La utilizamos únicamente según lo descrito en esta política." },
            ],
        },
        {
            id: "how-we-use-information",
            heading: "2. Cómo utilizamos la información",
            blocks: [
                { type: "p", text: "Utilizamos la información que recopilamos para:" },
                { type: "ul", items: [
                    "enviarle actualizaciones educativas, boletines, investigaciones y noticias sobre los programas de ALEF, si usted las ha solicitado o tiene una relación con ALEF;",
                    "enviar avisos de eventos, invitaciones, confirmaciones y recordatorios;",
                    "procesar donaciones, donativos mensuales, entradas y promesas de donación, y enviar **recibos de donación y reconocimientos fiscales** exigidos por el Internal Revenue Code;",
                    "responder a sus preguntas, mensajes de chat y solicitudes;",
                    "gestionar eventos, voluntarios y programas;",
                    "operar, proteger y mejorar usalef.org;",
                    "mantener registros exactos y prevenir el fraude;",
                    "cumplir **deberes legales y de cumplimiento normativo**, como el registro y la presentación de informes de organizaciones benéficas, las normas fiscales, la verificación de sanciones y la respuesta a solicitudes legítimas de las autoridades; y",
                    "proteger los derechos, la seguridad y los bienes de ALEF, de nuestros simpatizantes y de otras personas.",
                ] },
            ],
        },
        {
            id: "our-donor-privacy-commitment",
            heading: "3. Nuestro compromiso de privacidad con los donantes",
            blocks: [
                { type: "p", text: "**ALEF no vende, alquila, trueca ni intercambia con nadie nuestras listas de donantes, simpatizantes o contactos.** No compartimos su nombre ni sus datos de contacto con otras organizaciones para la recaudación de fondos o el marketing propios de esas organizaciones. Si usted nos pide que mantengamos su donación en el anonimato, no publicaremos su nombre en listados de donantes ni en programas de eventos." },
                { type: "p", text: "Compartimos información únicamente:" },
                { type: "ul", items: [
                    "con **proveedores de servicios** que nos ayudan a operar los Servicios (por ejemplo, el procesamiento de pagos, el envío de correo electrónico, nuestra base de datos de contactos y el chat del sitio web, el alojamiento del sitio web, la analítica, la venta de entradas a eventos y el inicio de sesión), quienes pueden usarla solo para prestar servicios a ALEF y deben protegerla;",
                    "con su consentimiento, o siguiendo sus instrucciones (por ejemplo, un aviso de homenaje a la persona que usted nombre);",
                    "cuando la ley lo exija, como una citación, una orden judicial o una solicitud de un regulador gubernamental, o para informes fiscales y de organizaciones benéficas (por ejemplo, un Schedule B presentado ante el IRS, que se mantiene confidencial frente a la divulgación pública según lo dispone la ley federal); y",
                    "para proteger a ALEF o a otras personas, o en relación con una fusión o una transferencia de los activos de ALEF a otra organización benéfica, la cual seguiría obligada por esta política.",
                ] },
            ],
        },
        {
            id: "text-messages",
            heading: "4. Mensajes de texto",
            blocks: [
                { type: "p", text: "**ALEF actualmente no envía mensajes de texto, y publicará los términos de SMS antes de empezar a hacerlo.** Si usted nos facilita un número de teléfono móvil, lo usamos solo para llamarle o responderle acerca de su solicitud, su donación o un evento, salvo que usted acepte por separado recibir mensajes de texto." },
            ],
        },
        {
            id: "data-security",
            heading: "5. Seguridad de los datos",
            blocks: [
                { type: "p", text: "Empleamos salvaguardas administrativas, técnicas y físicas razonables para proteger la información personal, incluidas conexiones cifradas (HTTPS) en nuestros formularios, procesamiento de pagos conforme a PCI DSS, acceso limitado a las personas que lo necesitan e inicio de sesión con autenticación multifactor en nuestros sistemas. Ningún método de transmisión o almacenamiento es completamente seguro, por lo que no podemos garantizar una seguridad absoluta. Si se produce una vulneración de su información personal, se lo notificaremos a usted y a las autoridades según lo exija la ley, incluida la New York SHIELD Act (New York General Business Law Sections 899-aa and 899-bb)." },
            ],
        },
        {
            id: "data-retention",
            heading: "6. Conservación de los datos",
            blocks: [
                { type: "p", text: "Conservamos la información personal solo durante el tiempo que la necesitamos para los fines de esta política. Los registros de donaciones, recibos y contabilidad se conservan durante al menos **siete años** para cumplir las normas fiscales, de auditoría y de presentación de informes de organizaciones benéficas. Los registros de consentimiento, los registros de baja y las listas de supresión se conservan durante al menos **cuatro años**, y los registros de baja se conservan todo el tiempo necesario para respetar su elección. La demás información de contacto se conserva hasta que usted nos pida eliminarla o hasta que deje de ser necesaria." },
            ],
        },
        {
            id: "childrens-privacy",
            heading: "7. Privacidad de los niños",
            blocks: [
                { type: "p", text: "Los Servicios están destinados a adultos y **no se dirigen a niños menores de 13 años**. No recopilamos a sabiendas información personal de niños menores de 13 años, de conformidad con la Children's Online Privacy Protection Act (COPPA, 15 U.S.C. Sections 6501 to 6506). Si usted cree que un niño menor de 13 años nos ha facilitado información personal, escríbanos a contact@usalef.org y la eliminaremos. Las donaciones en línea son para personas de 18 años o más, o para menores que donan con el permiso de su padre, su madre o su tutor." },
            ],
        },
        {
            id: "your-privacy-choices",
            heading: "8. Sus opciones de privacidad",
            blocks: [
                { type: "ul", items: [
                    "**Acceso y corrección.** Usted puede preguntar qué información personal conservamos sobre usted y pedirnos que la corrijamos.",
                    "**Eliminación.** Usted puede pedirnos que eliminemos su información personal. Lo haremos, salvo que debamos conservarla por ley (por ejemplo, los registros de donaciones y fiscales) o para respetar una solicitud de baja.",
                    "**Baja del correo electrónico.** Haga clic en \"unsubscribe\" en cualquier correo electrónico de ALEF, o escriba a contact@usalef.org. Atendemos las bajas de correo electrónico con prontitud y en un plazo de 10 días hábiles.",
                    "**Correo postal y teléfono.** Pídanos que le retiremos de nuestras listas de correo postal o de llamadas en contact@usalef.org o en el +1 (212) 970-ALEF (2533).",
                    "**Derechos de privacidad estatales.** Según el lugar donde usted viva, puede tener derechos adicionales conforme a la ley estatal, como el derecho a conocer, corregir, eliminar u obtener una copia de su información personal, y a excluirse de la publicidad dirigida o de la venta de información personal. Muchas leyes estatales de privacidad, incluida la California Consumer Privacy Act, se aplican solo a empresas con fines de lucro y no cubren a organizaciones sin fines de lucro como ALEF, mientras que algunos estados aplican sus leyes a algunas organizaciones sin fines de lucro. Viva usted donde viva, atenderemos las solicitudes de acceso, corrección, eliminación y exclusión descritas anteriormente. ALEF no vende información personal y no usa publicidad dirigida.",
                    "**Fuera de los Estados Unidos.** ALEF tiene su sede en los Estados Unidos y su información se procesa en los Estados Unidos. Si usted vive en otro lugar, incluido el Líbano, Canadá, la Unión Europea o el Reino Unido, puede tener derechos conforme a su ley local. Contáctenos para ejercerlos.",
                ] },
                { type: "p", text: "Para presentar una solicitud, envíe un correo electrónico a contact@usalef.org con el asunto \"Privacy Request.\" Es posible que necesitemos verificar su identidad antes de actuar. Responderemos en un plazo de **30 días**. No le trataremos de manera distinta por ejercer sus derechos de privacidad." },
            ],
        },
        {
            id: "third-party-links-and-platforms",
            heading: "9. Enlaces y plataformas de terceros",
            blocks: [
                { type: "p", text: "Nuestro sitio puede enlazar o insertar otros sitios web y plataformas, como YouTube, X, Instagram, Facebook, Threads, TikTok, LinkedIn, vendedores de libros y organizaciones asociadas. No somos responsables de su contenido ni de sus prácticas de privacidad. Lea sus políticas de privacidad. Los videos insertados y los enlaces a redes sociales pueden establecer sus propias cookies cuando usted los usa." },
            ],
        },
        {
            id: "changes-to-this-policy",
            heading: "10. Cambios de esta política",
            blocks: [
                { type: "p", text: "Podemos actualizar esta Política de Privacidad de tiempo en tiempo. Publicaremos la nueva versión en esta página y cambiaremos la fecha de \"Última actualización\". Si hacemos un cambio sustancial en la forma en que usamos la información personal, daremos aviso en el sitio o por correo electrónico antes de que el cambio entre en vigor." },
            ],
        },
        {
            id: "contact-us",
            heading: "11. Cómo contactarnos",
            blocks: [
                { type: "p", text: "American Lebanon Education Foundation Inc." },
                { type: "p", text: "445 Park Avenue, 9th Floor, New York, NY 10022" },
                { type: "p", text: "Correo electrónico: contact@usalef.org | Teléfono: +1 (212) 970-ALEF (2533)" },
            ],
        },
    ],
};

export const PRIVACY_POLICY_FR: LegalDocument = {
    title: "Politique de confidentialité",
    description: "La présente Politique de confidentialité explique quelles informations nous collectons, comment nous les utilisons et les choix dont vous disposez.",
    lastUpdated: "Date d'entrée en vigueur : December 14, 2026 | Dernière mise à jour : December 14, 2026",
    intro: [
        "**American Lebanon Education Foundation Inc.**",
        "American Lebanon Education Foundation Inc. (\"ALEF\", \"nous\" ou \"notre\") est une corporation à but non lucratif de l'État de New York et un organisme de bienfaisance public 501(c)(3), EIN 41-3957218. Nous respectons la vie privée de toute personne qui visite usalef.org, s'inscrit à nos actualités, participe à nos événements ou soutient notre action. La présente Politique de confidentialité explique quelles informations nous collectons, comment nous les utilisons et les choix dont vous disposez. Elle s'applique à usalef.org et à ses sous-domaines, à nos formulaires en ligne et à nos pages de don, à nos actualités par courriel et à nos événements (ensemble, les \"Services\").",
    ],
    sections: [
        {
            id: "information-we-collect",
            heading: "1. Informations que nous collectons",
            blocks: [
                { type: "p", text: "**Informations que vous nous communiquez.** Nous collectons les informations que vous choisissez de fournir, par exemple lorsque vous :" },
                { type: "ul", items: [
                    "vous inscrivez aux actualités par courriel, rejoignez notre liste de diffusion, signez une pétition, soumettez un article ou remplissez un formulaire de contact ;",
                    "faites un don, mettez en place un don mensuel, parrainez un programme ou prenez un engagement de don ;",
                    "vous inscrivez à un événement d'ALEF, achetez un billet ou enregistrez votre présence à l'arrivée ;",
                    "utilisez la fonction de conversation de notre site, réservez une rencontre avec nous ou nous écrivez ; ou",
                    "faites du bénévolat ou présentez une candidature à un programme.",
                ] },
                { type: "p", text: "Ces informations peuvent comprendre votre nom, votre adresse électronique, votre adresse postale, votre numéro de téléphone, votre employeur ou votre organisation, le montant et l'historique de vos dons, vos préférences d'événements, les précisions relatives à un hommage ou à une dédicace, et tout ce que vous écrivez dans un message qui nous est adressé." },
                { type: "p", text: "**Informations de paiement.** Les dons en ligne, les dons mensuels, les billets d'événements et les parrainages sont traités par des prestataires de paiement tiers qui se conforment à la Payment Card Industry Data Security Standard (PCI DSS) :" },
                { type: "ul", items: [
                    "**Stripe**, pour les dons faits sur usalef.org. Consultez la [Politique de confidentialité de Stripe](https://stripe.com/privacy).",
                    "**Zeffy**, pour les dons, les billets d'événements et les parrainages faits par l'intermédiaire de Zeffy. Consultez la [Politique de confidentialité de Zeffy](https://support.zeffy.com/privacy-policy-6d7zh).",
                    "**Every.org**, si vous choisissez de donner des actions ou des cryptomonnaies par l'intermédiaire de Every.org. Consultez la [Politique de confidentialité de Every.org](https://www.every.org/privacy).",
                ] },
                { type: "p", text: "Le numéro complet de votre carte ou de votre compte bancaire est transmis directement au prestataire. **ALEF ne reçoit ni ne conserve les numéros complets de carte.** Nous recevons des éléments limités, tels que votre nom, le montant, la date, les quatre derniers chiffres de la carte et le type de carte, afin de pouvoir enregistrer votre don et vous envoyer votre reçu." },
                { type: "p", text: "**Informations collectées automatiquement.** Lorsque vous visitez usalef.org, nous et nos prestataires de services collectons automatiquement des informations techniques, telles que votre adresse IP, le type de navigateur et d'appareil, le système d'exploitation, la page de provenance, les pages consultées et la localisation générale (ville ou région, à partir de l'adresse IP). Nous collectons ces informations au moyen de cookies et d'outils similaires." },
                { type: "ul", items: [
                    "**Cookies essentiels.** Ils font fonctionner le site, la connexion, les formulaires et le paiement des dons. Notre site utilise Firebase (Google) pour la connexion.",
                    "**Mesure d'audience.** Nous utilisons Google Analytics (identifiant de mesure G-ZMFX7TNF9P), chargé par Google Tag Manager, et Vercel Web Analytics afin de comprendre comment les visiteurs utilisent le site et de pouvoir l'améliorer. Consultez la [Politique de confidentialité de Google](https://policies.google.com/privacy) et l'[Avis de confidentialité de Vercel](https://vercel.com/legal/privacy-notice).",
                    "**Conversation.** La fonction de conversation de notre site est fournie par HighLevel. Si vous l'utilisez, HighLevel traite les messages et les coordonnées que vous saisissez. Consultez la [Politique de confidentialité de HighLevel](https://www.gohighlevel.com/privacy-policy).",
                    "**Courriel.** Notre plateforme de courriel peut enregistrer si un courriel a été ouvert ou si un lien a été activé.",
                    "**Publicité.** Nous n'utilisons pas actuellement de pixels publicitaires ni d'outils de reciblage sur usalef.org.",
                ] },
                { type: "p", text: "Vous pouvez bloquer ou supprimer les cookies dans les paramètres de votre navigateur. Certaines parties du site, telles que le paiement des dons et la connexion, peuvent ne pas fonctionner sans les cookies essentiels. Vous pouvez aussi vous opposer à Google Analytics au moyen du [module de navigateur de désactivation de Google Analytics](https://tools.google.com/dlpage/gaoptout). Certains navigateurs envoient un signal \"Do Not Track\". Comme il n'existe pas de norme commune du secteur pour ces signaux, notre site n'y répond pas actuellement." },
                { type: "p", text: "**Informations provenant d'autres personnes.** Nous pouvons recevoir des informations vous concernant de la part de coorganisateurs d'événements, de collecteurs de fonds de pair à pair, de promoteurs de fonds conseillés par le donateur (pour les dons que vous recommandez), de programmes de dons de contrepartie, de plateformes de paiement et de sources accessibles au public. Nous ne les utilisons que comme la présente politique le décrit." },
            ],
        },
        {
            id: "how-we-use-information",
            heading: "2. Utilisation des informations",
            blocks: [
                { type: "p", text: "Nous utilisons les informations que nous collectons pour :" },
                { type: "ul", items: [
                    "vous envoyer des actualités éducatives, des bulletins, des recherches et des nouvelles sur les programmes d'ALEF, si vous les avez demandés ou si vous avez une relation avec ALEF ;",
                    "envoyer des avis d'événements, des invitations, des confirmations et des rappels ;",
                    "traiter les dons, les dons mensuels, les billets et les engagements, et envoyer les **reçus de don et accusés fiscaux** exigés par l'Internal Revenue Code ;",
                    "répondre à vos questions, à vos messages de conversation et à vos demandes ;",
                    "gérer les événements, les bénévoles et les programmes ;",
                    "exploiter, sécuriser et améliorer usalef.org ;",
                    "tenir des registres exacts et prévenir la fraude ;",
                    "satisfaire à des **obligations légales et de conformité**, telles que l'enregistrement et les déclarations des organismes de bienfaisance, les règles fiscales, le contrôle des sanctions et la réponse aux demandes licites des autorités ; et",
                    "protéger les droits, la sécurité et les biens d'ALEF, de nos sympathisants et d'autrui.",
                ] },
            ],
        },
        {
            id: "our-donor-privacy-commitment",
            heading: "3. Notre engagement de confidentialité envers les donateurs",
            blocks: [
                { type: "p", text: "**ALEF ne vend, ne loue, ne négocie ni n'échange avec quiconque ses listes de donateurs, de sympathisants ou de contacts.** Nous ne partageons pas votre nom ni vos coordonnées avec d'autres organisations pour leur propre collecte de fonds ou leur propre prospection. Si vous nous demandez de garder votre don anonyme, nous ne publierons pas votre nom dans les listes de donateurs ni dans les programmes d'événements." },
                { type: "p", text: "Nous ne partageons des informations que :" },
                { type: "ul", items: [
                    "avec des **prestataires de services** qui nous aident à exploiter les Services (par exemple, le traitement des paiements, l'envoi de courriels, notre base de contacts et la conversation du site, l'hébergement du site, la mesure d'audience, la billetterie d'événements et la connexion), lesquels ne peuvent les utiliser que pour fournir des services à ALEF et doivent les protéger ;",
                    "avec votre consentement, ou selon vos instructions (par exemple, un avis d'hommage à la personne que vous nommez) ;",
                    "lorsque la loi l'exige, telle une assignation, une ordonnance d'un tribunal ou une demande d'une autorité de régulation, ou pour les déclarations fiscales et celles des organismes de bienfaisance (par exemple, un Schedule B déposé auprès de l'IRS, qui est tenu confidentiel à l'égard de la divulgation publique comme la loi fédérale le prévoit) ; et",
                    "pour protéger ALEF ou autrui, ou dans le cadre d'une fusion ou d'un transfert des actifs d'ALEF à un autre organisme de bienfaisance, lequel resterait lié par la présente politique.",
                ] },
            ],
        },
        {
            id: "text-messages",
            heading: "4. Messages texte",
            blocks: [
                { type: "p", text: "**ALEF n'envoie pas actuellement de messages texte, et publiera les conditions SMS avant de commencer à le faire.** Si vous nous communiquez un numéro de téléphone mobile, nous ne l'utilisons que pour vous appeler ou vous répondre au sujet de votre demande, de votre don ou d'un événement, sauf si vous acceptez séparément de recevoir des messages texte." },
            ],
        },
        {
            id: "data-security",
            heading: "5. Sécurité des données",
            blocks: [
                { type: "p", text: "Nous employons des garanties administratives, techniques et physiques raisonnables pour protéger les informations personnelles, y compris des connexions chiffrées (HTTPS) sur nos formulaires, un traitement des paiements conforme à PCI DSS, un accès limité aux personnes qui en ont besoin et une connexion à facteurs multiples sur nos systèmes. Aucune méthode de transmission ou de conservation n'est entièrement sûre, de sorte que nous ne pouvons pas garantir une sécurité absolue. Si une atteinte à vos informations personnelles survient, nous vous en aviserons, ainsi que les autorités, comme la loi l'exige, y compris la New York SHIELD Act (New York General Business Law Sections 899-aa and 899-bb)." },
            ],
        },
        {
            id: "data-retention",
            heading: "6. Conservation des données",
            blocks: [
                { type: "p", text: "Nous conservons les informations personnelles seulement aussi longtemps que nous en avons besoin pour les fins de la présente politique. Les registres de dons, de reçus et de comptabilité sont conservés pendant au moins **sept ans** afin de satisfaire aux règles fiscales, d'audit et de déclaration des organismes de bienfaisance. Les registres de consentement, les registres de désinscription et les listes de suppression sont conservés pendant au moins **quatre ans**, et les registres de désinscription sont conservés aussi longtemps qu'il le faut pour honorer votre choix. Les autres coordonnées sont conservées jusqu'à ce que vous nous demandiez de les supprimer ou jusqu'à ce qu'elles ne soient plus nécessaires." },
            ],
        },
        {
            id: "childrens-privacy",
            heading: "7. Vie privée des enfants",
            blocks: [
                { type: "p", text: "Les Services sont destinés aux adultes et **ne s'adressent pas aux enfants de moins de 13 ans**. Nous ne collectons pas sciemment d'informations personnelles auprès d'enfants de moins de 13 ans, conformément à la Children's Online Privacy Protection Act (COPPA, 15 U.S.C. Sections 6501 to 6506). Si vous pensez qu'un enfant de moins de 13 ans nous a communiqué des informations personnelles, écrivez-nous à contact@usalef.org et nous les supprimerons. Les dons en ligne sont réservés aux personnes de 18 ans ou plus, ou aux mineurs qui donnent avec l'autorisation d'un parent ou d'un tuteur." },
            ],
        },
        {
            id: "your-privacy-choices",
            heading: "8. Vos choix en matière de confidentialité",
            blocks: [
                { type: "ul", items: [
                    "**Accès et correction.** Vous pouvez demander quelles informations personnelles nous détenons à votre sujet et nous demander de les corriger.",
                    "**Suppression.** Vous pouvez nous demander de supprimer vos informations personnelles. Nous le ferons, sauf si nous devons les conserver en vertu de la loi (par exemple, les registres de dons et fiscaux) ou pour honorer une demande de désinscription.",
                    "**Désinscription du courriel.** Cliquez sur \"unsubscribe\" dans tout courriel d'ALEF, ou écrivez à contact@usalef.org. Nous honorons les désinscriptions de courriel rapidement et dans un délai de 10 jours ouvrables.",
                    "**Courrier et téléphone.** Demandez-nous de vous retirer de nos listes d'envoi postal ou d'appel à contact@usalef.org ou au +1 (212) 970-ALEF (2533).",
                    "**Droits de confidentialité des États.** Selon l'endroit où vous vivez, vous pouvez avoir des droits supplémentaires en vertu de la loi d'un État, tels que le droit de connaître, de corriger, de supprimer ou d'obtenir une copie de vos informations personnelles, et de vous opposer à la publicité ciblée ou à la vente d'informations personnelles. De nombreuses lois étatiques sur la confidentialité, y compris la California Consumer Privacy Act, ne s'appliquent qu'aux entreprises à but lucratif et ne couvrent pas les organismes à but non lucratif comme ALEF, tandis que certains États appliquent leurs lois à certains organismes à but non lucratif. Où que vous viviez, nous honorerons les demandes d'accès, de correction, de suppression et d'opposition décrites ci-dessus. ALEF ne vend pas d'informations personnelles et n'utilise pas de publicité ciblée.",
                    "**Hors des États-Unis.** ALEF a son siège aux États-Unis et vos informations y sont traitées. Si vous vivez ailleurs, y compris au Liban, au Canada, dans l'Union européenne ou au Royaume-Uni, vous pouvez avoir des droits en vertu de votre loi locale. Contactez-nous pour les exercer.",
                ] },
                { type: "p", text: "Pour présenter une demande, écrivez à contact@usalef.org avec l'objet \"Privacy Request.\" Nous pouvons devoir vérifier votre identité avant d'agir. Nous répondrons dans un délai de **30 jours**. Nous ne vous traiterons pas différemment parce que vous exercez vos droits en matière de confidentialité." },
            ],
        },
        {
            id: "third-party-links-and-platforms",
            heading: "9. Liens et plateformes de tiers",
            blocks: [
                { type: "p", text: "Notre site peut renvoyer à d'autres sites et plateformes, ou les intégrer, tels que YouTube, X, Instagram, Facebook, Threads, TikTok, LinkedIn, des vendeurs de livres et des organisations partenaires. Nous ne sommes pas responsables de leur contenu ni de leurs pratiques de confidentialité. Veuillez lire leurs politiques de confidentialité. Les vidéos intégrées et les liens vers les réseaux sociaux peuvent déposer leurs propres cookies lorsque vous les utilisez." },
            ],
        },
        {
            id: "changes-to-this-policy",
            heading: "10. Modifications de la présente politique",
            blocks: [
                { type: "p", text: "Nous pouvons mettre à jour la présente Politique de confidentialité de temps à autre. Nous publierons la nouvelle version sur cette page et nous modifierons la date de \"Dernière mise à jour\". Si nous apportons un changement important à la façon dont nous utilisons les informations personnelles, nous en donnerons avis sur le site ou par courriel avant que le changement ne prenne effet." },
            ],
        },
        {
            id: "contact-us",
            heading: "11. Nous contacter",
            blocks: [
                { type: "p", text: "American Lebanon Education Foundation Inc." },
                { type: "p", text: "445 Park Avenue, 9th Floor, New York, NY 10022" },
                { type: "p", text: "Courriel : contact@usalef.org | Téléphone : +1 (212) 970-ALEF (2533)" },
            ],
        },
    ],
};

export const PRIVACY_POLICY_AR: LegalDocument = {
    title: "سياسة الخصوصية",
    description: "توضح سياسة الخصوصية هذه المعلومات التي نجمعها، وكيف نستخدمها، والخيارات المتاحة لكم.",
    lastUpdated: "تاريخ النفاذ: " + ltr("December 14, 2026") + " | آخر تحديث: " + ltr("December 14, 2026"),
    intro: [
        "**American Lebanon Education Foundation Inc.**",
        ltr("American Lebanon Education Foundation Inc.") + " («ALEF» أو «نحن» أو «لنا» أو «خاصتنا») شركة غير ربحية في ولاية نيويورك ومؤسسة خيرية عامة بموجب " + ltr("501(c)(3)") + "، ورقمها " + ltr("EIN 41-3957218") + ". نحن نحترم خصوصية كل من يزور " + ltr("usalef.org") + "، أو يشترك في تحديثاتنا، أو يحضر فعالياتنا، أو يدعم عملنا. توضح سياسة الخصوصية هذه المعلومات التي نجمعها، وكيف نستخدمها، والخيارات المتاحة لكم. وهي تنطبق على " + ltr("usalef.org") + " ونطاقاته الفرعية، وعلى نماذجنا وصفحات التبرع عبر الإنترنت، وعلى تحديثاتنا بالبريد الإلكتروني، وعلى فعالياتنا (ويشار إليها مجتمعة بـ«الخدمات»).",
    ],
    sections: [
        {
            id: "information-we-collect",
            heading: "1. المعلومات التي نجمعها",
            blocks: [
                { type: "p", text: "**المعلومات التي تقدمونها لنا.** نجمع المعلومات التي تختارون تقديمها، وذلك على سبيل المثال عندما:" },
                { type: "ul", items: [
                    "تشتركون في التحديثات بالبريد الإلكتروني، أو تنضمون إلى قائمتنا البريدية، أو توقعون عريضة، أو تقدمون مقالاً، أو تملؤون نموذج اتصال؛",
                    "تقدمون تبرعاً، أو تنشئون تبرعاً شهرياً، أو ترعون برنامجاً، أو تقطعون تعهداً بالتبرع؛",
                    "تسجلون في فعالية لـ ALEF، أو تشترون تذكرة، أو تسجلون حضوركم عند الوصول؛",
                    "تستخدمون خاصية المحادثة في موقعنا، أو تحجزون اجتماعاً معنا، أو تكتبون إلينا؛ أو",
                    "تتطوعون أو تتقدمون إلى برنامج.",
                ] },
                { type: "p", text: "وقد يشمل ذلك اسمكم، وعنوان بريدكم الإلكتروني، وعنوانكم البريدي، ورقم هاتفكم، وصاحب عملكم أو منظمتكم، ومبلغ تبرعاتكم وسجلها، وتفضيلاتكم للفعاليات، وتفاصيل الإهداء أو التكريم، وأي شيء تكتبونه في رسالة موجهة إلينا." },
                { type: "p", text: "**معلومات الدفع.** تعالج تبرعات الإنترنت، والتبرعات الشهرية، وتذاكر الفعاليات، والرعايات بواسطة معالجي دفع من الغير يمتثلون لـ " + ltr("Payment Card Industry Data Security Standard (PCI DSS)") + ":" },
                { type: "ul", items: [
                    "**Stripe**، للتبرعات التي تتم على " + ltr("usalef.org") + ". راجعوا [سياسة خصوصية Stripe](https://stripe.com/privacy).",
                    "**Zeffy**، للتبرعات وتذاكر الفعاليات والرعايات التي تتم عبر Zeffy. راجعوا [سياسة خصوصية Zeffy](https://support.zeffy.com/privacy-policy-6d7zh).",
                    "**Every.org**، إذا اخترتم التبرع بأسهم أو بعملة مشفرة عبر Every.org. راجعوا [سياسة خصوصية Every.org](https://www.every.org/privacy).",
                ] },
                { type: "p", text: "ينتقل الرقم الكامل لبطاقتكم أو لحسابكم المصرفي مباشرة إلى المعالج. **لا تتلقى ALEF أرقام البطاقات الكاملة ولا تخزنها.** ونتلقى بيانات محدودة، مثل اسمكم والمبلغ والتاريخ والأرقام الأربعة الأخيرة من البطاقة ونوع البطاقة، حتى نتمكن من قيد تبرعكم وإرسال الإيصال إليكم." },
                { type: "p", text: "**المعلومات التي تُجمع تلقائياً.** عندما تزورون " + ltr("usalef.org") + "، نجمع نحن ومزودو خدماتنا تلقائياً معلومات تقنية، مثل عنوان IP، ونوع المتصفح والجهاز، ونظام التشغيل، والصفحة المُحيلة، والصفحات التي تمت مشاهدتها، والموقع العام (المدينة أو المنطقة، استناداً إلى عنوان IP). ونجمع ذلك بواسطة ملفات تعريف الارتباط وأدوات مماثلة." },
                { type: "ul", items: [
                    "**ملفات تعريف الارتباط الضرورية** تجعل الموقع وتسجيل الدخول والنماذج وإتمام دفع التبرع تعمل. يستخدم موقعنا Firebase (Google) لتسجيل الدخول.",
                    "**التحليلات.** نستخدم Google Analytics (معرّف القياس " + ltr("G-ZMFX7TNF9P") + ")، ويُحمّل عبر Google Tag Manager، وVercel Web Analytics لفهم كيفية استخدام الزوار للموقع حتى نتمكن من تحسينه. راجعوا [سياسة خصوصية Google](https://policies.google.com/privacy) و[إشعار خصوصية Vercel](https://vercel.com/legal/privacy-notice).",
                    "**المحادثة.** توفر HighLevel خاصية المحادثة في موقعنا. إذا استخدمتموها، تعالج HighLevel الرسائل وبيانات الاتصال التي تدخلونها. راجعوا [سياسة خصوصية HighLevel](https://www.gohighlevel.com/privacy-policy).",
                    "**البريد الإلكتروني.** قد تسجل منصة البريد الإلكتروني لدينا ما إذا فُتحت رسالة أو نُقر رابط.",
                    "**الإعلان.** لا نستخدم حالياً بكسلات إعلانية ولا أدوات إعادة استهداف على " + ltr("usalef.org") + ".",
                ] },
                { type: "p", text: "يمكنكم حظر ملفات تعريف الارتباط أو حذفها من إعدادات المتصفح. قد لا تعمل بعض أجزاء الموقع، مثل إتمام دفع التبرع وتسجيل الدخول، من دون ملفات تعريف الارتباط الضرورية. ويمكنكم أيضاً إلغاء الاشتراك في Google Analytics بواسطة [إضافة المتصفح لإيقاف Google Analytics](https://tools.google.com/dlpage/gaoptout). ترسل بعض المتصفحات إشارة \"Do Not Track\". ولأنه لا يوجد معيار مشترك في القطاع لهذه الإشارات، فإن موقعنا لا يستجيب لها حالياً." },
                { type: "p", text: "**معلومات من آخرين.** قد نتلقى معلومات عنكم من منظمي الفعاليات المشاركين، وجامعي التبرعات من نظير إلى نظير، ورعاة الصناديق التي يوجهها المتبرع (بالنسبة إلى الهبات التي توصون بها)، وبرامج الهبات المقابلة، ومنصات الدفع، والمصادر المتاحة للعموم. ولا نستخدمها إلا على النحو المبين في هذه السياسة." },
            ],
        },
        {
            id: "how-we-use-information",
            heading: "2. كيف نستخدم المعلومات",
            blocks: [
                { type: "p", text: "نستخدم المعلومات التي نجمعها من أجل:" },
                { type: "ul", items: [
                    "إرسال تحديثات تعليمية ونشرات وأبحاث وأخبار عن برامج ALEF إليكم، إذا طلبتموها أو كانت لكم صلة بـ ALEF؛",
                    "إرسال إشعارات الفعاليات والدعوات والتأكيدات والتذكيرات؛",
                    "معالجة التبرعات والتبرعات الشهرية والتذاكر والتعهدات، وإرسال **إيصالات التبرع والإقرارات الضريبية** التي يقتضيها " + ltr("Internal Revenue Code") + "؛",
                    "الرد على أسئلتكم ورسائل المحادثة وطلباتكم؛",
                    "إدارة الفعاليات والمتطوعين والبرامج؛",
                    "تشغيل " + ltr("usalef.org") + " وتأمينه وتحسينه؛",
                    "حفظ سجلات دقيقة ومنع الاحتيال؛",
                    "الوفاء **بالواجبات القانونية وواجبات الامتثال**، مثل تسجيل المؤسسات الخيرية وتقديم تقاريرها، والقواعد الضريبية، وفحص العقوبات، والاستجابة للطلبات المشروعة من السلطات؛ و",
                    "حماية حقوق ALEF وسلامتها وممتلكاتها، وحقوق مؤيدينا وسلامتهم وممتلكاتهم، وحقوق الآخرين وسلامتهم وممتلكاتهم.",
                ] },
            ],
        },
        {
            id: "our-donor-privacy-commitment",
            heading: "3. التزامنا بخصوصية المتبرعين",
            blocks: [
                { type: "p", text: "**لا تبيع ALEF قوائم المتبرعين أو المؤيدين أو جهات الاتصال الخاصة بها، ولا تؤجرها ولا تقايضها ولا تبادلها مع أي جهة.** ولا نشارك اسمكم ولا بيانات الاتصال بكم مع منظمات أخرى لجمع التبرعات أو التسويق الخاص بها. وإذا طلبتم منا إبقاء تبرعكم مجهول الهوية، فلن ننشر اسمكم في قوائم المتبرعين ولا في برامج الفعاليات." },
                { type: "p", text: "لا نشارك المعلومات إلا:" },
                { type: "ul", items: [
                    "مع **مزودي الخدمات** الذين يساعدوننا على تشغيل الخدمات (على سبيل المثال، معالجة الدفع، وإيصال البريد الإلكتروني، وقاعدة بيانات الاتصال والمحادثة في الموقع، واستضافة الموقع، والتحليلات، وتذاكر الفعاليات، وتسجيل الدخول)، ولا يجوز لهم استخدامها إلا لتقديم الخدمات إلى ALEF، ويجب عليهم حمايتها؛",
                    "بموافقتكم، أو وفق توجيهكم (على سبيل المثال، إشعار تكريم إلى الشخص الذي تسمونه)؛",
                    "عندما يقتضي القانون ذلك، مثل مذكرة إحضار أو أمر محكمة أو طلب من جهة تنظيمية حكومية، أو لأغراض التقارير الضريبية وتقارير المؤسسات الخيرية (على سبيل المثال، " + ltr("Schedule B") + " يُودع لدى " + ltr("IRS") + "، ويبقى سرياً في وجه الإفصاح العلني وفق ما ينص عليه القانون الاتحادي)؛ و",
                    "لحماية ALEF أو الآخرين، أو في سياق اندماج أو نقل أصول ALEF إلى منظمة خيرية أخرى، تبقى ملتزمة بهذه السياسة.",
                ] },
            ],
        },
        {
            id: "text-messages",
            heading: "4. الرسائل النصية",
            blocks: [
                { type: "p", text: "**لا ترسل ALEF حالياً رسائل نصية، وستنشر شروط SMS قبل أن تبدأ بذلك.** إذا أعطيتمونا رقم هاتف محمول، فإننا نستخدمه فقط للاتصال بكم أو للرد عليكم بشأن طلبكم أو تبرعكم أو فعالية، ما لم توافقوا بشكل منفصل على تلقي الرسائل النصية." },
            ],
        },
        {
            id: "data-security",
            heading: "5. أمن البيانات",
            blocks: [
                { type: "p", text: "نستخدم ضمانات إدارية وتقنية ومادية معقولة لحماية المعلومات الشخصية، بما في ذلك اتصالات مشفرة (" + ltr("HTTPS") + ") في نماذجنا، ومعالجة دفع متوافقة مع " + ltr("PCI DSS") + "، ووصول مقصور على من يحتاج إليه، وتسجيل دخول بعوامل متعددة في أنظمتنا. لا توجد وسيلة إرسال أو تخزين آمنة على نحو كامل، ولذلك لا يمكننا ضمان أمن مطلق. إذا حدث خرق لمعلوماتكم الشخصية، فسنخطركم ونخطر السلطات وفق ما يقتضيه القانون، بما في ذلك " + ltr("New York SHIELD Act (New York General Business Law Sections 899-aa and 899-bb)") + "." },
            ],
        },
        {
            id: "data-retention",
            heading: "6. الاحتفاظ بالبيانات",
            blocks: [
                { type: "p", text: "نحتفظ بالمعلومات الشخصية فقط طالما نحتاج إليها للأغراض المبينة في هذه السياسة. وتُحفظ سجلات التبرع والإيصالات والمحاسبة لمدة **سبع سنوات** على الأقل للوفاء بقواعد الضرائب والتدقيق وتقارير المؤسسات الخيرية. وتُحفظ سجلات الموافقة وسجلات إلغاء الاشتراك وقوائم المنع لمدة **أربع سنوات** على الأقل، وتُحفظ سجلات إلغاء الاشتراك طالما لزم الأمر لاحترام اختياركم. وتُحفظ معلومات الاتصال الأخرى إلى أن تطلبوا منا حذفها أو إلى أن تنتفي الحاجة إليها." },
            ],
        },
        {
            id: "childrens-privacy",
            heading: "7. خصوصية الأطفال",
            blocks: [
                { type: "p", text: "الخدمات موجهة إلى البالغين و**ليست موجهة إلى الأطفال دون سن 13**. ولا نجمع عن علم معلومات شخصية من الأطفال دون سن 13، وذلك اتساقاً مع " + ltr("Children's Online Privacy Protection Act (COPPA, 15 U.S.C. Sections 6501 to 6506)") + ". إذا اعتقدتم أن طفلاً دون سن 13 قد زودنا بمعلومات شخصية، فراسلونا على " + ltr("contact@usalef.org") + " وسنحذفها. التبرعات عبر الإنترنت مخصصة لمن بلغ 18 عاماً أو أكثر، أو للقاصرين الذين يتبرعون بإذن من أحد الوالدين أو من الوصي." },
            ],
        },
        {
            id: "your-privacy-choices",
            heading: "8. خياراتكم المتعلقة بالخصوصية",
            blocks: [
                { type: "ul", items: [
                    "**الاطلاع والتصحيح.** يجوز لكم أن تسألوا عن المعلومات الشخصية التي نحتفظ بها عنكم وأن تطلبوا منا تصحيحها.",
                    "**الحذف.** يجوز لكم أن تطلبوا منا حذف معلوماتكم الشخصية. وسنفعل ذلك ما لم يكن علينا الاحتفاظ بها بموجب القانون (على سبيل المثال، سجلات التبرعات والضرائب) أو لاحترام طلب إلغاء الاشتراك.",
                    "**إلغاء الاشتراك في البريد الإلكتروني.** انقروا على \"unsubscribe\" في أي بريد إلكتروني من ALEF، أو اكتبوا إلى " + ltr("contact@usalef.org") + ". ونحترم طلبات إلغاء الاشتراك في البريد الإلكتروني على وجه السرعة وفي غضون 10 أيام عمل.",
                    "**البريد والهاتف.** اطلبوا منا إزالةكم من قوائم المراسلة أو الاتصال على " + ltr("contact@usalef.org") + " أو " + ltr("+1 (212) 970-ALEF (2533)") + ".",
                    "**حقوق الخصوصية في الولايات.** بحسب مكان إقامتكم، قد تكون لكم حقوق إضافية بموجب قانون الولاية، مثل الحق في المعرفة والتصحيح والحذف أو الحصول على نسخة من معلوماتكم الشخصية، وفي رفض الإعلان الموجه أو بيع المعلومات الشخصية. كثير من قوانين الخصوصية في الولايات، ومنها " + ltr("California Consumer Privacy Act") + "، لا تنطبق إلا على الأعمال التجارية الهادفة إلى الربح ولا تغطي المنظمات غير الربحية مثل ALEF، في حين تطبق بعض الولايات قوانينها على بعض المنظمات غير الربحية. وأينما أقمتم، سنحترم طلبات الاطلاع والتصحيح والحذف والرفض المبينة أعلاه. ولا تبيع ALEF المعلومات الشخصية ولا تستخدم الإعلان الموجه.",
                    "**خارج الولايات المتحدة.** مقر ALEF في الولايات المتحدة وتُعالج معلوماتكم في الولايات المتحدة. إذا كنتم تقيمون في مكان آخر، بما في ذلك لبنان أو كندا أو الاتحاد الأوروبي أو المملكة المتحدة، فقد تكون لكم حقوق بموجب قانونكم المحلي. اتصلوا بنا لممارستها.",
                ] },
                { type: "p", text: "لتقديم طلب، أرسلوا رسالة إلى " + ltr("contact@usalef.org") + " بموضوع \"Privacy Request.\" قد نحتاج إلى التحقق من هويتكم قبل التصرف. وسنرد في غضون **30 يوماً**. ولن نعاملَكم معاملة مختلفة بسبب استخدامكم حقوقكم في الخصوصية." },
            ],
        },
        {
            id: "third-party-links-and-platforms",
            heading: "9. روابط ومنصات الغير",
            blocks: [
                { type: "p", text: "قد يربط موقعنا بمواقع ومنصات أخرى أو يضمّنها، مثل YouTube وX وInstagram وFacebook وThreads وTikTok وLinkedIn، وبائعي الكتب، والمنظمات الشريكة. ولسنا مسؤولين عن محتواها ولا عن ممارساتها في الخصوصية. يرجى قراءة سياسات الخصوصية الخاصة بها. وقد تضع مقاطع الفيديو المضمّنة وروابط وسائل التواصل ملفات تعريف الارتباط الخاصة بها عندما تستخدمونها." },
            ],
        },
        {
            id: "changes-to-this-policy",
            heading: "10. التغييرات على هذه السياسة",
            blocks: [
                { type: "p", text: "قد نحدّث سياسة الخصوصية هذه من وقت إلى آخر. وسننشر النسخة الجديدة في هذه الصفحة ونغيّر تاريخ «آخر تحديث». وإذا أجرينا تغييراً جوهرياً في كيفية استخدامنا للمعلومات الشخصية، فسنقدم إشعاراً على الموقع أو بالبريد الإلكتروني قبل أن يصبح التغيير نافذاً." },
            ],
        },
        {
            id: "contact-us",
            heading: "11. كيفية الاتصال بنا",
            blocks: [
                { type: "p", text: "American Lebanon Education Foundation Inc." },
                { type: "p", text: ltr("445 Park Avenue, 9th Floor, New York, NY 10022") },
                { type: "p", text: "البريد الإلكتروني: " + ltr("contact@usalef.org") + " | الهاتف: " + ltr("+1 (212) 970-ALEF (2533)") },
            ],
        },
    ],
};
