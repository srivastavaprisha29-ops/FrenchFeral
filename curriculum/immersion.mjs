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
  }
];
export function respond(scene,node,choice){const turn=scene?.nodes[node],selected=turn?.choices[choice];if(!selected)throw new RangeError("Invalid dialogue choice");return {correct:selected.correct,next:selected.next,feedback:turn.feedback,complete:selected.next===null};}
