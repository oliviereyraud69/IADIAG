
// Sources : AI Scorecard V3 (ASI) + DORA AI Capabilities Model 2025
const PILLARS = [
  {
    id: 1, name: "Vision & Gouvernance", weight: 0.15, icon: "🏛️",
    dora: "Clear & Communicated AI Stance",
    tagline: "Sans cadre clair, les développeurs expérimentent dans le vide — ou pas du tout.",
    questions: [
      {
        dim: "Stratégie",
        text: "L'organisation dispose d'une stratégie IA explicite, alignée avec ses priorités business et traduite en objectifs mesurables à 12 mois.",
        hint: "1 = aucune vision formalisée · 3 = ambitions évoquées non traduites · 5 = vision documentée, sponsorisée, reliée aux priorités métier"
      },
      {
        dim: "Cadre d'usage",
        text: "Chaque collaborateur sait précisément quels usages IA sont autorisés, interdits ou soumis à conditions — avec une distinction claire entre outils approuvés, tolérés et interdits.",
        hint: "1 = flou total · 3 = règles partielles par équipe · 5 = AI policy documentée (3 buckets : Interdit / Permis avec garde-fous / Encouragé)"
      },
      {
        dim: "Gestion des risques",
        text: "Les risques IA (fuite de données, hallucinations, PI, conformité RGPD) sont couverts par des garde-fous opérationnels testés, pas seulement théoriques.",
        hint: "1 = non traité · 3 = sensibilisation mais pas de contrôles · 5 = cadre de contrôle opérationnel et pratiques vérifiées"
      },
      {
        dim: "Sponsorship & ownership",
        text: "Un sponsor exécutif visible porte l'IA et les rôles (métier, data, sécurité, IT, juridique) sont identifiés avec des responsabilités claires.",
        hint: "1 = pas de sponsor · 3 = sponsor informel, rôles flous · 5 = sponsor COMEX + gouvernance documentée et connue"
      },
      {
        dim: "Diffusion & feedback",
        text: "La politique IA est activement communiquée (town halls, formations) et un canal de feedback permet aux équipes de poser des questions et de suggérer des mises à jour.",
        hint: "1 = politique inexistante ou inconnue · 3 = publiée mais pas diffusée · 5 = politique vivante, connue, avec boucle de retour active"
      }
    ],
    reco: {
      why: "L'ambiguïté est l'ennemi de l'innovation et de la sécurité. Selon DORA, une stance claire amplifie l'efficacité individuelle, la performance org et réduit la friction.",
      action: "Créer une AI Policy en 3 buckets, la sponsoriser au COMEX et la diffuser avec un canal de feedback.",
      steps: [
        "Former un working group cross-fonctionnel (Engineering, Legal, Sécurité, Métier, IT)",
        "Rédiger l'AI Policy en langage simple : Interdit / Permis avec garde-fous / Encouragé",
        "Publier sur le portail développeur interne et socialiser via town halls",
        "Nommer un sponsor exécutif visible et des owners par domaine",
        "Mettre en place un canal de feedback et réviser la politique tous les trimestres"
      ]
    }
  },
  {
    id: 2, name: "Data & Écosystème", weight: 0.25, icon: "🗄️",
    dora: "Healthy Data Ecosystems + AI-Accessible Internal Data",
    tagline: "L'IA amplifie la qualité de votre data — dans les deux sens.",
    questions: [
      {
        dim: "Qualité & fiabilité",
        text: "Les données utilisées dans les cas d'usage IA sont suffisamment fiables, complètes et à jour. Des contrôles automatisés vérifient leur qualité en continu.",
        hint: "1 = qualité faible, non mesurée · 3 = qualité variable, quelques checks · 5 = qualité maîtrisée, pipelines de validation automatisés"
      },
      {
        dim: "Accessibilité & silos",
        text: "Les données critiques sont accessibles sans dépendance excessive à des experts ou à des processus lents. Les silos entre équipes sont fédérés ou en cours de résorption.",
        hint: "1 = silos forts, accès difficile · 3 = accès possible mais lent (>1 jour) · 5 = accès fluide documenté, time-to-data < 1h"
      },
      {
        dim: "Gouvernance data",
        text: "Des data owners sont identifiés pour les domaines clés, avec des responsabilités précises sur la qualité, les métadonnées et les politiques d'accès.",
        hint: "1 = aucun owner · 3 = ownership partiel, informel · 5 = data owners actifs + stewards + processus de revue formalisés"
      },
      {
        dim: "AI-accessible (RAG / contexte)",
        text: "Les outils IA peuvent accéder au contexte interne utile — codebase, documentation, wiki, APIs, procédures — de façon sécurisée et maîtrisée (RAG, MCP, embeddings).",
        hint: "1 = aucun accès contexte interne · 3 = accès partiel, non sécurisé · 5 = context engineering structuré, sécurisé, maintenu"
      },
      {
        dim: "Source unique de vérité",
        text: "L'organisation tend vers une source unique de vérité pour les données clés : pas de versions concurrentes, de doublons ou de référentiels contradictoires.",
        hint: "1 = données contradictoires partout · 3 = tentative de consolidation · 5 = single source of truth opérationnelle et connue des équipes"
      }
    ],
    reco: {
      why: "Selon DORA, un écosystème data sain amplifie fortement la performance organisationnelle de l'IA. Des données de mauvaise qualité amplifient le chaos, pas la valeur.",
      action: "Traiter la donnée comme un produit stratégique : owners, qualité automatisée, accès IA sécurisé.",
      steps: [
        "Nommer des data owners par domaine avec SLAs de qualité et d'accès",
        "Mettre en place des pipelines de validation automatisée (complétude, fraîcheur, exactitude)",
        "Réduire le time-to-data sur les 2–3 cas d'usage IA prioritaires",
        "Connecter les outils IA au contexte interne via RAG ou MCP (sécurisé, versionné)",
        "Identifier et documenter la source de vérité pour chaque domaine critique"
      ]
    }
  },
  {
    id: 3, name: "Usage & Adoption IA", weight: 0.15, icon: "⚡",
    dora: "User-Centric Focus + AI Adoption",
    tagline: "Aller vite dans la mauvaise direction est pire que d'aller lentement.",
    questions: [
      {
        dim: "Adoption réelle",
        text: "L'IA est utilisée au quotidien sur des tâches réelles, au-delà des démonstrations. Les équipes ont la liberté psychologique d'expérimenter sans craindre de dépasser les limites.",
        hint: "1 = usage rare ou interdit de fait · 3 = usage occasionnel, hétérogène · 5 = usage régulier, installé, encouragé"
      },
      {
        dim: "Focus utilisateur",
        text: "Les équipes gardent les besoins de l'utilisateur final comme boussole dans leurs développements IA. Les user stories, feedbacks et métriques utilisateurs guident les prompts et les priorités.",
        hint: "1 = focus sur la tech, pas l'user · 3 = user mentionné mais pas mesuré · 5 = user needs intégrés dans les specs, prompts et revues"
      },
      {
        dim: "Cas d'usage mesurés",
        text: "Les cas d'usage IA sont priorisés par impact business et leurs gains sont mesurés avec des indicateurs crédibles (productivité, qualité, délai, satisfaction client).",
        hint: "1 = pas de cas d'usage ni de mesure · 3 = quelques POCs, suivi qualitatif · 5 = portfolio priorisé, KPI définis, gains suivis"
      },
      {
        dim: "Compétences & pratiques",
        text: "Les équipes maîtrisent les bonnes pratiques IA : context engineering (pas seulement du prompting basique), vérification critique des outputs, intégration dans les processus.",
        hint: "1 = usage naïf, prompting basique · 3 = quelques experts, hétérogène · 5 = context engineering maîtrisé, bonnes pratiques diffusées"
      },
      {
        dim: "Spec-driven development",
        text: "Les équipes définissent et verrouillent les spécifications utilisateur avant de laisser l'IA générer du code. L'IA est orientée vers les besoins réels, pas vers la génération de code pour le code.",
        hint: "1 = code généré sans spec · 3 = specs parfois en place · 5 = SDD structuré : spec → review → génération IA → validation user"
      }
    ],
    reco: {
      why: "DORA montre que les équipes sans focus utilisateur qui adoptent l'IA voient leur performance d'équipe baisser. L'IA amplifie la direction prise — bonne ou mauvaise.",
      action: "Ancrer chaque usage IA dans les besoins utilisateurs et mesurer l'impact réel.",
      steps: [
        "Intégrer les user stories et feedback utilisateurs dans les contextes fournis aux outils IA",
        "Afficher les métriques utilisateurs (CSAT, taux complétion) dans les rituels d'équipe",
        "Former au context engineering (pas seulement au prompting)",
        "Adopter le spec-driven development pour les features critiques",
        "Définir des KPI de gains business pour chaque cas d'usage IA en production"
      ]
    }
  },
  {
    id: 4, name: "Engineering & Delivery", weight: 0.20, icon: "⚙️",
    dora: "Strong Version Control + Working in Small Batches",
    tagline: "L'IA augmente la vitesse de changement — le versioning et les petits lots sont vos filets de sécurité.",
    questions: [
      {
        dim: "Version control avancé",
        text: "Le versioning couvre rigoureusement le code, les prompts, les configurations IA, les datasets et les évaluations (evals). Les équipes maîtrisent le rollback et le revert en conditions réelles.",
        hint: "1 = versioning partiel, rollback difficile · 3 = versioning code OK, pas les prompts/configs IA · 5 = versioning complet incluant artefacts IA, rollback maîtrisé"
      },
      {
        dim: "Trunk-based & petits lots",
        text: "Les développeurs commitent sur le trunk au moins une fois par jour. Les tâches sont découpées en lots complétables en quelques heures (idéalement < 1 jour), même avec l'aide de l'IA.",
        hint: "1 = branches longues, gros lots (>1 semaine) · 3 = découpage irrégulier · 5 = commits quotidiens trunk, tâches < 1 jour, WIP limits"
      },
      {
        dim: "Feature flags & déploiement découplé",
        text: "L'organisation utilise des feature flags ou progressive delivery pour découpler le déploiement technique de la mise en production fonctionnelle — critique quand l'IA génère beaucoup de code.",
        hint: "1 = pas de feature flags · 3 = quelques feature flags, usage inconsistant · 5 = feature flags systématiques, release management maîtrisé"
      },
      {
        dim: "Revue & qualité du code IA",
        text: "Tout code généré par IA fait l'objet d'une revue humaine systématique (pas un rubber stamp). Les évaluations automatisées (evals, tests) couvrent les outputs IA critiques.",
        hint: "1 = code IA non relu, pas de tests · 3 = revue humaine informelle · 5 = revue structurée + evals automatisés + gates qualité IA"
      },
      {
        dim: "Stabilité sous accélération IA",
        text: "La vitesse accrue par l'IA ne dégrade pas la stabilité, la sécurité ou la qualité. Les métriques DORA (lead time, deployment frequency, change failure rate) restent sous contrôle.",
        hint: "1 = instabilité forte depuis l'IA · 3 = stabilité variable, pas de mesure · 5 = métriques DORA suivies, stabilité maintenue avec l'IA"
      }
    ],
    reco: {
      why: "DORA prouve que les petits lots et le versioning solide sont les seuls freins efficaces à l'instabilité générée par l'accélération IA. Sans eux, l'IA amplifie le chaos.",
      action: "Versionner tous les artefacts IA, commiter quotidiennement, découpler déploiement et release.",
      steps: [
        "Versionner les prompts, configs et evals IA comme du code (git, CI/CD)",
        "Passer au trunk-based development avec commits quotidiens",
        "Mettre en place des feature flags sur toutes les nouvelles features IA",
        "Instituer une revue humaine obligatoire pour tout code généré par IA",
        "Suivre les 5 métriques DORA et les publier dans les rituels d'équipe"
      ]
    }
  },
  {
    id: 5, name: "Platform & Scaling", weight: 0.15, icon: "🚀",
    dora: "Quality Internal Platforms",
    tagline: "La plateforme interne est le multiplicateur qui transforme les gains individuels en performance organisationnelle.",
    questions: [
      {
        dim: "Socle plateforme",
        text: "L'organisation met à disposition un socle partagé (outils, composants, golden paths) facilitant l'usage de l'IA de manière homogène, sécurisée et reproductible.",
        hint: "1 = rien de structuré, chacun fait sa sauce · 3 = briques partielles, peu utilisées · 5 = plateforme IA opérationnelle, utilisée, maintenue"
      },
      {
        dim: "Self-service & autonomie",
        text: "Les équipes accèdent aux outils, environnements et datasets nécessaires sans dépendance excessive. La plateforme réduit la charge cognitive des développeurs.",
        hint: "1 = forte dépendance, tickets longs · 3 = autonomie partielle · 5 = self-service crédible, golden paths documentés"
      },
      {
        dim: "Industrialisation des usages",
        text: "Les cas d'usage IA passent du POC à la production de façon structurée : CI/CD IA, monitoring, évaluations automatisées, critères de passage en prod définis.",
        hint: "1 = POCs isolés, jamais en prod · 3 = quelques usages en prod, pas de standard · 5 = pipeline IA prod-ready avec monitoring et evals"
      },
      {
        dim: "Intégration SI",
        text: "Les outils IA sont intégrés au SI et aux workflows existants (IDE, CI/CD, ticketing, documentation) plutôt que superposés de façon opportuniste.",
        hint: "1 = outils IA isolés, hors SI · 3 = intégrations partielles · 5 = IA intégrée dans la chaîne de valeur end-to-end"
      },
      {
        dim: "Scalabilité & gouvernance plateforme",
        text: "La plateforme est gérée comme un produit interne avec une équipe dédiée, un roadmap, des métriques de satisfaction développeurs (NPS, CSAT) et une stratégie de scale.",
        hint: "1 = pas de team dédiée, pas de roadmap · 3 = team dédiée informelle · 5 = produit interne avec PM, métriques et roadmap 12 mois"
      }
    ],
    reco: {
      why: "DORA montre que sans plateforme de qualité, l'effet de l'IA sur la performance org est négligeable. C'est la plateforme qui transforme les gains individuels en gains systémiques.",
      action: "Traiter la plateforme comme un produit interne et mesurer la satisfaction développeurs.",
      steps: [
        "Nommer un Product Manager pour la plateforme interne IA",
        "Définir les golden paths pour les cas d'usage IA les plus fréquents",
        "Mettre en place un pipeline CI/CD IA avec evals automatisées et monitoring",
        "Mesurer la satisfaction développeurs (NPS/CSAT plateforme) tous les trimestres",
        "Préparer une roadmap plateforme sur 12 mois avec critères de passage en prod"
      ]
    }
  },
  {
    id: 6, name: "Gen AI Engineering", weight: 0.10, icon: "🧠",
    dora: "AI-Accessible Internal Data + DORA Gen AI Practices",
    tagline: "Passer du prompt engineering au context engineering — c'est là que se joue la vraie valeur.",
    questions: [
      {
        dim: "Context engineering",
        text: "Les équipes vont au-delà du prompting basique : elles construisent des systèmes de contexte (RAG, MCP, agents) qui fournissent à l'IA les infos internes nécessaires pour être vraiment utile.",
        hint: "1 = prompting basique, pas de contexte interne · 3 = quelques connecteurs, usage ad-hoc · 5 = context engineering structuré, maintenu, versionné"
      },
      {
        dim: "Évaluations (Evals) IA",
        text: "Les outputs des systèmes IA sont évalués de façon automatisée et continue (evals) : pertinence, exactitude, sécurité. Il ne s'agit pas uniquement d'une revue humaine occasionnelle.",
        hint: "1 = pas d'evals · 3 = revue humaine ponctuelle · 5 = evals automatisés intégrés au CI/CD, seuils définis et monitorés"
      },
      {
        dim: "Sécurité & guardrails IA",
        text: "Les systèmes IA en production ont des guardrails (prompt injection, jailbreak, PII, output filtering) et les vulnérabilités spécifiques à l'IA sont couvertes dans les revues de sécurité.",
        hint: "1 = aucun guardrail IA · 3 = guardrails partiels, non testés · 5 = guardrails complets, testés, intégrés dans le SDLC"
      },
      {
        dim: "Traçabilité & observabilité IA",
        text: "Les appels aux modèles IA sont tracés, les coûts suivis, les latences monitorées et les dérives de performance (model drift) détectées. Les équipes savent ce que fait l'IA en production.",
        hint: "1 = aucune observabilité · 3 = logs basiques, pas de monitoring coûts · 5 = full observability : traces, coûts, latences, drift detection"
      },
      {
        dim: "Contribution & partage",
        text: "Les prompts, agents, evals et composants IA réutilisables sont partagés et versionnés dans un catalogue interne. Les équipes apprennent les unes des autres plutôt que de réinventer.",
        hint: "1 = chacun repart de zéro · 3 = partage informel · 5 = catalogue interne de composants IA, versionné, activement maintenu"
      }
    ],
    reco: {
      why: "C'est le pilier différenciant pour les équipes techniques. Les organisations qui passent du prompting au context engineering voient leurs gains en qualité code et efficacité individuelle exploser (DORA 2025).",
      action: "Industrialiser le context engineering et l'évaluation des systèmes IA comme on industrialise le testing.",
      steps: [
        "Déployer un système RAG ou MCP connecté aux sources internes prioritaires",
        "Créer un framework d'evals automatisées pour les use cases IA critiques",
        "Intégrer les revues de sécurité IA (prompt injection, PII) dans le SDLC",
        "Mettre en place un stack d'observabilité IA (LangFuse, Arize, ou équivalent)",
        "Créer un catalogue partagé de prompts, agents et composants IA versionnés"
      ]
    }
  }
];

const SCORE_LABELS = ["", "Très faible", "Faible", "Intermédiaire", "Solide", "Avancé"];

const MATURITY = [
  { min:0,   max:1.5, label:"🌱 Démarrage",    color:"#FF6B6B", desc:"Les fondations IA sont à construire. C'est le moment d'établir la gouvernance, la data et les premières pratiques engineering." },
  { min:1.5, max:2.5, label:"🔧 Construction",  color:"#FFB347", desc:"Des initiatives existent mais manquent de cohérence. Structurer, prioriser et former est maintenant la priorité." },
  { min:2.5, max:3.5, label:"📈 Progression",   color:"#6C3BFF", desc:"Bonne trajectoire. Certains piliers sont solides, d'autres nécessitent un effort ciblé pour débloquer la prochaine étape." },
  { min:3.5, max:4.5, label:"💡 Optimisation",  color:"#00C9A7", desc:"Solides bases IA. L'enjeu est de scaler, mesurer et transformer les gains individuels en performance organisationnelle." },
  { min:4.5, max:5.1, label:"🏆 Leader IA",     color:"#FFD700", desc:"Excellence opérationnelle IA. Vous faites partie des top 10% selon DORA. Continuez à innover et à diffuser." }
];
