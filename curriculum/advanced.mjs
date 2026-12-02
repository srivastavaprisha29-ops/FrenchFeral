export const advancedUnits=[
  {
    "id": "research",
    "title": "Lire un résumé scientifique",
    "text": "Cette étude examine les effets du télétravail sur la concentration. Bien que les participants déclarent être plus autonomes, les résultats varient selon leur environnement. Les auteurs recommandent donc de poursuivre les recherches.",
    "question": "Pourquoi les auteurs recommandent-ils de poursuivre les recherches ?",
    "choices": [
      "Les résultats varient selon l’environnement.",
      "Tous les résultats sont identiques.",
      "Le télétravail est interdit."
    ],
    "correct": 0,
    "feedback": "Bien que introduces a concession and takes the subjunctive.",
    "writing": "Résumez les résultats et une limite de cette étude en 80 à 120 mots.",
    "criteria": [
      "Identify the research question",
      "Explain the variation in results",
      "Use a concession connector"
    ]
  },
  {
    "id": "email",
    "title": "Écrire à un professeur",
    "text": "Madame, je me permets de vous contacter au sujet de votre équipe de recherche. Je souhaiterais savoir si vous accueillez des stagiaires cet été. Je vous remercie par avance de votre réponse.",
    "question": "Quel est le but du message ?",
    "choices": [
      "Annuler un cours.",
      "Demander des renseignements sur un stage.",
      "Confirmer une inscription."
    ],
    "correct": 1,
    "feedback": "Je souhaiterais softens a formal request.",
    "writing": "Rédigez un courriel de candidature à un stage de recherche (100 à 150 mots).",
    "criteria": [
      "Formal greeting and closing",
      "Clear research interest",
      "Polite request and availability"
    ]
  },
  {
    "id": "argument",
    "title": "Défendre un point de vue",
    "text": "Certes, les outils numériques facilitent l’accès aux connaissances. Toutefois, leur utilisation excessive peut nuire à la concentration. Il conviendrait de privilégier un usage réfléchi plutôt qu’une interdiction générale.",
    "question": "Quelle solution est proposée ?",
    "choices": [
      "Interdire tous les outils.",
      "Utiliser les outils sans limite.",
      "Favoriser un usage réfléchi."
    ],
    "correct": 2,
    "feedback": "Certes… toutefois structures a concession and counterargument.",
    "writing": "Les outils numériques améliorent-ils les études ? Argumentez en 150 à 200 mots.",
    "criteria": [
      "State a position",
      "Present a counterargument",
      "Support claims with examples",
      "Conclude coherently"
    ]
  },
  {
    "id": "professional",
    "title": "Participer à une réunion",
    "text": "Afin de respecter les délais, nous proposons de répartir les responsabilités. Il faudrait que chaque membre communique ses difficultés avant vendredi, faute de quoi le calendrier devra être revu.",
    "question": "Que risque-t-il de se passer si les difficultés ne sont pas signalées ?",
    "choices": [
      "Le calendrier devra être revu.",
      "La réunion sera avancée.",
      "Les responsabilités seront supprimées."
    ],
    "correct": 0,
    "feedback": "Il faudrait que requires the subjunctive; faute de quoi expresses a consequence.",
    "writing": "Proposez un plan de travail à votre équipe en 100 à 150 mots.",
    "criteria": [
      "Specify responsibilities",
      "Explain deadlines",
      "Use conditional or subjunctive appropriately"
    ]
  }
];
export function assessReading(unit,choice){if(!unit||!Number.isInteger(choice)||choice<0||choice>=unit.choices.length)throw new RangeError("Invalid choice");return {correct:choice===unit.correct,feedback:unit.feedback};}
export function wordCount(value){return (String(value).trim().match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)||[]).length;}
