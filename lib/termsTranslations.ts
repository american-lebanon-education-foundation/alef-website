// Formal Terms of Use text for Arabic, Spanish, and French.
// Section ids, block order, and block types match the English document.
// A native speaker should review this text.

import type { LegalDocument } from "./legalContent";

function ltr(text: string): string {
    return "\u2066" + text + "\u2069";
}

const ADDRESS = "445 Park Avenue, 9th Floor, New York, NY 10022";
const PHONE = "+1 (212) 970-ALEF (2533)";

export const TERMS_OF_USE_ES: LegalDocument = {
    title: "Términos de Uso",
    description: "Estos Términos de Uso (\"Términos\") rigen el uso que usted hace de usalef.org y de sus subdominios, formularios, páginas de donación y contenido en línea (el \"Sitio\"), operado por American Lebanon Education Foundation Inc. (\"ALEF\", \"nosotros\" o \"nos\"), 445 Park Avenue, 9th Floor, New York, NY 10022.",
    lastUpdated: "Fecha de entrada en vigor: December 14, 2026 | Última actualización: December 14, 2026",
    intro: [
        "**American Lebanon Education Foundation Inc.**",
    ],
    sections: [
        {
            id: "acceptance-of-terms",
            heading: "1. Aceptación de los términos",
            blocks: [
                { type: "p", text: "Estos Términos de Uso (\"Términos\") rigen el uso que usted hace de usalef.org y de sus subdominios, formularios, páginas de donación y contenido en línea (el \"Sitio\"), operado por American Lebanon Education Foundation Inc. (\"ALEF\", \"nosotros\" o \"nos\"), 445 Park Avenue, 9th Floor, New York, NY 10022. Al usar el Sitio o hacer una donación, usted acepta estos Términos y nuestra Política de Privacidad (usalef.org/privacy). Si no está de acuerdo, le rogamos que no use el Sitio. Si usa el Sitio para una organización, usted confirma que puede aceptar estos Términos en nombre de ella." },
            ],
        },
        {
            id: "who-we-are-and-tax-deductibility-notice",
            heading: "2. Quiénes somos, y aviso sobre la deducibilidad fiscal",
            blocks: [
                { type: "p", text: "ALEF es una corporación sin fines de lucro de Nueva York reconocida por el Internal Revenue Service como exenta de impuestos conforme a la **Section 501(c)(3)** del Internal Revenue Code y clasificada como organización benéfica pública conforme a la **Section 170(b)(1)(A)(vi)**. Nuestra carta de determinación del IRS tiene fecha de March 26, 2026, con exención efectiva el January 16, 2026. **Nuestro número federal de identificación del empleador (EIN) es 41-3957218.**" },
                { type: "p", text: "Las contribuciones a ALEF son **deducibles de impuestos en la medida permitida por la ley.** Salvo que le indiquemos lo contrario por escrito, no se proporcionan bienes ni servicios a cambio de una donación. Cuando usted recibe algo de valor (por ejemplo, una entrada para una gala o una cena), solo el importe que exceda el valor justo de mercado de lo que recibe puede ser deducible, y le indicaremos ese valor en su recibo. ALEF no presta asesoramiento fiscal. Consulte a su propio asesor fiscal acerca de su situación." },
            ],
        },
        {
            id: "intellectual-property",
            heading: "3. Propiedad intelectual",
            blocks: [
                { type: "p", text: "Todo el contenido del Sitio, incluidos los textos, las investigaciones, los informes, las publicaciones, los libros, los videos, los documentales, las fotografías, los gráficos, el nombre y el logotipo de ALEF, y el diseño del sitio, es de titularidad de ALEF o se usa con permiso, y está protegido por el derecho de autor, las marcas y otras leyes." },
                { type: "p", text: "**Compartir permitido.** Usted puede ver, descargar, imprimir y compartir el contenido de ALEF para fines **personales, educativos y no comerciales**, como compartir un enlace, citar un pasaje breve o mostrar un video en un aula, siempre que usted (a) atribuya el crédito a \"American Lebanon Education Foundation (usalef.org)\", (b) no modifique el contenido de una forma que lo tergiverse o que tergiverse a ALEF, y (c) no sugiera que ALEF le respalda a usted, a su organización, a un producto o a un candidato. Cualquier otro uso, incluido el uso comercial, la reedición de videos o el uso del nombre o del logotipo de ALEF, necesita nuestro permiso por escrito. Para solicitar permiso, escriba a contact@usalef.org." },
                { type: "p", text: "**Reclamaciones de derechos de autor.** Si usted cree que un contenido del Sitio infringe sus derechos de autor, envíe un aviso con la información exigida por 17 U.S.C. Section 512(c)(3) al destinatario designado por ALEF para los avisos de derechos de autor, a contact@usalef.org o a American Lebanon Education Foundation Inc., 445 Park Avenue, 9th Floor, New York, NY 10022. Lo revisaremos y retiraremos el material infractor cuando corresponda." },
            ],
        },
        {
            id: "online-donations",
            heading: "4. Donaciones en línea",
            blocks: [
                { type: "ul", items: [
                    "**Procesamiento.** Las donaciones se procesan de forma segura mediante Stripe en usalef.org, o mediante Zeffy en las páginas de donación, de entradas y de patrocinio de Zeffy. Las donaciones de acciones y de criptomonedas pueden hacerse a través de Every.org. ALEF no almacena números completos de tarjeta. Usted confirma que está autorizado a usar el medio de pago.",
                    "**Recibos.** Enviamos un recibo electrónico por cada donación. Sirve como su acuse escrito a efectos fiscales.",
                    "**Uso de las donaciones.** ALEF tiene plena discreción y pleno control sobre el uso de todas las donaciones, de conformidad con sus fines benéficos y educativos y con la dirección de su junta, incluso para programas que sirven al Líbano y al pueblo libanés. Respetamos las restricciones escritas del donante que ALEF acepta por escrito. Si un fin restringido se vuelve imposible o impracticable, ALEF destinará la donación al fin relacionado más cercano, según lo permite la ley de Nueva York.",
                    "**Derecho a rechazar.** ALEF puede rechazar o devolver cualquier donación, incluida una que entre en conflicto con nuestra misión, nuestras políticas o la ley (por ejemplo, las normas de sanciones de los Estados Unidos).",
                    "**Donativos mensuales.** Si usted elige un donativo mensual, autoriza a ALEF y a su procesador de pagos a cargar su medio de pago cada mes hasta que usted lo cancele. **Para cancelar o modificar un donativo mensual,** use la opción \"Gestiona Tu Suscripción\" en usalef.org/donate, escriba a contact@usalef.org o llame al +1 (212) 970-ALEF (2533). Una cancelación recibida antes de su próxima fecha de cargo detiene los cargos futuros.",
                    "**Reembolsos.** Si usted cree que se ha producido un error en su donación en línea, contáctenos en contact@usalef.org y trabajaremos con usted para corregirlo y, si es necesario, emitir un reembolso. Si cambia de opinión sobre una donación en línea por cualquier motivo, la reembolsaremos si lo solicita dentro de **5 días naturales** contados desde la fecha en que hizo la donación. Las solicitudes de reembolso presentadas después de 5 días naturales no se aceptarán. Los reembolsos se emiten a la tarjeta o al medio de pago usado para la donación original. Si se emite un reembolso, la donación deja de ser deducible de impuestos y emitiremos un recibo corregido. Los reembolsos de entradas a eventos siguen la política indicada en la página del evento.",
                    "**Controversias.** Contáctenos antes de impugnar un cargo ante su banco, para que podamos resolverlo con rapidez.",
                ] },
            ],
        },
        {
            id: "educational-and-informational-purpose",
            heading: "5. Finalidad educativa e informativa",
            blocks: [
                { type: "p", text: "ALEF es una organización educativa 501(c)(3) **apartidista**. ALEF no apoya ni se opone a ningún candidato a un cargo público ni a ningún partido político, y nada de lo que aparece en el Sitio debe interpretarse como si lo hiciera. El contenido del Sitio, incluidas las investigaciones, los comentarios, los documentales y las cartas abiertas, se ofrece con fines educativos e informativos. Refleja las opiniones de ALEF a la fecha de su publicación y puede no reflejar hechos posteriores. **Nada de lo que aparece en el Sitio es asesoramiento jurídico, fiscal, financiero o de inversión.** Las opiniones de los autores invitados, de los oradores y de las personas entrevistadas son propias de ellos." },
            ],
        },
        {
            id: "acceptable-use",
            heading: "6. Uso aceptable",
            blocks: [
                { type: "p", text: "Usted acepta no:" },
                { type: "ul", items: [
                    "usar el Sitio para un fin ilícito o para vulnerar los derechos de cualquier persona;",
                    "publicar o enviar contenido difamatorio, amenazante, acosador, de odio u obsceno, o que invada la privacidad de alguien;",
                    "hacerse pasar por ALEF o por cualquier otra persona, o afirmar falsamente que representa a ALEF o recaudar fondos en nombre de ALEF sin permiso por escrito;",
                    "extraer datos, copiar en masa o recolectar direcciones de correo electrónico u otros datos del Sitio;",
                    "cargar virus o código malicioso, sondear o atacar la seguridad del Sitio, o interferir en su funcionamiento; o",
                    "usar el Sitio para hacer una donación con datos de pago robados o no autorizados.",
                ] },
                { type: "p", text: "Si usted envía contenido al Sitio, como un artículo, conserva la titularidad de lo que envía, pero otorga a ALEF una licencia no exclusiva y libre de regalías para revisarlo, editarlo y publicarlo, con crédito a usted. ALEF puede retirar cualquier contenido de un usuario por cualquier motivo y no es responsable del contenido publicado por otras personas." },
            ],
        },
        {
            id: "third-party-links",
            heading: "7. Enlaces de terceros",
            blocks: [
                { type: "p", text: "El Sitio puede enlazar o insertar sitios web y servicios de terceros (por ejemplo, YouTube, X, Instagram, vendedores de libros y procesadores de pago). ALEF no los controla y no es responsable de ellos, y un enlace no constituye un respaldo. Se aplican sus propios términos y sus propias políticas de privacidad." },
            ],
        },
        {
            id: "disclaimer-of-warranties",
            heading: "8. Exclusión de garantías",
            blocks: [
                { type: "p", text: "EL SITIO Y SU CONTENIDO SE PROPORCIONAN \"TAL CUAL\" Y \"SEGÚN DISPONIBILIDAD\". EN LA MÁXIMA MEDIDA PERMITIDA POR LA LEY, ALEF RENUNCIA A TODAS LAS GARANTÍAS, EXPRESAS O IMPLÍCITAS, INCLUIDAS LAS GARANTÍAS DE COMERCIABILIDAD, DE IDONEIDAD PARA UN FIN DETERMINADO, DE EXACTITUD Y DE NO INFRACCIÓN. ALEF NO PROMETE QUE EL SITIO FUNCIONARÁ SIN INTERRUPCIÓN, SIN ERRORES O LIBRE DE COMPONENTES DAÑINOS." },
            ],
        },
        {
            id: "limitation-of-liability",
            heading: "9. Limitación de responsabilidad",
            blocks: [
                { type: "p", text: "EN LA MÁXIMA MEDIDA PERMITIDA POR LA LEY, ALEF Y SUS DIRECTORES, FUNCIONARIOS, EMPLEADOS Y VOLUNTARIOS NO SERÁN RESPONSABLES DE NINGÚN DAÑO INDIRECTO, INCIDENTAL, ESPECIAL, CONSECUENTE O PUNITIVO QUE SURJA DEL USO QUE USTED HAGA DEL SITIO. LA RESPONSABILIDAD TOTAL DE ALEF POR CUALQUIER RECLAMACIÓN RELACIONADA CON EL SITIO NO EXCEDERÁ EL IMPORTE MAYOR ENTRE LA CANTIDAD QUE USTED HAYA PAGADO A ALEF EN LOS 12 MESES ANTERIORES A LA RECLAMACIÓN (CON EXCLUSIÓN DE LAS DONACIONES BENÉFICAS) Y US $100. Algunas leyes no permiten estos límites, por lo que pueden no aplicarse a usted." },
            ],
        },
        {
            id: "indemnification",
            heading: "10. Indemnización",
            blocks: [
                { type: "p", text: "Usted acepta defender a ALEF, indemnizarla y mantenerla indemne, junto con sus directores, funcionarios, empleados y voluntarios, frente a reclamaciones, pérdidas y gastos (incluidos los honorarios razonables de abogados) que surjan del uso indebido que usted haga del Sitio, del contenido que usted envíe, o de su incumplimiento de estos Términos o de la ley." },
            ],
        },
        {
            id: "governing-law-and-venue",
            heading: "11. Ley aplicable y foro",
            blocks: [
                { type: "p", text: "Estos Términos se rigen por las leyes del State of New York, con independencia de sus normas sobre conflicto de leyes. Cualquier controversia sobre el Sitio o estos Términos se planteará únicamente ante los tribunales estatales o federales situados en New York County, New York, y usted acepta la competencia de esos tribunales." },
            ],
        },
        {
            id: "changes-severability-and-contact",
            heading: "12. Cambios, divisibilidad y contacto",
            blocks: [
                { type: "p", text: "Podemos actualizar estos Términos publicando una nueva versión con una nueva fecha de \"Última actualización\". El uso continuado del Sitio significa que usted acepta los cambios. Si alguna parte de estos Términos se considera inaplicable, el resto permanece en vigor. El hecho de que no hagamos valer un término no constituye una renuncia. Preguntas: American Lebanon Education Foundation Inc., 445 Park Avenue, 9th Floor, New York, NY 10022, contact@usalef.org, +1 (212) 970-ALEF (2533)." },
            ],
        },
        {
            id: "charitable-solicitation-disclosures",
            heading: "13. Avisos de solicitud de fondos con fines benéficos",
            blocks: [
                { type: "p", text: "**Nueva York (Executive Law Section 174-b).**" },
                { type: "quote", text: "**Programas de ALEF: programas educativos sobre la soberanía, la transparencia y la participación cívica del Líbano, incluidos el Youth Sovereignty Academy, el documental House of Corruption y las sesiones informativas educativas públicas. Una descripción completa de nuestros programas está disponible previa solicitud. Puede obtenerse una copia del último informe financiero anual de ALEF dirigiéndose a ALEF en American Lebanon Education Foundation Inc., 445 Park Avenue, 9th Floor, New York, NY 10022, o a la New York State Attorney General's Charities Bureau en www.charitiesnys.com. También puede llamar a la New York State Attorney General's Charities Bureau al (212) 416-8686 para obtener información sobre organizaciones benéficas. El primer informe financiero anual de ALEF se presentará el May 15, 2027 o antes de esa fecha. ALEF es una organización benéfica pública 501(c)(3), EIN 41-3957218. New York State Registration No. 51-40-69.**" },
                { type: "p", text: "**Otros estados.** A medida que ALEF se registre en otros estados, el aviso exigido por cada estado se añadirá a esta sección y a nuestras páginas de donación. El registro ante una agencia estatal no constituye ni implica respaldo, aprobación ni recomendación por parte de ese estado." },
            ],
        },
    ],
};

export const TERMS_OF_USE_FR: LegalDocument = {
    title: "Conditions d'utilisation",
    description: "Les présentes Conditions d'utilisation (\"Conditions\") régissent votre utilisation d'usalef.org et de ses sous-domaines, formulaires, pages de don et contenus en ligne (le \"Site\"), exploité par American Lebanon Education Foundation Inc. (\"ALEF\" ou \"nous\"), 445 Park Avenue, 9th Floor, New York, NY 10022.",
    lastUpdated: "Date d'entrée en vigueur : December 14, 2026 | Dernière mise à jour : December 14, 2026",
    intro: [
        "**American Lebanon Education Foundation Inc.**",
    ],
    sections: [
        {
            id: "acceptance-of-terms",
            heading: "1. Acceptation des conditions",
            blocks: [
                { type: "p", text: "Les présentes Conditions d'utilisation (\"Conditions\") régissent votre utilisation d'usalef.org et de ses sous-domaines, formulaires, pages de don et contenus en ligne (le \"Site\"), exploité par American Lebanon Education Foundation Inc. (\"ALEF\" ou \"nous\"), 445 Park Avenue, 9th Floor, New York, NY 10022. En utilisant le Site ou en faisant un don, vous acceptez les présentes Conditions et notre Politique de confidentialité (usalef.org/privacy). Si vous n'êtes pas d'accord, veuillez ne pas utiliser le Site. Si vous utilisez le Site pour une organisation, vous confirmez que vous pouvez accepter les présentes Conditions pour elle." },
            ],
        },
        {
            id: "who-we-are-and-tax-deductibility-notice",
            heading: "2. Qui nous sommes, et avis sur la déductibilité fiscale",
            blocks: [
                { type: "p", text: "ALEF est une corporation à but non lucratif de l'État de New York, reconnue par l'Internal Revenue Service comme exonérée d'impôt en vertu de la **Section 501(c)(3)** de l'Internal Revenue Code et classée comme organisme de bienfaisance public en vertu de la **Section 170(b)(1)(A)(vi)**. Notre lettre de détermination de l'IRS est datée du March 26, 2026, l'exonération prenant effet le January 16, 2026. **Notre numéro fédéral d'identification de l'employeur (EIN) est 41-3957218.**" },
                { type: "p", text: "Les contributions à ALEF sont **déductibles d'impôt dans la mesure permise par la loi.** Sauf si nous vous indiquons autrement par écrit, aucun bien ni aucun service n'est fourni en échange d'un don. Lorsque vous recevez quelque chose de valeur (par exemple, un billet de gala ou un dîner), seul le montant supérieur à la juste valeur marchande de ce que vous recevez peut être déductible, et nous vous indiquerons cette valeur dans votre reçu. ALEF ne donne pas de conseil fiscal. Veuillez consulter votre propre conseiller fiscal au sujet de votre situation." },
            ],
        },
        {
            id: "intellectual-property",
            heading: "3. Propriété intellectuelle",
            blocks: [
                { type: "p", text: "L'ensemble du contenu du Site, y compris les textes, les recherches, les rapports, les publications, les livres, les vidéos, les documentaires, les photographies, les graphismes, le nom et le logo d'ALEF, ainsi que la conception du site, appartient à ALEF ou est utilisé avec permission, et est protégé par le droit d'auteur, les marques et d'autres lois." },
                { type: "p", text: "**Partage permis.** Vous pouvez consulter, télécharger, imprimer et partager le contenu d'ALEF à des fins **personnelles, éducatives et non commerciales**, par exemple en partageant un lien, en citant un court passage ou en montrant une vidéo dans une salle de classe, pour autant que vous (a) créditiez \"American Lebanon Education Foundation (usalef.org)\", (b) ne modifiiez pas le contenu d'une manière qui le dénature ou qui dénature ALEF, et (c) ne laissiez pas entendre qu'ALEF vous cautionne, ou cautionne votre organisation, un produit ou un candidat. Tout autre usage, y compris un usage commercial, le remontage de vidéos ou l'utilisation du nom ou du logo d'ALEF, nécessite notre permission écrite. Pour demander une permission, écrivez à contact@usalef.org." },
                { type: "p", text: "**Plaintes pour droit d'auteur.** Si vous estimez qu'un contenu du Site porte atteinte à votre droit d'auteur, envoyez un avis contenant les informations exigées par 17 U.S.C. Section 512(c)(3) au destinataire désigné par ALEF pour les avis de droit d'auteur, à contact@usalef.org ou à American Lebanon Education Foundation Inc., 445 Park Avenue, 9th Floor, New York, NY 10022. Nous l'examinerons et nous retirerons le matériel contrefaisant lorsque cela est approprié." },
            ],
        },
        {
            id: "online-donations",
            heading: "4. Dons en ligne",
            blocks: [
                { type: "ul", items: [
                    "**Traitement.** Les dons sont traités de manière sécurisée par Stripe sur usalef.org, ou par Zeffy sur les pages de don, de billets et de parrainage de Zeffy. Les dons d'actions et de cryptomonnaies peuvent être faits par l'intermédiaire de Every.org. ALEF ne conserve pas les numéros complets de carte. Vous confirmez que vous êtes autorisé à utiliser le moyen de paiement.",
                    "**Reçus.** Nous envoyons un reçu électronique pour chaque don. Il sert d'accusé écrit aux fins fiscales.",
                    "**Emploi des dons.** ALEF a une pleine discrétion et un plein contrôle sur l'emploi de tous les dons, conformément à ses fins de bienfaisance et d'éducation et aux directives de son conseil, y compris pour les programmes qui servent le Liban et le peuple libanais. Nous respectons les restrictions écrites du donateur qu'ALEF accepte par écrit. Si une affectation restreinte devient impossible ou impraticable, ALEF emploiera le don pour l'objet connexe le plus proche, comme le permet la loi de l'État de New York.",
                    "**Droit de refuser.** ALEF peut refuser ou restituer tout don, y compris un don qui entre en conflit avec notre mission, nos politiques ou la loi (par exemple, les règles de sanctions des États-Unis).",
                    "**Dons mensuels.** Si vous choisissez un don mensuel, vous autorisez ALEF et son prestataire de paiement à débiter votre moyen de paiement chaque mois jusqu'à ce que vous annuliez. **Pour annuler ou modifier un don mensuel,** utilisez l'option \"Gérer Votre Abonnement\" sur usalef.org/donate, écrivez à contact@usalef.org ou appelez le +1 (212) 970-ALEF (2533). Une annulation reçue avant votre prochaine date de facturation arrête les débits futurs.",
                    "**Remboursements.** Si vous estimez qu'une erreur a été commise concernant votre don en ligne, contactez-nous à contact@usalef.org et nous travaillerons avec vous pour la corriger et, au besoin, émettre un remboursement. Si vous changez d'avis au sujet d'un don en ligne pour quelque motif que ce soit, nous le rembourserons si vous le demandez dans un délai de **5 jours calendaires** à compter de la date à laquelle vous avez fait le don. Les demandes de remboursement présentées après 5 jours calendaires ne seront pas acceptées. Les remboursements sont émis sur la carte ou le moyen de paiement utilisé pour le don initial. Si un remboursement est émis, le don n'est plus déductible d'impôt et nous émettrons un reçu corrigé. Les remboursements de billets d'événement suivent la politique indiquée sur la page de l'événement.",
                    "**Contestations.** Veuillez nous contacter avant de contester un débit auprès de votre banque, afin que nous puissions le résoudre rapidement.",
                ] },
            ],
        },
        {
            id: "educational-and-informational-purpose",
            heading: "5. Finalité éducative et informative",
            blocks: [
                { type: "p", text: "ALEF est une organisation éducative 501(c)(3) **non partisane**. ALEF ne soutient ni ne combat aucun candidat à une fonction publique ni aucun parti politique, et rien sur le Site ne doit être lu comme le faisant. Le contenu du Site, y compris les recherches, les commentaires, les documentaires et les lettres ouvertes, est offert à des fins éducatives et informatives. Il reflète les vues d'ALEF à la date de publication et peut ne pas refléter des événements ultérieurs. **Rien sur le Site ne constitue un conseil juridique, fiscal, financier ou en investissement.** Les vues des auteurs invités, des intervenants et des personnes interviewées leur sont propres." },
            ],
        },
        {
            id: "acceptable-use",
            heading: "6. Usage acceptable",
            blocks: [
                { type: "p", text: "Vous acceptez de ne pas :" },
                { type: "ul", items: [
                    "utiliser le Site à une fin illicite ou pour violer les droits de quiconque ;",
                    "publier ou envoyer un contenu diffamatoire, menaçant, harcelant, haineux ou obscène, ou qui porte atteinte à la vie privée de quelqu'un ;",
                    "usurper l'identité d'ALEF ou de toute autre personne, ou prétendre faussement représenter ALEF ou collecter des fonds au nom d'ALEF sans permission écrite ;",
                    "extraire, copier en masse ou recueillir des adresses électroniques ou d'autres données du Site ;",
                    "téléverser des virus ou du code malveillant, sonder ou attaquer la sécurité du Site, ou nuire à son fonctionnement ; ou",
                    "utiliser le Site pour faire un don avec des données de paiement volées ou non autorisées.",
                ] },
                { type: "p", text: "Si vous soumettez du contenu au Site, tel qu'un article, vous conservez la propriété de ce que vous soumettez, mais vous accordez à ALEF une licence non exclusive et libre de redevance pour l'examiner, le modifier et le publier, avec mention de votre nom. ALEF peut retirer tout contenu d'utilisateur pour quelque motif que ce soit et n'est pas responsable du contenu publié par d'autres." },
            ],
        },
        {
            id: "third-party-links",
            heading: "7. Liens de tiers",
            blocks: [
                { type: "p", text: "Le Site peut renvoyer à des sites et services de tiers, ou les intégrer (par exemple, YouTube, X, Instagram, des vendeurs de livres et des prestataires de paiement). ALEF ne les contrôle pas et n'en est pas responsable, et un lien n'est pas une caution. Leurs propres conditions et politiques de confidentialité s'appliquent." },
            ],
        },
        {
            id: "disclaimer-of-warranties",
            heading: "8. Exclusion de garanties",
            blocks: [
                { type: "p", text: "LE SITE ET SON CONTENU SONT FOURNIS \"EN L'ÉTAT\" ET \"SELON LEUR DISPONIBILITÉ\". DANS TOUTE LA MESURE PERMISE PAR LA LOI, ALEF ÉCARTE TOUTES LES GARANTIES, EXPRESSES OU IMPLICITES, Y COMPRIS LES GARANTIES DE QUALITÉ MARCHANDE, D'ADÉQUATION À UN USAGE PARTICULIER, D'EXACTITUDE ET D'ABSENCE DE CONTREFAÇON. ALEF NE PROMET PAS QUE LE SITE SERA ININTERROMPU, EXEMPT D'ERREURS OU EXEMPT DE COMPOSANTS NUISIBLES." },
            ],
        },
        {
            id: "limitation-of-liability",
            heading: "9. Limitation de responsabilité",
            blocks: [
                { type: "p", text: "DANS TOUTE LA MESURE PERMISE PAR LA LOI, ALEF ET SES ADMINISTRATEURS, DIRIGEANTS, EMPLOYÉS ET BÉNÉVOLES NE SERONT PAS RESPONSABLES DES DOMMAGES INDIRECTS, ACCESSOIRES, SPÉCIAUX, CONSÉCUTIFS OU PUNITIFS DÉCOULANT DE VOTRE UTILISATION DU SITE. LA RESPONSABILITÉ TOTALE D'ALEF POUR TOUTE RÉCLAMATION LIÉE AU SITE N'EXCÉDERA PAS LE MONTANT LE PLUS ÉLEVÉ ENTRE LA SOMME QUE VOUS AVEZ PAYÉE À ALEF AU COURS DES 12 MOIS PRÉCÉDANT LA RÉCLAMATION (À L'EXCLUSION DES DONS DE BIENFAISANCE) ET US $100. Certaines lois n'autorisent pas ces limites, de sorte qu'elles peuvent ne pas s'appliquer à vous." },
            ],
        },
        {
            id: "indemnification",
            heading: "10. Indemnisation",
            blocks: [
                { type: "p", text: "Vous acceptez de défendre ALEF, de l'indemniser et de la dégager de toute responsabilité, ainsi que ses administrateurs, dirigeants, employés et bénévoles, à l'égard des réclamations, pertes et dépenses (y compris les honoraires raisonnables d'avocat) découlant de votre usage abusif du Site, du contenu que vous soumettez, ou de votre violation des présentes Conditions ou de la loi." },
            ],
        },
        {
            id: "governing-law-and-venue",
            heading: "11. Droit applicable et tribunal",
            blocks: [
                { type: "p", text: "Les présentes Conditions sont régies par les lois du State of New York, sans égard à ses règles de conflit de lois. Tout litige relatif au Site ou aux présentes Conditions sera porté uniquement devant les tribunaux d'État ou fédéraux situés dans New York County, New York, et vous acceptez leur compétence." },
            ],
        },
        {
            id: "changes-severability-and-contact",
            heading: "12. Modifications, divisibilité et contact",
            blocks: [
                { type: "p", text: "Nous pouvons mettre à jour les présentes Conditions en publiant une nouvelle version avec une nouvelle date de \"Dernière mise à jour\". L'utilisation continue du Site signifie que vous acceptez les modifications. Si une partie des présentes Conditions est jugée inapplicable, le reste demeure en vigueur. Le fait que nous n'appliquions pas une stipulation ne constitue pas une renonciation. Questions : American Lebanon Education Foundation Inc., 445 Park Avenue, 9th Floor, New York, NY 10022, contact@usalef.org, +1 (212) 970-ALEF (2533)." },
            ],
        },
        {
            id: "charitable-solicitation-disclosures",
            heading: "13. Mentions relatives à la sollicitation de dons",
            blocks: [
                { type: "p", text: "**New York (Executive Law Section 174-b).**" },
                { type: "quote", text: "**Programmes d'ALEF : programmes éducatifs sur la souveraineté, la transparence et l'engagement civique du Liban, y compris le Youth Sovereignty Academy, le documentaire House of Corruption et des séances d'information éducatives publiques. Une description complète de nos programmes est disponible sur demande. Une copie du dernier rapport financier annuel d'ALEF peut être obtenue auprès d'ALEF à American Lebanon Education Foundation Inc., 445 Park Avenue, 9th Floor, New York, NY 10022, ou auprès de la New York State Attorney General's Charities Bureau à www.charitiesnys.com. Vous pouvez aussi appeler la New York State Attorney General's Charities Bureau au (212) 416-8686 pour des informations sur les organismes de bienfaisance. Le premier rapport financier annuel d'ALEF sera déposé le May 15, 2027 ou avant cette date. ALEF est un organisme de bienfaisance public 501(c)(3), EIN 41-3957218. New York State Registration No. 51-40-69.**" },
                { type: "p", text: "**Autres États.** À mesure qu'ALEF s'enregistre dans d'autres États, l'avis exigé par chaque État sera ajouté à la présente section et à nos pages de don. L'enregistrement auprès d'une agence d'un État ne constitue pas et n'implique pas une caution, une approbation ou une recommandation de la part de cet État." },
            ],
        },
    ],
};

export const TERMS_OF_USE_AR: LegalDocument = {
    title: "شروط الاستخدام",
    description: "تحكم شروط الاستخدام هذه («الشروط») استخدامكم لـ " + ltr("usalef.org") + " ونطاقاته الفرعية ونماذجه وصفحات التبرع والمحتوى عبر الإنترنت («الموقع»)، الذي تديره " + ltr("American Lebanon Education Foundation Inc.") + " («ALEF» أو «نحن» أو «لنا»)، " + ltr(ADDRESS) + ".",
    lastUpdated: "تاريخ النفاذ: " + ltr("December 14, 2026") + " | آخر تحديث: " + ltr("December 14, 2026"),
    intro: [
        "**American Lebanon Education Foundation Inc.**",
    ],
    sections: [
        {
            id: "acceptance-of-terms",
            heading: "1. قبول الشروط",
            blocks: [
                { type: "p", text: "تحكم شروط الاستخدام هذه («الشروط») استخدامكم لـ " + ltr("usalef.org") + " ونطاقاته الفرعية ونماذجه وصفحات التبرع والمحتوى عبر الإنترنت («الموقع»)، الذي تديره " + ltr("American Lebanon Education Foundation Inc.") + " («ALEF» أو «نحن» أو «لنا»)، " + ltr(ADDRESS) + ". باستخدامكم الموقع أو بتقديم تبرع، فإنكم توافقون على هذه الشروط وعلى سياسة الخصوصية الخاصة بنا (" + ltr("usalef.org/privacy") + "). إذا كنتم لا توافقون، فيرجى عدم استخدام الموقع. وإذا استخدمتم الموقع لحساب منظمة، فإنكم تؤكدون أنه يجوز لكم قبول هذه الشروط نيابة عنها." },
            ],
        },
        {
            id: "who-we-are-and-tax-deductibility-notice",
            heading: "2. من نحن، وإشعار قابلية الخصم الضريبي",
            blocks: [
                { type: "p", text: "ALEF شركة غير ربحية في ولاية نيويورك، يعترف بها " + ltr("Internal Revenue Service") + " بأنها معفاة من الضريبة بموجب **" + ltr("Section 501(c)(3)") + "** من " + ltr("Internal Revenue Code") + "، ومصنفة مؤسسة خيرية عامة بموجب **" + ltr("Section 170(b)(1)(A)(vi)") + "**. تاريخ خطاب التحديد الصادر عن " + ltr("IRS") + " هو " + ltr("March 26, 2026") + "، ويسري الإعفاء اعتباراً من " + ltr("January 16, 2026") + ". **رقم تعريف صاحب العمل الاتحادي (" + ltr("EIN") + ") الخاص بنا هو " + ltr("41-3957218") + ".**" },
                { type: "p", text: "المساهمات المقدمة إلى ALEF **قابلة للخصم الضريبي في الحدود التي يسمح بها القانون.** وما لم نخبركم بخلاف ذلك كتابة، لا تُقدم سلع ولا خدمات في مقابل التبرع. وعندما تتلقون شيئاً ذا قيمة (على سبيل المثال، تذكرة حفل أو عشاء)، فإن المبلغ الذي يزيد على القيمة السوقية العادلة لما تتلقونه وحده قد يكون قابلاً للخصم، وسنبلغكم بتلك القيمة في إيصالكم. ولا تقدم ALEF مشورة ضريبية. يرجى استشارة مستشاركم الضريبي بشأن وضعكم." },
            ],
        },
        {
            id: "intellectual-property",
            heading: "3. الملكية الفكرية",
            blocks: [
                { type: "p", text: "جميع محتويات الموقع، بما في ذلك النصوص والأبحاث والتقارير والمنشورات والكتب ومقاطع الفيديو والأفلام الوثائقية والصور والرسوم واسم ALEF وشعارها وتصميم الموقع، مملوكة لـ ALEF أو مستخدمة بإذن، ومحمية بموجب حقوق المؤلف والعلامات والقوانين الأخرى." },
                { type: "p", text: "**المشاركة المسموح بها.** يجوز لكم الاطلاع على محتوى ALEF وتنزيله وطباعته ومشاركته لأغراض **شخصية وتعليمية وغير تجارية**، مثل مشاركة رابط أو اقتباس مقطع قصير أو عرض مقطع فيديو في صف دراسي، ما دمتم (أ) تنسبون الفضل إلى \"" + ltr("American Lebanon Education Foundation (usalef.org)") + "\"، و(ب) لا تغيرون المحتوى على نحو يحرّفه أو يحرّف ALEF، و(ج) لا توحيون بأن ALEF تؤيدكم أو تؤيد منظمتكم أو منتجاً أو مرشحاً. وأي استخدام آخر، بما في ذلك الاستخدام التجاري أو إعادة تحرير مقاطع الفيديو أو استخدام اسم ALEF أو شعارها، يحتاج إلى إذننا الخطي. لطلب الإذن، راسلوا " + ltr("contact@usalef.org") + "." },
                { type: "p", text: "**شكاوى حقوق المؤلف.** إذا اعتقدتم أن محتوى على الموقع ينتهك حقوق المؤلف الخاصة بكم، فأرسلوا إشعاراً يتضمن المعلومات التي تقتضيها " + ltr("17 U.S.C. Section 512(c)(3)") + " إلى الجهة التي عينتها ALEF لتلقي إشعارات حقوق المؤلف، على " + ltr("contact@usalef.org") + " أو إلى " + ltr("American Lebanon Education Foundation Inc., " + ADDRESS) + ". وسنراجعه ونزيل المادة المنتهكة حيثما كان ذلك مناسباً." },
            ],
        },
        {
            id: "online-donations",
            heading: "4. التبرعات عبر الإنترنت",
            blocks: [
                { type: "ul", items: [
                    "**المعالجة.** تُعالج التبرعات على نحو آمن بواسطة Stripe على " + ltr("usalef.org") + "، أو بواسطة Zeffy في صفحات التبرع والتذاكر والرعاية لدى Zeffy. ويمكن تقديم هبات الأسهم والعملات المشفرة عبر Every.org. ولا تخزن ALEF أرقام البطاقات الكاملة. وتؤكدون أنكم مخولون باستخدام وسيلة الدفع.",
                    "**الإيصالات.** نرسل إيصالاً إلكترونياً عن كل تبرع. وهو بمثابة إقراركم الخطي للأغراض الضريبية.",
                    "**استخدام التبرعات.** تتمتع ALEF بكامل السلطة التقديرية والسيطرة على استخدام جميع التبرعات، بما يتفق مع أغراضها الخيرية والتعليمية وتوجيهات مجلس إدارتها، بما في ذلك البرامج التي تخدم لبنان والشعب اللبناني. ونحترم القيود الخطية التي يضعها المتبرع والتي تقبلها ALEF كتابة. وإذا أصبح الغرض المقيد مستحيلاً أو غير عملي، فستستخدم ALEF التبرع لأقرب غرض ذي صلة، وفق ما يسمح به قانون ولاية نيويورك.",
                    "**الحق في الرفض.** يجوز لـ ALEF رفض أي تبرع أو رده، بما في ذلك التبرع الذي يتعارض مع رسالتنا أو سياساتنا أو القانون (على سبيل المثال، قواعد العقوبات الأمريكية).",
                    "**التبرعات الشهرية.** إذا اخترتم تبرعاً شهرياً، فإنكم تفوضون ALEF ومعالج الدفع التابع لها بخصم المبلغ من وسيلة الدفع كل شهر إلى أن تلغوا ذلك. **لإلغاء تبرع شهري أو تغييره،** استخدموا خيار «إدارة اشتراكك» على " + ltr("usalef.org/donate") + "، أو راسلوا " + ltr("contact@usalef.org") + "، أو اتصلوا على " + ltr(PHONE) + ". والإلغاء الذي يصل قبل تاريخ الفوترة التالي يوقف الرسوم المستقبلية.",
                    "**المبالغ المستردة.** إذا اعتقدتم أن خطأ قد وقع في تبرعكم عبر الإنترنت، فاتصلوا بنا على " + ltr("contact@usalef.org") + " وسنعمل معكم على تصحيحه، وعند الحاجة على إصدار مبلغ مسترد. وإذا غيرتم رأيكم بشأن تبرع عبر الإنترنت لأي سبب، فسنرده إذا طلبتم ذلك في غضون **5 أيام تقويمية** من تاريخ تقديم التبرع. ولن تُقبل طلبات الاسترداد المقدمة بعد 5 أيام تقويمية. وتصدر المبالغ المستردة إلى البطاقة أو وسيلة الدفع المستخدمة في التبرع الأصلي. وإذا صدر مبلغ مسترد، لم يعد التبرع قابلاً للخصم الضريبي وسنصدر إيصالاً مصححاً. وتتبع المبالغ المستردة لتذاكر الفعاليات السياسة المبينة في صفحة الفعالية.",
                    "**المنازعات.** يرجى الاتصال بنا قبل منازعة قيد لدى مصرفكم، حتى نتمكن من تسويته بسرعة.",
                ] },
            ],
        },
        {
            id: "educational-and-informational-purpose",
            heading: "5. الغرض التعليمي والإعلامي",
            blocks: [
                { type: "p", text: "ALEF منظمة تعليمية **" + "غير حزبية" + "** بموجب " + ltr("501(c)(3)") + ". ولا تؤيد ALEF أي مرشح لمنصب عام ولا أي حزب سياسي ولا تعارض أياً منهما، ولا ينبغي أن يُقرأ شيء على الموقع على أنه يفعل ذلك. ويُقدم محتوى الموقع، بما في ذلك الأبحاث والتعليقات والأفلام الوثائقية والرسائل المفتوحة، لأغراض تعليمية وإعلامية. وهو يعكس آراء ALEF في تاريخ النشر وقد لا يعكس أحداثاً لاحقة. **لا شيء على الموقع مشورة قانونية أو ضريبية أو مالية أو استثمارية.** وآراء المؤلفين الضيوف والمتحدثين ومن أُجريت معهم المقابلات هي آراؤهم الخاصة." },
            ],
        },
        {
            id: "acceptable-use",
            heading: "6. الاستخدام المقبول",
            blocks: [
                { type: "p", text: "توافقون على ألا تقوموا بما يلي:" },
                { type: "ul", items: [
                    "استخدام الموقع لأي غرض غير مشروع أو لانتهاك حقوق أي شخص؛",
                    "نشر أو إرسال محتوى تشهيري أو تهديدي أو مضايق أو يحض على الكراهية أو فاحش، أو ينتهك خصوصية أحد؛",
                    "انتحال صفة ALEF أو أي شخص آخر، أو الادعاء زوراً بتمثيل ALEF أو بجمع الأموال باسم ALEF من دون إذن خطي؛",
                    "استخراج البيانات أو نسخها بالجملة أو جمع عناوين البريد الإلكتروني أو غيرها من البيانات من الموقع؛",
                    "تحميل فيروسات أو شيفرة خبيثة، أو سبر أمن الموقع أو مهاجمته، أو التدخل في تشغيله؛ أو",
                    "استخدام الموقع لتقديم تبرع ببيانات دفع مسروقة أو غير مصرح بها.",
                ] },
                { type: "p", text: "إذا قدمتم محتوى إلى الموقع، مثل مقال، فإنكم تحتفظون بملكية ما تقدمونه، ولكنكم تمنحون ALEF ترخيصاً غير حصري وخالياً من الرسوم لمراجعته وتحريره ونشره، مع نسبة الفضل إليكم. ويجوز لـ ALEF إزالة أي محتوى يقدمه المستخدم لأي سبب، وهي ليست مسؤولة عن المحتوى الذي ينشره الآخرون." },
            ],
        },
        {
            id: "third-party-links",
            heading: "7. روابط الغير",
            blocks: [
                { type: "p", text: "قد يربط الموقع بمواقع وخدمات الغير أو يضمّنها (على سبيل المثال، YouTube وX وInstagram، وبائعي الكتب، ومعالجي الدفع). ولا تسيطر ALEF عليها وليست مسؤولة عنها، والرابط ليس تزكية. وتنطبق شروطها وسياسات الخصوصية الخاصة بها." },
            ],
        },
        {
            id: "disclaimer-of-warranties",
            heading: "8. إخلاء المسؤولية عن الضمانات",
            blocks: [
                { type: "p", text: "يُقدم الموقع ومحتواه «بحالتهما الراهنة» و«حسب توافرهما». وفي أقصى حد يسمح به القانون، تخلي ALEF مسؤوليتها عن جميع الضمانات، الصريحة أو الضمنية، بما في ذلك ضمانات القابلية للتسويق، والملاءمة لغرض معين، والدقة، وعدم الانتهاك. ولا تعد ALEF بأن الموقع سيكون بلا انقطاع، أو خالياً من الأخطاء، أو خالياً من المكونات الضارة." },
            ],
        },
        {
            id: "limitation-of-liability",
            heading: "9. تحديد المسؤولية",
            blocks: [
                { type: "p", text: "في أقصى حد يسمح به القانون، لن تكون ALEF ولا أعضاء مجلس إدارتها ولا مسؤولوها ولا موظفوها ولا متطوعوها مسؤولين عن أي أضرار غير مباشرة أو عرضية أو خاصة أو تبعية أو عقابية تنشأ عن استخدامكم للموقع. ولن تتجاوز المسؤولية الإجمالية لـ ALEF عن أي مطالبة متعلقة بالموقع المبلغ الأكبر بين ما دفعتموه إلى ALEF خلال الأشهر الـ12 السابقة للمطالبة (باستثناء التبرعات الخيرية) أو " + ltr("US $100") + ". بعض القوانين لا تجيز هذه الحدود، ولذلك قد لا تنطبق عليكم." },
            ],
        },
        {
            id: "indemnification",
            heading: "10. التعويض",
            blocks: [
                { type: "p", text: "توافقون على الدفاع عن ALEF وعن أعضاء مجلس إدارتها ومسؤوليها وموظفيها ومتطوعيها، وتعويضهم، وإبراء ذمتهم، من المطالبات والخسائر والنفقات (بما في ذلك أتعاب المحامين المعقولة) الناشئة عن إساءة استخدامكم للموقع، أو عن المحتوى الذي تقدمونه، أو عن مخالفتكم لهذه الشروط أو للقانون." },
            ],
        },
        {
            id: "governing-law-and-venue",
            heading: "11. القانون الواجب التطبيق ومكان النظر",
            blocks: [
                { type: "p", text: "تخضع هذه الشروط لقوانين " + ltr("State of New York") + "، من دون اعتبار لقواعد تنازع القوانين فيها. وأي نزاع بشأن الموقع أو هذه الشروط يُرفع فقط أمام محاكم الولاية أو المحاكم الاتحادية الواقعة في " + ltr("New York County, New York") + "، وأنتم تقبلون اختصاصها." },
            ],
        },
        {
            id: "changes-severability-and-contact",
            heading: "12. التغييرات، وقابلية التجزئة، والاتصال",
            blocks: [
                { type: "p", text: "يجوز لنا تحديث هذه الشروط بنشر نسخة جديدة مع تاريخ جديد لـ«آخر تحديث». واستمرار استخدام الموقع يعني أنكم تقبلون التغييرات. وإذا تبين أن أي جزء من هذه الشروط غير قابل للإنفاذ، بقي الباقي نافذاً. وعدم إنفاذنا لشرط ليس تنازلاً. للاستفسار: " + ltr("American Lebanon Education Foundation Inc., " + ADDRESS + ", contact@usalef.org, " + PHONE) + "." },
            ],
        },
        {
            id: "charitable-solicitation-disclosures",
            heading: "13. إفصاحات طلب التبرعات الخيرية",
            blocks: [
                { type: "p", text: "**نيويورك (" + ltr("Executive Law Section 174-b") + ").**" },
                { type: "quote", text: "**برامج ALEF: برامج تعليمية عن سيادة لبنان وشفافيته والمشاركة المدنية فيه، بما في ذلك " + ltr("Youth Sovereignty Academy") + "، والفيلم الوثائقي " + ltr("House of Corruption") + "، والإحاطات التعليمية العامة. يتوافر وصف كامل لبرامجنا عند الطلب. ويمكن الحصول على نسخة من أحدث تقرير مالي سنوي لـ ALEF من ALEF على العنوان " + ltr("American Lebanon Education Foundation Inc., " + ADDRESS) + "، أو من " + ltr("New York State Attorney General's Charities Bureau") + " على " + ltr("www.charitiesnys.com") + ". ويمكنكم أيضاً الاتصال بـ " + ltr("New York State Attorney General's Charities Bureau") + " على " + ltr("(212) 416-8686") + " للحصول على معلومات عن المؤسسات الخيرية. وسيُودع أول تقرير مالي سنوي لـ ALEF في تاريخ " + ltr("May 15, 2027") + " أو قبل ذلك التاريخ. ALEF مؤسسة خيرية عامة بموجب " + ltr("501(c)(3)") + "، ورقمها " + ltr("EIN 41-3957218") + ". " + ltr("New York State Registration No. 51-40-69") + ".**" },
                { type: "p", text: "**ولايات أخرى.** كلما سجلت ALEF في ولايات أخرى، يُضاف الإشعار الذي تقتضيه كل ولاية إلى هذا القسم وإلى صفحات التبرع لدينا. والتسجيل لدى جهة تابعة لولاية لا يشكل ولا يتضمن تزكية أو موافقة أو توصية من تلك الولاية." },
            ],
        },
    ],
};
