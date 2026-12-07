export const scenarios=[
  {
    "id": "cafe",
    "level": "A1",
    "title": "At the café",
    "nodes": [
      {
        "prompt": "Bonjour, vous désirez ?",
        "choices": [
          {
            "text": "Je voudrais un café, s’il vous plaît.",
            "correct": true,
            "next": 1
          },
          {
            "text": "Donne-moi un café.",
            "correct": false,
            "next": 0
          }
        ],
        "feedback": "Use je voudrais for a polite request."
      },
      {
        "prompt": "Sur place ou à emporter ?",
        "choices": [
          {
            "text": "Je suis sur place.",
            "correct": false,
            "next": 1
          },
          {
            "text": "Sur place, merci.",
            "correct": true,
            "next": null
          }
        ],
        "feedback": "Sur place describes where you will consume the order."
      }
    ]
  },
  {
    "id": "metro",
    "level": "A1",
    "title": "Taking the métro",
    "nodes": [
      {
        "prompt": "Vous allez où ?",
        "choices": [
          {
            "text": "Je vais à la gare.",
            "correct": true,
            "next": 1
          },
          {
            "text": "Je suis la gare.",
            "correct": false,
            "next": 0
          }
        ],
        "feedback": "Aller à expresses a destination."
      },
      {
        "prompt": "Vous avez un ticket ?",
        "choices": [
          {
            "text": "Oui, je suis un.",
            "correct": false,
            "next": 1
          },
          {
            "text": "Oui, j’en ai un.",
            "correct": true,
            "next": null
          }
        ],
        "feedback": "En replaces the previously mentioned ticket."
      }
    ]
  },
  {
    "id": "shopping",
    "level": "A1",
    "title": "Shopping",
    "nodes": [
      {
        "prompt": "Je peux vous aider ?",
        "choices": [
          {
            "text": "Combien coûte cette veste ?",
            "correct": true,
            "next": 1
          },
          {
            "text": "Combien est cette veste coûte ?",
            "correct": false,
            "next": 0
          }
        ],
        "feedback": "Combien coûte introduces a price question."
      },
      {
        "prompt": "Vous voulez l’essayer ?",
        "choices": [
          {
            "text": "Oui, où est les cabines ?",
            "correct": false,
            "next": 1
          },
          {
            "text": "Oui, où sont les cabines ?",
            "correct": true,
            "next": null
          }
        ],
        "feedback": "Use sont with plural cabines."
      }
    ]
  },
  {
    "id": "housing",
    "level": "A2",
    "title": "Renting a room",
    "nodes": [
      {
        "prompt": "Quand souhaitez-vous emménager ?",
        "choices": [
          {
            "text": "Je voudrais emménager en septembre.",
            "correct": true,
            "next": 1
          },
          {
            "text": "Je voudrais emménagé septembre.",
            "correct": false,
            "next": 0
          }
        ],
        "feedback": "Use an infinitive after voudrais."
      },
      {
        "prompt": "Les charges sont comprises.",
        "choices": [
          {
            "text": "Est-ce que le chauffage sont inclus ?",
            "correct": false,
            "next": 1
          },
          {
            "text": "Est-ce que le chauffage est inclus ?",
            "correct": true,
            "next": null
          }
        ],
        "feedback": "Chauffage is singular."
      }
    ]
  },
  {
    "id": "health",
    "level": "A2",
    "title": "At the pharmacy",
    "nodes": [
      {
        "prompt": "Qu’est-ce qui vous amène ?",
        "choices": [
          {
            "text": "J’ai mal à la gorge.",
            "correct": true,
            "next": 1
          },
          {
            "text": "Je suis mal à la gorge.",
            "correct": false,
            "next": 0
          }
        ],
        "feedback": "Avoir mal à expresses pain."
      },
      {
        "prompt": "Depuis quand ?",
        "choices": [
          {
            "text": "Pendant deux jours depuis.",
            "correct": false,
            "next": 1
          },
          {
            "text": "Depuis deux jours.",
            "correct": true,
            "next": null
          }
        ],
        "feedback": "Depuis describes an ongoing situation."
      }
    ]
  },
  {
    "id": "social",
    "level": "A2",
    "title": "Meeting classmates",
    "nodes": [
      {
        "prompt": "Tu veux venir avec nous ?",
        "choices": [
          {
            "text": "Avec plaisir !",
            "correct": true,
            "next": 1
          },
          {
            "text": "Je suis plaisir !",
            "correct": false,
            "next": 0
          }
        ],
        "feedback": "Avec plaisir is an idiomatic acceptance."
      },
      {
        "prompt": "On se retrouve à dix-huit heures ?",
        "choices": [
          {
            "text": "Ça me vais.",
            "correct": false,
            "next": 1
          },
          {
            "text": "Ça me va, à tout à l’heure !",
            "correct": true,
            "next": null
          }
        ],
        "feedback": "Ça takes the third-person singular."
      }
    ]
  },
  {
    "id": "university",
    "level": "B1",
    "title": "University interview",
    "nodes": [
      {
        "prompt": "Pourquoi souhaitez-vous étudier ici ?",
        "choices": [
          {
            "text": "J’aimerais approfondir mes connaissances.",
            "correct": true,
            "next": 1
          },
          {
            "text": "J’aimerais approfondis mes connaissances.",
            "correct": false,
            "next": 0
          }
        ],
        "feedback": "Use the infinitive after aimerais."
      },
      {
        "prompt": "Comment comptez-vous travailler en équipe ?",
        "choices": [
          {
            "text": "Je proposerais de répartis les tâches.",
            "correct": false,
            "next": 1
          },
          {
            "text": "Je proposerais de répartir les tâches.",
            "correct": true,
            "next": null
          }
        ],
        "feedback": "De is followed by the infinitive here."
      }
    ]
  },
{
  "id": "debate",
  "title": "Public policy debate",
  "level": "B2",
  "nodes": [
    {
      "prompt": "Faut-il limiter la circulation automobile en centre-ville ?",
      "feedback": "À condition de introduces a condition with an infinitive.",
      "choices": [
        {
          "text": "Il me semble souhaitable de réduire la circulation, à condition de renforcer les transports publics.",
          "correct": true,
          "next": 1
        },
        {
          "text": "Il suffit de supprimer les voitures sans envisager d’alternative.",
          "correct": false,
          "next": 0
        }
      ]
    },
    {
      "prompt": "Mais cette mesure risque de pénaliser certains travailleurs.",
      "feedback": "Acknowledge a counterargument before proposing a compromise.",
      "choices": [
        {
          "text": "Cette difficulté ne mérite aucune discussion.",
          "correct": false,
          "next": 1
        },
        {
          "text": "Je reconnais cette difficulté ; néanmoins, des dérogations ciblées pourraient être envisagées.",
          "correct": true,
          "next": 2
        }
      ]
    },
    {
      "prompt": "Comment mesureriez-vous les résultats ?",
      "feedback": "Use the conditional to describe a proposed evaluation.",
      "choices": [
        {
          "text": "Je comparerais la qualité de l’air et les temps de trajet avant et après l’expérimentation.",
          "correct": true,
          "next": 3
        },
        {
          "text": "Je déciderais des résultats avant de recueillir les données.",
          "correct": false,
          "next": 2
        }
      ]
    },
    {
      "prompt": "Quelle serait votre conclusion ?",
      "feedback": "Préconiser expresses a reasoned recommendation.",
      "choices": [
        {
          "text": "Je tirerais une conclusion définitive sans évaluation.",
          "correct": false,
          "next": 3
        },
        {
          "text": "Je préconiserais une expérimentation limitée avant toute généralisation.",
          "correct": true,
          "next": null
        }
      ]
    }
  ]
},
{
  "id": "presentation",
  "title": "Research presentation",
  "level": "B2",
  "nodes": [
    {
      "prompt": "Quelle est la contribution principale de votre étude ?",
      "feedback": "Qualify claims by the tested conditions.",
      "choices": [
        {
          "text": "Notre étude propose une méthode qui réduit le temps de traitement sans compromettre la précision dans les conditions testées.",
          "correct": true,
          "next": 1
        },
        {
          "text": "Notre méthode est forcément supérieure dans toutes les situations.",
          "correct": false,
          "next": 0
        }
      ]
    },
    {
      "prompt": "Comment avez-vous vérifié cette hypothèse ?",
      "feedback": "Afin de introduces purpose.",
      "choices": [
        {
          "text": "Nous avons choisi uniquement les résultats favorables.",
          "correct": false,
          "next": 1
        },
        {
          "text": "Nous avons comparé les méthodes sur les mêmes données afin de limiter les biais.",
          "correct": true,
          "next": 2
        }
      ]
    },
    {
      "prompt": "Quelles sont les limites de votre approche ?",
      "feedback": "Bien que takes the subjunctive.",
      "choices": [
        {
          "text": "Bien que les résultats soient encourageants, notre échantillon reste limité.",
          "correct": true,
          "next": 3
        },
        {
          "text": "Les résultats encourageants prouvent que notre étude n’a aucune limite.",
          "correct": false,
          "next": 2
        }
      ]
    },
    {
      "prompt": "Que comptez-vous faire ensuite ?",
      "feedback": "The conditional expresses a proposed next step.",
      "choices": [
        {
          "text": "Nous éviterons toute vérification supplémentaire.",
          "correct": false,
          "next": 3
        },
        {
          "text": "Nous souhaiterions reproduire l’expérience sur un ensemble de données indépendant.",
          "correct": true,
          "next": null
        }
      ]
    }
  ]
},
{
  "id": "negotiation",
  "title": "Professional negotiation",
  "level": "B2",
  "nodes": [
    {
      "prompt": "Nous aimerions avancer la date de livraison.",
      "feedback": "Il faudrait expresses a recommendation.",
      "choices": [
        {
          "text": "Je comprends votre contrainte, mais il faudrait revoir le périmètre du projet.",
          "correct": true,
          "next": 1
        },
        {
          "text": "Nous accepterons n’importe quel délai sans modifier le travail.",
          "correct": false,
          "next": 0
        }
      ]
    },
    {
      "prompt": "Quelles tâches pourraient être reportées ?",
      "feedback": "Tout en plus present participle expresses simultaneous action.",
      "choices": [
        {
          "text": "Nous supprimerions tous les tests pour gagner du temps.",
          "correct": false,
          "next": 1
        },
        {
          "text": "Nous pourrions différer les fonctionnalités secondaires tout en maintenant les tests essentiels.",
          "correct": true,
          "next": 2
        }
      ]
    },
    {
      "prompt": "Et si le client refuse cette proposition ?",
      "feedback": "Dans ce cas introduces a conditional response.",
      "choices": [
        {
          "text": "Dans ce cas, je suggérerais de négocier une livraison en deux étapes.",
          "correct": true,
          "next": 3
        },
        {
          "text": "Nous ne lui expliquerons pas les conséquences.",
          "correct": false,
          "next": 2
        }
      ]
    },
    {
      "prompt": "Pouvons-nous formaliser cet accord ?",
      "feedback": "Afin que takes the subjunctive.",
      "choices": [
        {
          "text": "Oui, inutile de préciser les engagements.",
          "correct": false,
          "next": 3
        },
        {
          "text": "Oui, récapitulons les engagements afin que chacun puisse les valider.",
          "correct": true,
          "next": null
        }
      ]
    }
  ]
},
{
  "id": "seminar",
  "title": "University seminar",
  "level": "B2",
  "nodes": [
    {
      "prompt": "Êtes-vous d’accord avec l’interprétation de l’auteur ?",
      "feedback": "Nuancer means to qualify a claim.",
      "choices": [
        {
          "text": "J’en partage certains aspects, mais je nuancerais sa conclusion.",
          "correct": true,
          "next": 1
        },
        {
          "text": "Je refuse de lire les arguments de l’auteur.",
          "correct": false,
          "next": 0
        }
      ]
    },
    {
      "prompt": "Sur quels éléments fondez-vous votre réserve ?",
      "feedback": "Ce qui refers to the preceding proposition.",
      "choices": [
        {
          "text": "Je ne suis pas d’accord, donc son argument est faux.",
          "correct": false,
          "next": 1
        },
        {
          "text": "L’auteur s’appuie sur un seul exemple, ce qui limite la portée de son argument.",
          "correct": true,
          "next": 2
        }
      ]
    },
    {
      "prompt": "Une autre interprétation serait-elle possible ?",
      "feedback": "Dans lequel introduces a relative clause.",
      "choices": [
        {
          "text": "On pourrait également tenir compte du contexte historique dans lequel le texte a été rédigé.",
          "correct": true,
          "next": 3
        },
        {
          "text": "Il n’existe jamais plusieurs interprétations d’un texte.",
          "correct": false,
          "next": 2
        }
      ]
    },
    {
      "prompt": "Comment résumeriez-vous votre position ?",
      "feedback": "Sans plus infinitive expresses an action not taken.",
      "choices": [
        {
          "text": "Je répéterais mon désaccord sans justification.",
          "correct": false,
          "next": 3
        },
        {
          "text": "Sans rejeter l’analyse initiale, je proposerais de l’élargir à d’autres perspectives.",
          "correct": true,
          "next": null
        }
      ]
    }
  ]
}
];
export function respond(scene,node,choice){const turn=scene?.nodes[node],selected=turn?.choices[choice];if(!selected)throw new RangeError("Invalid dialogue choice");return {correct:selected.correct,next:selected.next,feedback:turn.feedback,complete:selected.next===null};}
