export type LegalLang = "fr" | "en";
export type LegalDocKey =
  | "terms-of-use"
  | "terms-and-conditions-of-sale"
  | "privacy-policy"
  | "cookie-policy"
  | "legal-notice";

type LegalSection = {
  title: string;
  paragraphs: string[];
  bullets?: string[];
};

type LegalDoc = {
  title: string;
  description: string;
  updated: string;
  sections: LegalSection[];
};

export const LEGAL_CONTENT: Record<LegalLang, Record<LegalDocKey, LegalDoc>> = {
  fr: {
  "terms-of-use": {
    "title": "Conditions générales d’utilisation",
    "description": "Conditions générales d’utilisation de SocialCreator : accès, compte, usages autorisés, contenus et responsabilité.",
    "updated": "Dernière mise à jour : décembre 2026",
    "sections": [
      {
        "title": "1. Objet et acceptation",
        "paragraphs": [
          "Les présentes conditions générales d’utilisation (les « CGU ») régissent l’accès et l’utilisation de SocialCreator, accessible à l’adresse https://socialcreator.com (le « Service »). En créant un compte ou en utilisant le Service, vous acceptez sans réserve les présentes CGU.",
          "Les conditions financières applicables aux offres payantes figurent dans les conditions générales de vente, qui complètent les présentes CGU. En cas de contradiction, les conditions générales de vente prévalent pour les questions de prix, de paiement, de renouvellement, de rétractation et de remboursement."
        ]
      },
      {
        "title": "2. Description du service",
        "paragraphs": [
          "SocialCreator est une plateforme de génération et de publication de contenus pour les réseaux sociaux. Les fonctionnalités disponibles dépendent de l’offre souscrite et peuvent évoluer.",
          "Le Service constitue un outil d’aide à la décision. Il ne garantit aucun résultat professionnel, commercial ou personnel et ne remplace pas le jugement de l’utilisateur."
        ]
      },
      {
        "title": "3. Compte et accès",
        "paragraphs": [
          "L’accès au Service peut nécessiter la création d’un compte. Vous vous engagez à fournir des informations exactes et à jour et à préserver la confidentialité de vos identifiants. Vous êtes responsable de toute activité effectuée depuis votre compte et devez nous signaler sans délai toute utilisation non autorisée.",
          "Le Service est destiné aux personnes âgées de 18 ans ou plus. En créant un compte, vous déclarez remplir cette condition."
        ]
      },
      {
        "title": "4. Utilisations autorisées et interdites",
        "paragraphs": [
          "Vous vous engagez à utiliser le Service conformément à sa destination, aux lois applicables et aux présentes CGU. Il est notamment interdit :"
        ],
        "bullets": [
          "d’utiliser le Service à des fins illicites, frauduleuses ou trompeuses ;",
          "de collecter ou d’extraire des données de plateformes tierces lorsque leurs conditions l’interdisent ;",
          "de contourner les limites d’utilisation, les mesures de sécurité ou les dispositifs d’authentification ;",
          "de procéder à de l’ingénierie inverse ou à toute tentative d’extraction du code source, sauf exceptions légales ;",
          "de perturber le fonctionnement du Service ou d’y introduire un code malveillant ;",
          "de transmettre des contenus illégaux, diffamatoires, discriminatoires ou portant atteinte aux droits de tiers."
        ]
      },
      {
        "title": "5. Contenus et propriété intellectuelle",
        "paragraphs": [
          "Vous conservez la propriété des informations et contenus que vous importez ou saisissez. Vous nous accordez une licence non exclusive, limitée à la stricte exécution du Service, pour héberger, reproduire et traiter ces contenus.",
          "Le Service, sa structure, son interface, ses textes, ses logos et ses logiciels sont protégés par le droit de la propriété intellectuelle. Toute reproduction ou exploitation non autorisée est interdite."
        ]
      },
      {
        "title": "6. Intelligence artificielle et relecture",
        "paragraphs": [
          "Certaines fonctionnalités s’appuient sur l’intelligence artificielle. Les résultats générés peuvent contenir des inexactitudes ou des omissions. Il vous appartient de les relire, de les vérifier et de les corriger avant tout usage ou transmission à un tiers."
        ]
      },
      {
        "title": "7. Disponibilité et maintenance",
        "paragraphs": [
          "Nous mettons en œuvre des moyens raisonnables pour assurer la disponibilité du Service. Celui-ci peut être interrompu temporairement pour maintenance, mise à jour ou en cas d’incident technique, sans ouvrir droit à indemnisation, sous réserve des droits impératifs des consommateurs."
        ]
      },
      {
        "title": "8. Responsabilité",
        "paragraphs": [
          "Le Service est fourni « en l’état ». Dans les limites permises par la loi, nous ne sommes pas responsables des dommages indirects, de la perte de chance, de la perte de données ou de la perte de revenus. Aucune stipulation des présentes CGU ne limite les droits impératifs dont vous bénéficiez en qualité de consommateur, notamment au titre des garanties légales."
        ]
      },
      {
        "title": "9. Suspension et résiliation",
        "paragraphs": [
          "Vous pouvez supprimer votre compte à tout moment. En cas de manquement grave ou répété aux présentes CGU, nous pouvons suspendre ou résilier votre accès, après vous avoir informé lorsque les circonstances le permettent. La résiliation d’une offre payante est régie par les conditions générales de vente."
        ]
      },
      {
        "title": "10. Modification, droit applicable et contact",
        "paragraphs": [
          "Nous pouvons modifier les présentes CGU pour tenir compte de l’évolution du Service ou de la réglementation. Les modifications substantielles sont notifiées au moins trente (30) jours avant leur entrée en vigueur. Les présentes CGU sont soumises au droit français. Pour toute question : support@socialcreator.com."
        ]
      }
    ]
  },
  "terms-and-conditions-of-sale": {
    "title": "Conditions générales de vente",
    "description": "Conditions générales de vente de SocialCreator : tarifs, paiement, renouvellement, rétractation, remboursement et médiation.",
    "updated": "Dernière mise à jour : décembre 2026",
    "sections": [
      {
        "title": "1. Objet et champ d’application",
        "paragraphs": [
          "Les présentes conditions générales de vente (les « CGV ») régissent la souscription et l’utilisation des offres payantes de SocialCreator, édité par ABBOU RACHID, entrepreneur individuel (auto-entrepreneur), 47 rue Vivienne, 75002 Paris, France. Elles s’appliquent aux consommateurs comme aux professionnels.",
          "Les présentes CGV complètent les conditions générales d’utilisation. En cas de contradiction, les CGV prévalent pour les questions de prix, de paiement, de renouvellement, de rétractation et de remboursement."
        ]
      },
      {
        "title": "2. Offres et prix",
        "paragraphs": [
          "Les offres payantes et leurs caractéristiques sont présentées sur la page Tarifs et au moment de la commande. Les prix applicables sont ceux affichés au moment de la commande, en euros, toutes taxes comprises. Ils peuvent évoluer ; toute modification n’affecte pas un abonnement en cours avant sa prochaine échéance."
        ]
      },
      {
        "title": "3. Commande et conclusion du contrat",
        "paragraphs": [
          "La commande s’effectue depuis l’espace client. Elle est réputée acceptée après validation du paiement et confirmation par email. Le contrat est conclu à la date de cette confirmation. Le client garantit être majeur et disposer de la capacité juridique de contracter."
        ]
      },
      {
        "title": "4. Paiement",
        "paragraphs": [
          "Le paiement est traité par Stripe, prestataire conforme aux normes PCI-DSS. Les données de carte bancaire ne sont ni collectées ni stockées par l’éditeur. En cas d’échec de paiement, l’accès aux fonctionnalités payantes peut être suspendu jusqu’à régularisation."
        ]
      },
      {
        "title": "5. Durée, renouvellement et résiliation",
        "paragraphs": [
          "Sauf mention contraire affichée à la commande, les abonnements sont mensuels et se renouvellent automatiquement à chaque échéance. Le client peut désactiver le renouvellement à tout moment depuis son compte. La résiliation prend effet à la fin de la période en cours ; les sommes déjà réglées restent dues pour cette période.",
          "En cas de manquement grave ou répété du client, l’éditeur peut résilier l’abonnement après mise en demeure restée sans effet pendant quinze (15) jours, sans préjudice de tout dommage et intérêt."
        ]
      },
      {
        "title": "6. Droit de rétractation",
        "paragraphs": [
          "Conformément aux articles L221-18 et suivants du Code de la consommation, le client consommateur dispose d’un délai de quatorze (14) jours à compter de la conclusion du contrat pour exercer son droit de rétractation, sans avoir à motiver sa décision.",
          "Conformément à l’article L221-28, 13° du Code de la consommation, le client reconnaît que la fourniture du Service peut commencer immédiatement après la commande, avec son accord exprès, et qu’il renonce alors à son droit de rétractation. À défaut d’un tel accord, le droit de rétractation demeure applicable.",
          "Pour exercer ce droit, le client peut notifier sa décision par email à support@socialcreator.com. Le remboursement intervient au plus tard quatorze (14) jours après réception de la demande, sur le même moyen de paiement."
        ]
      },
      {
        "title": "7. Remboursements",
        "paragraphs": [
          "Hors exercice du droit de rétractation, les sommes versées ne sont pas remboursables, sauf disposition légale contraire ou geste commercial. Un remboursement peut être accordé en cas d’indisponibilité prolongée du Service imputable à l’éditeur ou de facturation erronée."
        ]
      },
      {
        "title": "8. Garanties légales",
        "paragraphs": [
          "Le client consommateur bénéficie de la garantie légale de conformité prévue aux articles L217-3 et suivants du Code de la consommation, ainsi que de la garantie contre les vices cachés prévue aux articles 1641 et suivants du Code civil. Ces garanties ne peuvent être limitées par les présentes CGV."
        ]
      },
      {
        "title": "9. Médiation de la consommation",
        "paragraphs": [
          "Conformément aux articles L612-1 et suivants du Code de la consommation, le client consommateur peut recourir gratuitement à un médiateur de la consommation en cas de litige n’ayant pas pu être résolu directement avec l’éditeur, après une réclamation écrite adressée à support@socialcreator.com.",
          "Médiateur compétent : [à compléter — nom, adresse postale et site web du médiateur de la consommation].",
          "Le client peut également recourir à la plateforme européenne de règlement en ligne des litiges mise à disposition par la Commission européenne."
        ]
      },
      {
        "title": "10. Responsabilité",
        "paragraphs": [
          "La responsabilité de l’éditeur est limitée, sauf faute lourde ou dolosive, aux dommages directs et prévisibles causés par l’exécution du contrat, et plafonnée au montant total payé par le client au cours des douze (12) mois précédant le fait générateur. Cette limitation ne s’applique pas aux dommages corporels ni aux droits impératifs du consommateur."
        ]
      },
      {
        "title": "11. Droit applicable et réclamations",
        "paragraphs": [
          "Les présentes CGV sont soumises au droit français. Le client consommateur peut saisir la juridiction de son lieu de domicile. Toute réclamation doit être adressée à support@socialcreator.com. À défaut de résolution amiable ou de médiation, les juridictions compétentes seront saisies."
        ]
      },
      {
        "title": "Annexe — Formulaire type de rétractation",
        "paragraphs": [
          "À l’attention de ABBOU RACHID, 47 rue Vivienne, 75002 Paris, France, support@socialcreator.com : « Je vous notifie par la présente ma rétractation du contrat portant sur la prestation suivante : abonnement SocialCreator. Commandé le : ………. Nom du consommateur : ………. Adresse : ………. Date : ………. Signature : ………. »"
        ]
      }
    ]
  },
  "privacy-policy": {
    "title": "Politique de confidentialité",
    "description": "Politique de confidentialité de SocialCreator : données collectées, finalités, bases légales, durées, destinataires et droits RGPD.",
    "updated": "Dernière mise à jour : décembre 2026",
    "sections": [
      {
        "title": "1. Responsable du traitement",
        "paragraphs": [
          "Le responsable du traitement est ABBOU RACHID, entrepreneur individuel (auto-entrepreneur), 47 rue Vivienne, 75002 Paris, France, SIREN 940192545. Pour toute question relative à vos données : support@socialcreator.com."
        ]
      },
      {
        "title": "2. Données collectées",
        "paragraphs": [
          "Nous collectons les catégories suivantes :"
        ],
        "bullets": [
          "données de compte : nom, adresse email, identifiant et préférences ;",
          "données d’usage : fonctionnalités utilisées, contenus créés, journaux techniques ;",
          "données de facturation : offre souscrite, historique de paiement, identifiants de transaction (les données de carte sont traitées par le prestataire de paiement) ;",
          "données de mesure d’audience, uniquement si vous y consentez."
        ]
      },
      {
        "title": "3. Finalités et bases légales",
        "paragraphs": [
          "Chaque traitement repose sur une base légale déterminée :"
        ],
        "bullets": [
          "fourniture du Service et gestion du compte : exécution du contrat (art. 6.1.b RGPD) ;",
          "facturation et comptabilité : exécution du contrat et obligation légale (art. 6.1.b et 6.1.c RGPD) ;",
          "sécurité, prévention de la fraude et journaux techniques : intérêt légitime (art. 6.1.f RGPD) ;",
          "mesure d’audience : consentement (art. 6.1.a RGPD) ;",
          "communications transactionnelles : exécution du contrat ; communications marketing éventuelles : consentement ou intérêt légitime, avec désinscription à tout moment."
        ]
      },
      {
        "title": "4. Durées de conservation",
        "paragraphs": [
          "Les données sont conservées :"
        ],
        "bullets": [
          "pendant la durée du compte, puis supprimées dans un délai de trente (30) jours après sa clôture ;",
          "pour les données de facturation, dix (10) ans à compter de la clôture de l’exercice, conformément aux obligations comptables et fiscales ;",
          "pour les journaux techniques, trois cent soixante-cinq (365) jours ;",
          "pour les cookies de mesure d’audience, treize (13) mois au maximum."
        ]
      },
      {
        "title": "5. Destinataires et sous-traitants",
        "paragraphs": [
          "Vos données peuvent être transmises aux sous-traitants suivants : Vercel (hébergement et diffusion du site), Stripe (paiements et gestion des abonnements), Anthropic (traitements d’intelligence artificielle), UploadThing (hébergement de fichiers), Mux (hébergement et diffusion vidéo), Upstash (cache et files d’attente), Trigger.dev (tâches en arrière-plan). Ils agissent sur instruction documentée et sont liés par des accords de traitement conformes au RGPD. Nous ne vendons pas vos données personnelles."
        ]
      },
      {
        "title": "6. Transferts hors de l’Espace économique européen",
        "paragraphs": [
          "Certains sous-traitants peuvent être situés hors de l’Espace économique européen, notamment aux États-Unis. Ces transferts sont encadrés par des clauses contractuelles types adoptées par la Commission européenne ou par tout autre mécanisme de garantie approprié."
        ]
      },
      {
        "title": "7. Sécurité",
        "paragraphs": [
          "Nous mettons en œuvre des mesures techniques et organisationnelles adaptées au risque : chiffrement des communications, contrôle des accès, cloisonnement des environnements, journalisation et sauvegardes. Aucun système n’étant infaillible, nous vous invitons à utiliser un mot de passe robuste et unique."
        ]
      },
      {
        "title": "8. Vos droits",
        "paragraphs": [
          "Vous disposez des droits d’accès, de rectification, d’effacement, de limitation, d’opposition, de portabilité et de retrait du consentement. Pour les exercer, écrivez à support@socialcreator.com. Nous répondons dans un délai d’un mois, susceptible d’être prolongé de deux mois pour les demandes complexes.",
          "Vous pouvez introduire une réclamation auprès de la CNIL, 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07, ou sur cnil.fr."
        ]
      },
      {
        "title": "9. Cookies",
        "paragraphs": [
          "Le Service utilise des cookies strictement nécessaires et, avec votre consentement, des cookies de mesure d’audience. Le détail figure dans la politique de cookies."
        ]
      },
      {
        "title": "10. Intelligence artificielle",
        "paragraphs": [
          "Le Service utilise l’intelligence artificielle pour fournir certaines fonctionnalités. Ces traitements constituent une aide et ne produisent pas d’effets juridiques à votre égard. Vous pouvez demander une intervention humaine en écrivant à support@socialcreator.com."
        ]
      },
      {
        "title": "11. Violation de données et contact",
        "paragraphs": [
          "En cas de violation susceptible d’engendrer un risque élevé pour vos droits, nous informons la CNIL dans les soixante-douze (72) heures et les personnes concernées dans les meilleurs délais, conformément aux articles 33 et 34 du RGPD. Contact : support@socialcreator.com."
        ]
      }
    ]
  },
  "cookie-policy": {
    "title": "Politique de cookies",
    "description": "Politique de cookies de SocialCreator : cookies nécessaires, mesure d’audience, consentement et retrait.",
    "updated": "Dernière mise à jour : décembre 2026",
    "sections": [
      {
        "title": "1. Qu’est-ce qu’un cookie ?",
        "paragraphs": [
          "Un cookie est un petit fichier déposé sur votre terminal lors de la consultation d’un site. Il permet de conserver une session, de mémoriser des préférences ou de mesurer l’audience."
        ]
      },
      {
        "title": "2. Cookies strictement nécessaires",
        "paragraphs": [
          "Ces cookies sont indispensables au fonctionnement du Service : authentification, session, sécurité, protection contre les requêtes frauduleuses et préférences d’affichage. Ils ne peuvent pas être désactivés sans rendre le Service inutilisable et ne nécessitent pas votre consentement."
        ]
      },
      {
        "title": "3. Mesure d’audience",
        "paragraphs": [
          "Nous n’utilisons pas de traceur de mesure d’audience non essentiel. Seuls les cookies strictement nécessaires sont déposés."
        ]
      },
      {
        "title": "4. Cookies marketing",
        "paragraphs": [
          "Nous n’utilisons pas de cookies publicitaires ni de traceurs de réseaux sociaux. Aucune donnée n’est transmise à des régies publicitaires."
        ]
      },
      {
        "title": "5. Consentement et retrait",
        "paragraphs": [
          "Lors de votre première visite, un bandeau vous permet d’accepter ou de refuser les traceurs non essentiels. Vous pouvez modifier votre choix à tout moment depuis le lien « Cookies » du pied de page ou les paramètres de votre navigateur. Le refus n’affecte pas l’accès au Service."
        ]
      },
      {
        "title": "6. Durées et contact",
        "paragraphs": [
          "Les cookies de session sont supprimés à la fermeture du navigateur. Les cookies persistants sont conservés treize (13) mois au maximum. Votre choix est conservé six (6) mois. Pour toute question : support@socialcreator.com."
        ]
      }
    ]
  },
  "legal-notice": {
    "title": "Mentions légales",
    "description": "Mentions légales de SocialCreator : éditeur, directeur de la publication, hébergeur et propriété intellectuelle.",
    "updated": "Dernière mise à jour : décembre 2026",
    "sections": [
      {
        "title": "1. Éditeur du site",
        "paragraphs": [
          "Le site SocialCreator, accessible à l’adresse https://socialcreator.com, est édité par ABBOU RACHID, entrepreneur individuel (auto-entrepreneur).",
          "47 rue Vivienne, 75002 Paris, France",
          "SIREN : 940192545",
          "SIRET : 94019254500025",
          "Email : support@socialcreator.com"
        ]
      },
      {
        "title": "2. Directeur de la publication",
        "paragraphs": [
          "ABBOU RACHID — support@socialcreator.com."
        ]
      },
      {
        "title": "3. Hébergement",
        "paragraphs": [
          "Le site est hébergé par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis. Site : vercel.com."
        ]
      },
      {
        "title": "4. Propriété intellectuelle",
        "paragraphs": [
          "L’ensemble des éléments du site (structure, interface, textes, logos, logiciels) est protégé par le droit de la propriété intellectuelle. Toute reproduction ou exploitation non autorisée est interdite."
        ]
      },
      {
        "title": "5. Données personnelles et cookies",
        "paragraphs": [
          "Le traitement des données est décrit dans la politique de confidentialité. L’usage des cookies est décrit dans la politique de cookies."
        ]
      },
      {
        "title": "6. Contact",
        "paragraphs": [
          "Pour toute question : support@socialcreator.com."
        ]
      }
    ]
  }
},
  en: {
  "terms-of-use": {
    "title": "Terms of Use",
    "description": "SocialCreator terms of use: access, account, acceptable use, content and liability.",
    "updated": "Last updated: December 2026",
    "sections": [
      {
        "title": "1. Purpose and acceptance",
        "paragraphs": [
          "These terms of use (the “Terms”) govern access to and use of SocialCreator, available at https://socialcreator.com (the “Service”). By creating an account or using the Service, you unreservedly accept these Terms.",
          "The financial terms applicable to paid plans are set out in the terms and conditions of sale, which supplement these Terms. In case of conflict, the terms and conditions of sale prevail on pricing, payment, renewal, withdrawal and refund matters."
        ]
      },
      {
        "title": "2. Service description",
        "paragraphs": [
          "SocialCreator is a platform for generating and publishing social media content. Available features depend on the subscribed plan and may change.",
          "The Service is a decision-support tool. It does not guarantee any professional, commercial or personal outcome and does not replace the user’s own judgement."
        ]
      },
      {
        "title": "3. Account and access",
        "paragraphs": [
          "Access to the Service may require creating an account. You agree to provide accurate and up-to-date information and to keep your credentials confidential. You are responsible for all activity carried out from your account and must notify us promptly of any unauthorised use.",
          "The Service is intended for persons aged 18 or over. By creating an account, you represent that you meet this condition."
        ]
      },
      {
        "title": "4. Permitted and prohibited use",
        "paragraphs": [
          "You agree to use the Service in accordance with its purpose, applicable law and these Terms. In particular, you must not:"
        ],
        "bullets": [
          "use the Service for unlawful, fraudulent or misleading purposes;",
          "collect or extract data from third-party platforms where their terms prohibit it;",
          "circumvent usage limits, security measures or authentication mechanisms;",
          "reverse engineer or attempt to extract the source code, except where legally permitted;",
          "disrupt the Service or introduce malicious code;",
          "submit illegal, defamatory or discriminatory content, or content infringing third-party rights."
        ]
      },
      {
        "title": "5. Content and intellectual property",
        "paragraphs": [
          "You retain ownership of the information and content you upload or enter. You grant us a non-exclusive licence, limited to performing the Service, to host, reproduce and process that content.",
          "The Service, its structure, interface, text, logos and software are protected by intellectual property law. Any unauthorised reproduction or exploitation is prohibited."
        ]
      },
      {
        "title": "6. Artificial intelligence and review",
        "paragraphs": [
          "Some features rely on artificial intelligence. Generated output may contain inaccuracies or omissions. You are responsible for reviewing, verifying and correcting it before any use or transmission to a third party."
        ]
      },
      {
        "title": "7. Availability and maintenance",
        "paragraphs": [
          "We use reasonable efforts to keep the Service available. It may be temporarily interrupted for maintenance, updates or technical incidents, without entitlement to compensation, subject to mandatory consumer rights."
        ]
      },
      {
        "title": "8. Liability",
        "paragraphs": [
          "The Service is provided “as is”. To the extent permitted by law, we are not liable for indirect damages, loss of opportunity, loss of data or loss of revenue. Nothing in these Terms limits the mandatory rights you enjoy as a consumer, including statutory guarantees."
        ]
      },
      {
        "title": "9. Suspension and termination",
        "paragraphs": [
          "You may delete your account at any time. In the event of a serious or repeated breach of these Terms, we may suspend or terminate your access, after informing you where circumstances permit. Termination of a paid plan is governed by the terms and conditions of sale."
        ]
      },
      {
        "title": "10. Changes, governing law and contact",
        "paragraphs": [
          "We may amend these Terms to reflect changes to the Service or applicable law. Material changes are notified at least thirty (30) days before they take effect. These Terms are governed by French law. Contact: support@socialcreator.com."
        ]
      }
    ]
  },
  "terms-and-conditions-of-sale": {
    "title": "Terms and Conditions of Sale",
    "description": "SocialCreator terms and conditions of sale: pricing, payment, renewal, withdrawal, refunds and mediation.",
    "updated": "Last updated: December 2026",
    "sections": [
      {
        "title": "1. Scope",
        "paragraphs": [
          "These terms and conditions of sale (the “Sale Terms”) govern the subscription to and use of SocialCreator paid plans, published by ABBOU RACHID, sole trader, 47 rue Vivienne, 75002 Paris, France. They apply to consumers and professionals alike.",
          "These Sale Terms supplement the Terms of Use. In case of conflict, the Sale Terms prevail on pricing, payment, renewal, withdrawal and refund matters."
        ]
      },
      {
        "title": "2. Plans and prices",
        "paragraphs": [
          "Paid plans and their features are presented on the pricing page and at checkout. The applicable prices are those displayed at the time of the order, in euros, all taxes included. Prices may change; any change does not affect an ongoing subscription before its next renewal date."
        ]
      },
      {
        "title": "3. Order and formation of the contract",
        "paragraphs": [
          "Orders are placed from the customer account. An order is accepted once payment is validated and confirmed by email. The contract is formed on the date of that confirmation. The customer represents being of legal age and having the capacity to contract."
        ]
      },
      {
        "title": "4. Payment",
        "paragraphs": [
          "Payment is processed by Stripe, a PCI-DSS compliant provider. Card data is neither collected nor stored by the publisher. If payment fails, access to paid features may be suspended until the situation is regularised."
        ]
      },
      {
        "title": "5. Term, renewal and cancellation",
        "paragraphs": [
          "Unless otherwise stated at checkout, subscriptions are monthly and renew automatically at each due date. The customer may disable renewal at any time from their account. Cancellation takes effect at the end of the current period; amounts already paid remain due for that period.",
          "In the event of a serious or repeated breach by the customer, the publisher may terminate the subscription after a formal notice remaining ineffective for fifteen (15) days, without prejudice to any damages."
        ]
      },
      {
        "title": "6. Right of withdrawal",
        "paragraphs": [
          "In accordance with articles L221-18 et seq. of the French Consumer Code, a consumer customer has fourteen (14) days from the conclusion of the contract to exercise their right of withdrawal, without having to give reasons.",
          "In accordance with article L221-28, 13° of the French Consumer Code, the customer acknowledges that performance of the Service may begin immediately after the order, with their express consent, and that they thereby waive their right of withdrawal. Absent such consent, the right of withdrawal remains available.",
          "To exercise this right, the customer may notify their decision by email to support@socialcreator.com. The refund is made no later than fourteen (14) days after receipt of the request, using the same payment method."
        ]
      },
      {
        "title": "7. Refunds",
        "paragraphs": [
          "Outside the exercise of the right of withdrawal, amounts paid are non-refundable, unless required by law or granted as a goodwill gesture. A refund may be granted in the event of prolonged unavailability attributable to the publisher or of incorrect billing."
        ]
      },
      {
        "title": "8. Statutory guarantees",
        "paragraphs": [
          "Consumer customers benefit from the statutory guarantee of conformity under articles L217-3 et seq. of the French Consumer Code, and from the guarantee against hidden defects under articles 1641 et seq. of the French Civil Code. These guarantees cannot be limited by these Sale Terms."
        ]
      },
      {
        "title": "9. Consumer mediation",
        "paragraphs": [
          "In accordance with articles L612-1 et seq. of the French Consumer Code, a consumer customer may use a consumer mediator free of charge in the event of a dispute that could not be resolved directly with the publisher, after a written complaint sent to support@socialcreator.com.",
          "Competent mediator: [to be completed — name, postal address and website of the consumer mediator].",
          "The customer may also use the European online dispute resolution platform made available by the European Commission."
        ]
      },
      {
        "title": "10. Liability",
        "paragraphs": [
          "The publisher’s liability is limited, except in cases of gross negligence or wilful misconduct, to direct and foreseeable damages caused by performance of the contract, and capped at the total amount paid by the customer during the twelve (12) months preceding the triggering event. This limitation does not apply to personal injury or mandatory consumer rights."
        ]
      },
      {
        "title": "11. Governing law and complaints",
        "paragraphs": [
          "These Sale Terms are governed by French law. A consumer customer may bring proceedings before the courts of their place of residence. Any complaint must be sent to support@socialcreator.com. If no amicable resolution or mediation is reached, the competent courts will have jurisdiction."
        ]
      },
      {
        "title": "Appendix — Model withdrawal form",
        "paragraphs": [
          "To ABBOU RACHID, 47 rue Vivienne, 75002 Paris, France, support@socialcreator.com: “I hereby notify you of my withdrawal from the contract for the following service: SocialCreator subscription. Ordered on: ………. Consumer name: ………. Address: ………. Date: ………. Signature: ……….”"
        ]
      }
    ]
  },
  "privacy-policy": {
    "title": "Privacy Policy",
    "description": "SocialCreator privacy policy: data collected, purposes, legal bases, retention, recipients and GDPR rights.",
    "updated": "Last updated: December 2026",
    "sections": [
      {
        "title": "1. Data controller",
        "paragraphs": [
          "The data controller is ABBOU RACHID, sole trader, 47 rue Vivienne, 75002 Paris, France, SIREN 940192545. For any data protection question: support@socialcreator.com."
        ]
      },
      {
        "title": "2. Data collected",
        "paragraphs": [
          "We collect the following categories:"
        ],
        "bullets": [
          "account data: name, email address, identifier and preferences;",
          "usage data: features used, content created, technical logs;",
          "billing data: subscribed plan, payment history, transaction identifiers (card data is processed by the payment provider);",
          "audience measurement data, only with your consent."
        ]
      },
      {
        "title": "3. Purposes and legal bases",
        "paragraphs": [
          "Each processing operation relies on a specific legal basis:"
        ],
        "bullets": [
          "provision of the Service and account management: performance of the contract (Art. 6(1)(b) GDPR);",
          "billing and accounting: performance of the contract and legal obligation (Art. 6(1)(b) and 6(1)(c) GDPR);",
          "security, fraud prevention and technical logs: legitimate interest (Art. 6(1)(f) GDPR);",
          "audience measurement: consent (Art. 6(1)(a) GDPR);",
          "transactional communications: performance of the contract; any marketing communications: consent or legitimate interest, with the right to unsubscribe at any time."
        ]
      },
      {
        "title": "4. Retention periods",
        "paragraphs": [
          "Data is retained:"
        ],
        "bullets": [
          "for the duration of the account, then deleted within thirty (30) days of closure;",
          "billing data: ten (10) years from the end of the financial year, in accordance with accounting and tax obligations;",
          "technical logs: three hundred and sixty-five (365) days;",
          "audience measurement cookies: thirteen (13) months at most."
        ]
      },
      {
        "title": "5. Recipients and processors",
        "paragraphs": [
          "Your data may be shared with the following processors: Vercel (website hosting and delivery), Stripe (payments and subscription management), Anthropic (artificial intelligence processing), UploadThing (file hosting), Mux (video hosting and delivery), Upstash (caching and queues), Trigger.dev (background jobs). They act on documented instructions and are bound by GDPR-compliant data processing agreements. We do not sell your personal data."
        ]
      },
      {
        "title": "6. Transfers outside the European Economic Area",
        "paragraphs": [
          "Some processors may be located outside the European Economic Area, in particular in the United States. Such transfers are governed by standard contractual clauses adopted by the European Commission or by any other appropriate safeguard."
        ]
      },
      {
        "title": "7. Security",
        "paragraphs": [
          "We implement technical and organisational measures appropriate to the risk: encryption of communications, access controls, environment segregation, logging and backups. No system is infallible; we recommend using a strong, unique password."
        ]
      },
      {
        "title": "8. Your rights",
        "paragraphs": [
          "You have the rights of access, rectification, erasure, restriction, objection, portability and withdrawal of consent. To exercise them, write to support@socialcreator.com. We respond within one month, extendable by two months for complex requests.",
          "You may lodge a complaint with the CNIL, 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07, France, or at cnil.fr."
        ]
      },
      {
        "title": "9. Cookies",
        "paragraphs": [
          "The Service uses strictly necessary cookies and, with your consent, audience measurement cookies. Details are set out in the cookie policy."
        ]
      },
      {
        "title": "10. Artificial intelligence",
        "paragraphs": [
          "The Service uses artificial intelligence to provide certain features. Such processing is assistive and does not produce legal effects concerning you. You may request human intervention by writing to support@socialcreator.com."
        ]
      },
      {
        "title": "11. Data breach and contact",
        "paragraphs": [
          "In the event of a breach likely to result in a high risk to your rights, we notify the CNIL within seventy-two (72) hours and the affected individuals as soon as possible, in accordance with Articles 33 and 34 GDPR. Contact: support@socialcreator.com."
        ]
      }
    ]
  },
  "cookie-policy": {
    "title": "Cookie Policy",
    "description": "SocialCreator cookie policy: essential cookies, analytics, consent and withdrawal.",
    "updated": "Last updated: December 2026",
    "sections": [
      {
        "title": "1. What is a cookie?",
        "paragraphs": [
          "A cookie is a small file placed on your device when you visit a website. It is used to maintain a session, remember preferences or measure audience."
        ]
      },
      {
        "title": "2. Strictly necessary cookies",
        "paragraphs": [
          "These cookies are essential to the Service: authentication, session, security, protection against fraudulent requests and display preferences. They cannot be disabled without making the Service unusable and do not require your consent."
        ]
      },
      {
        "title": "3. Audience measurement",
        "paragraphs": [
          "We do not use any non-essential audience measurement tracker. Only strictly necessary cookies are set."
        ]
      },
      {
        "title": "4. Marketing cookies",
        "paragraphs": [
          "We do not use advertising cookies or social network trackers. No data is shared with advertising networks."
        ]
      },
      {
        "title": "5. Consent and withdrawal",
        "paragraphs": [
          "On your first visit, a banner lets you accept or refuse non-essential trackers. You can change your choice at any time via the “Cookies” link in the footer or your browser settings. Refusal does not affect access to the Service."
        ]
      },
      {
        "title": "6. Duration and contact",
        "paragraphs": [
          "Session cookies are deleted when the browser closes. Persistent cookies are kept for thirteen (13) months at most. Your choice is kept for six (6) months. Contact: support@socialcreator.com."
        ]
      }
    ]
  },
  "legal-notice": {
    "title": "Legal Notice",
    "description": "SocialCreator legal notice: publisher, publication director, host and intellectual property.",
    "updated": "Last updated: December 2026",
    "sections": [
      {
        "title": "1. Publisher",
        "paragraphs": [
          "SocialCreator, available at https://socialcreator.com, is published by ABBOU RACHID, sole trader.",
          "47 rue Vivienne, 75002 Paris, France",
          "SIREN: 940192545",
          "SIRET: 94019254500025",
          "Email: support@socialcreator.com"
        ]
      },
      {
        "title": "2. Publication director",
        "paragraphs": [
          "ABBOU RACHID — support@socialcreator.com."
        ]
      },
      {
        "title": "3. Hosting",
        "paragraphs": [
          "The site is hosted by Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis. Website: vercel.com."
        ]
      },
      {
        "title": "4. Intellectual property",
        "paragraphs": [
          "All elements of the site (structure, interface, text, logos, software) are protected by intellectual property law. Any unauthorised reproduction or exploitation is prohibited."
        ]
      },
      {
        "title": "5. Personal data and cookies",
        "paragraphs": [
          "Data processing is described in the privacy policy. Cookie use is described in the cookie policy."
        ]
      },
      {
        "title": "6. Contact",
        "paragraphs": [
          "For any question: support@socialcreator.com."
        ]
      }
    ]
  }
},
};
