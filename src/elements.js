// Textes, teintes et curseur de chaque scène.
// ctl : [libellé, min, max, pas, valeur de départ, texte affiché]
// els : { clé : [nom, description, teintes [nom, couleur, 1 si bois]] }
export default {
  couvreur: {
    ctl: ['Nettoyage', 0, 1, 0.004, 0.45, (v) => (v < 0.03 ? 'Avant' : v > 0.97 ? 'Après' : 'Avant / après')],
    els: {
      demoussage: ['Démoussage', "La mousse retient l'eau et abîme la tuile. On l'enlève, puis on protège.", null],
      toiture: [
        'Toiture',
        'Réparation, remplacement de tuiles, réfection complète.',
        [
          ['Terre cuite', '#b8694a'],
          ['Brun', '#77533f'],
          ['Ardoise', '#5b626b'],
        ],
      ],
      facade: [
        'Ravalement',
        'Nettoyage, reprise des fissures et enduit.',
        [
          ['Blanc cassé', '#eee7d8'],
          ['Ton pierre', '#dcc79f'],
          ['Gris clair', '#cfd0ce'],
        ],
      ],
      gouttieres: [
        'Gouttières',
        'Zinc, alu ou PVC, descentes comprises.',
        [
          ['Zinc', '#a9adb1'],
          ['Cuivre', '#b46a42'],
          ['Anthracite', '#3b3f44'],
        ],
      ],
      velux: [
        'Fenêtre de toit',
        "Pose, remplacement et raccord d'étanchéité.",
        [
          ['Anthracite', '#3b3f44'],
          ['Gris', '#8f959b'],
        ],
      ],
    },
  },
  serrurier: {
    ctl: [
      'Tourner la clé',
      0,
      1,
      0.002,
      0,
      (v) =>
        v < 0.02
          ? 'Clé sortie'
          : v < 0.55
            ? 'La clé soulève les goupilles'
            : v < 0.97
              ? 'Le cylindre tourne'
              : 'Ouvert',
    ],
    els: {
      cle: [
        'La clé',
        'Ses dents sont taillées pour un seul cylindre.',
        [
          ['Acier', '#b9bec4'],
          ['Laiton', '#c9a04e'],
          ['Bleu nuit', '#2a3d57'],
        ],
      ],
      goupilles: [
        'Les goupilles',
        'Chacune doit monter à la bonne hauteur. Sinon, rien ne tourne.',
        [
          ['Laiton', '#c9a04e'],
          ['Acier', '#b9bec4'],
        ],
      ],
      cylindre: [
        'Le cylindre',
        'La pièce à changer après une perte de clés ou un cambriolage.',
        [
          ['Laiton', '#c9a04e'],
          ['Acier', '#b9bec4'],
        ],
      ],
      pene: [
        'Le pêne',
        "La barre d'acier qui bloque la porte.",
        [
          ['Acier', '#b9bec4'],
          ['Laiton', '#c9a04e'],
        ],
      ],
      blindage: [
        'Porte blindée',
        'Renfort de la porte existante ou bloc-porte complet.',
        [
          ['Anthracite', '#3b3f44'],
          ['Blanc', '#f6f6f4'],
          ['Bronze', '#6a5238'],
        ],
      ],
    },
  },
  electricien: {
    ctl: [
      'La nuit tombe',
      0,
      1,
      0.005,
      0.7,
      (v) => (v < 0.2 ? 'Plein jour' : v < 0.55 ? 'Fin de journée' : v < 0.85 ? 'Crépuscule' : 'Nuit'),
    ],
    els: {
      eclairage: [
        'Éclairage',
        'Suspensions, spots, rubans LED.',
        [
          ['Blanc chaud', '#ffd9a0'],
          ['Blanc neutre', '#fff4e2'],
          ['Ambiance bleue', '#7fb2ff'],
        ],
      ],
      domotique: [
        'Domotique',
        'Volets, lumières et chauffage depuis le téléphone.',
        [
          ['Anthracite', '#3b3f44'],
          ['Blanc', '#f6f6f4'],
          ['Gris', '#8f959b'],
        ],
      ],
      tableau: ['Tableau électrique', 'Remplacement et mise aux normes.', null],
      prises: [
        'Prises et interrupteurs',
        'Ajout, déplacement, finitions au choix.',
        [
          ['Blanc', '#f6f6f4'],
          ['Anthracite', '#3b3f44'],
          ['Laiton', '#c9a04e'],
        ],
      ],
      exterieur: [
        'Éclairage extérieur',
        "Bornes et appliques pour l'entrée et le jardin.",
        [
          ['Anthracite', '#3b3f44'],
          ['Bronze', '#6a5238'],
          ['Blanc', '#f6f6f4'],
        ],
      ],
    },
  },
  pepiniere: {
    ctl: [
      'Au fil des saisons',
      0,
      3,
      0.01,
      0.08,
      (v) => (v < 0.5 ? 'Printemps' : v < 1.4 ? 'Été' : v < 2.4 ? 'Automne' : 'Hiver'),
    ],
    els: {
      fruitiers: [
        'Arbres fruitiers',
        'Pommiers, poiriers, cerisiers, pruniers.',
        [
          ['Pomme rouge', '#c0322b'],
          ['Pomme verte', '#8fb23c'],
          ['Mirabelle', '#e6b13a'],
          ['Prune', '#5c3466'],
        ],
      ],
      alignements: ["Arbres d'alignement", 'Pour une allée, une rue ou un parking.', null],
      coniferes: [
        'Conifères',
        'Haies, sujets isolés, sapins.',
        [
          ['Vert', '#7fa06c'],
          ['Bleuté', '#8fb0b2'],
          ['Doré', '#c9bd5c'],
        ],
      ],
      arbustes: [
        'Arbustes',
        'Fleuris ou persistants, en pot.',
        [
          ['Terre cuite', '#b8694a'],
          ['Anthracite', '#3b3f44'],
          ['Crème', '#ece2cf'],
        ],
      ],
      serre: ['Production', 'Cultivés sur place, sous serre ou en plein champ.', null],
    },
  },
  menuisier: {
    ctl: [
      'Ouvrir les meubles',
      0,
      1,
      0.005,
      0.35,
      (v) => (v < 0.03 ? 'Fermé' : v > 0.97 ? 'Tout ouvert' : Math.round(v * 100) + ' %'),
    ],
    els: {
      facades: [
        'Façades de cuisine',
        'Mates, brillantes ou bois.',
        [
          ['Vert sauge', '#8d9c88'],
          ['Bleu nuit', '#2a3d57'],
          ['Blanc', '#f6f6f4'],
          ['Chêne', '#cf9f6b', 1],
          ['Anthracite', '#3b3f44'],
        ],
      ],
      plan: [
        'Plan de travail',
        'Bois massif, stratifié ou pierre.',
        [
          ['Chêne', '#cf9f6b', 1],
          ['Pierre claire', '#e6e1d8'],
          ['Granit noir', '#2c2d30'],
          ['Noyer', '#80563a', 1],
        ],
      ],
      ilot: [
        'Îlot central',
        'Tiroirs grande largeur et coin repas.',
        [
          ['Chêne', '#cf9f6b', 1],
          ['Vert sauge', '#8d9c88'],
          ['Bleu nuit', '#2a3d57'],
          ['Blanc', '#f6f6f4'],
        ],
      ],
      dressing: [
        'Dressing',
        'Portes coulissantes, penderies et étagères à vos mesures.',
        [
          ['Noyer', '#80563a', 1],
          ['Chêne', '#cf9f6b', 1],
          ['Blanc', '#f6f6f4'],
          ['Crème', '#ece2cf'],
        ],
      ],
      porte: [
        'Porte intérieure',
        'Pleine ou vitrée, dans le ton de la pièce.',
        [
          ['Blanc', '#f6f6f4'],
          ['Chêne', '#cf9f6b', 1],
          ['Anthracite', '#3b3f44'],
        ],
      ],
      parquet: [
        'Parquet',
        'Massif ou contrecollé, posé par nos soins.',
        [
          ['Chêne clair', '#e6c79b'],
          ['Chêne', '#c99a66'],
          ['Noyer', '#8a5f42'],
        ],
      ],
    },
  },
  garage: {
    ctl: ['Faire tourner', 0, 360, 1, 325, (v) => Math.round(v) + '°'],
    els: {
      carrosserie: [
        'Carrosserie',
        'Essayez une teinte, elle reste choisie pendant la rotation.',
        [
          ['Rouge', '#b3202a'],
          ['Bleu', '#1f4f8f'],
          ['Gris', '#7d848b'],
          ['Blanc', '#f4f5f6'],
          ['Noir', '#1a1c1f'],
        ],
      ],
      toit: [
        'Toit',
        'Assorti ou contrasté.',
        [
          ['Noir mat', '#1f2124'],
          ['Blanc', '#f6f6f4'],
          ['Rouge', '#b3202a'],
        ],
      ],
      vitrage: [
        'Vitrage',
        'Clair ou surteinté.',
        [
          ['Clair', '#56666f'],
          ['Surteinté', '#1c2125'],
        ],
      ],
      jantes: [
        'Jantes',
        'Acier ou alliage.',
        [
          ['Acier', '#b9bec4'],
          ['Noir mat', '#1f2124'],
          ['Bronze', '#6a5238'],
        ],
      ],
      phares: ['Éclairage', 'Contrôlé avant la vente.', null],
      scooter: [
        'Deux-roues et trottinettes',
        'Scooters et mobilité électrique.',
        [
          ['Noir mat', '#1f2124'],
          ['Blanc', '#f6f6f4'],
          ['Rouge', '#b3202a'],
        ],
      ],
    },
  },
};
