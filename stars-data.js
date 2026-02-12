/* ============================================
   CATÁLOGO DE ESTRELLAS BRILLANTES
   Datos reales: RA (horas), Dec (grados), Magnitud
   + Líneas de constelaciones principales
   ============================================ */

const STAR_CATALOG = [
  // ── Estrellas con nombre (interactivas con mensajes) ──
  { name: "Sirius", ra: 6.752, dec: -16.716, mag: -1.46, constellation: "CMa" },
  {
    name: "Canopus",
    ra: 6.399,
    dec: -52.696,
    mag: -0.74,
    constellation: "Car",
  },
  {
    name: "Arcturus",
    ra: 14.261,
    dec: 19.182,
    mag: -0.05,
    constellation: "Boo",
  },
  { name: "Vega", ra: 18.615, dec: 38.784, mag: 0.03, constellation: "Lyr" },
  { name: "Capella", ra: 5.278, dec: 45.998, mag: 0.08, constellation: "Aur" },
  { name: "Rigel", ra: 5.242, dec: -8.202, mag: 0.13, constellation: "Ori" },
  { name: "Procyon", ra: 7.655, dec: 5.225, mag: 0.34, constellation: "CMi" },
  {
    name: "Betelgeuse",
    ra: 5.919,
    dec: 7.407,
    mag: 0.42,
    constellation: "Ori",
  },
  { name: "Altair", ra: 19.846, dec: 8.868, mag: 0.77, constellation: "Aql" },
  {
    name: "Aldebarán",
    ra: 4.599,
    dec: 16.509,
    mag: 0.86,
    constellation: "Tau",
  },
  { name: "Antares", ra: 16.49, dec: -26.432, mag: 0.96, constellation: "Sco" },
  { name: "Spica", ra: 13.42, dec: -11.161, mag: 0.97, constellation: "Vir" },
  { name: "Pollux", ra: 7.755, dec: 28.026, mag: 1.14, constellation: "Gem" },
  {
    name: "Fomalhaut",
    ra: 22.961,
    dec: -29.622,
    mag: 1.16,
    constellation: "PsA",
  },
  { name: "Deneb", ra: 20.69, dec: 45.28, mag: 1.25, constellation: "Cyg" },
  { name: "Regulus", ra: 10.139, dec: 11.967, mag: 1.35, constellation: "Leo" },
  { name: "Castor", ra: 7.577, dec: 31.888, mag: 1.58, constellation: "Gem" },
  { name: "Polaris", ra: 2.53, dec: 89.264, mag: 1.98, constellation: "UMi" },
  { name: "Bellatrix", ra: 5.419, dec: 6.35, mag: 1.64, constellation: "Ori" },
  { name: "Alnilam", ra: 5.603, dec: -1.202, mag: 1.69, constellation: "Ori" },
  { name: "Alnitak", ra: 5.679, dec: -1.943, mag: 1.77, constellation: "Ori" },
  { name: "Mintaka", ra: 5.533, dec: -0.299, mag: 2.23, constellation: "Ori" },
  { name: "Saiph", ra: 5.796, dec: -9.67, mag: 2.09, constellation: "Ori" },
  { name: "Dubhe", ra: 11.062, dec: 61.751, mag: 1.79, constellation: "UMa" },
  { name: "Merak", ra: 11.031, dec: 56.382, mag: 2.37, constellation: "UMa" },
  { name: "Phecda", ra: 11.897, dec: 53.695, mag: 2.44, constellation: "UMa" },
  { name: "Megrez", ra: 12.257, dec: 57.033, mag: 3.31, constellation: "UMa" },
  { name: "Alioth", ra: 12.9, dec: 55.96, mag: 1.77, constellation: "UMa" },
  { name: "Mizar", ra: 13.399, dec: 54.925, mag: 2.27, constellation: "UMa" },
  { name: "Alkaid", ra: 13.792, dec: 49.313, mag: 1.86, constellation: "UMa" },

  // ── Escorpio ──
  { name: "Shaula", ra: 17.56, dec: -37.104, mag: 1.63, constellation: "Sco" },
  { name: "Sargas", ra: 17.622, dec: -42.998, mag: 1.87, constellation: "Sco" },
  {
    name: "Dschubba",
    ra: 16.005,
    dec: -22.622,
    mag: 2.32,
    constellation: "Sco",
  },
  {
    name: "Graffias",
    ra: 16.091,
    dec: -19.806,
    mag: 2.62,
    constellation: "Sco",
  },

  // ── Cruz del Sur ──
  { name: "Acrux", ra: 12.443, dec: -63.099, mag: 0.76, constellation: "Cru" },
  { name: "Mimosa", ra: 12.795, dec: -59.689, mag: 1.25, constellation: "Cru" },
  { name: "Gacrux", ra: 12.519, dec: -57.113, mag: 1.63, constellation: "Cru" },
  { name: "Imai", ra: 12.252, dec: -58.749, mag: 2.8, constellation: "Cru" },

  // ── Sagitario ──
  {
    name: "Kaus Australis",
    ra: 18.402,
    dec: -34.384,
    mag: 1.85,
    constellation: "Sgr",
  },
  { name: "Nunki", ra: 18.921, dec: -26.297, mag: 2.02, constellation: "Sgr" },
  { name: "Ascella", ra: 19.043, dec: -29.88, mag: 2.59, constellation: "Sgr" },

  // ── Leo ──
  {
    name: "Denebola",
    ra: 11.817,
    dec: 14.572,
    mag: 2.13,
    constellation: "Leo",
  },
  { name: "Algieba", ra: 10.333, dec: 19.842, mag: 2.08, constellation: "Leo" },
  { name: "Zosma", ra: 11.235, dec: 20.524, mag: 2.56, constellation: "Leo" },

  // ── Tauro ──
  { name: "Elnath", ra: 5.438, dec: 28.608, mag: 1.65, constellation: "Tau" },
  { name: "Alcyone", ra: 3.791, dec: 24.105, mag: 2.87, constellation: "Tau" },

  // ── Piscis Austrinus / Acuario ──
  {
    name: "Sadalsuud",
    ra: 21.526,
    dec: -5.571,
    mag: 2.91,
    constellation: "Aqr",
  },
  {
    name: "Sadalmelik",
    ra: 22.096,
    dec: -0.32,
    mag: 2.96,
    constellation: "Aqr",
  },

  // ── Cygnus (Cisne) ──
  { name: "Sadr", ra: 20.37, dec: 40.257, mag: 2.2, constellation: "Cyg" },
  { name: "Albireo", ra: 19.512, dec: 27.96, mag: 3.08, constellation: "Cyg" },

  // ── Perseus ──
  { name: "Mirfak", ra: 3.405, dec: 49.861, mag: 1.8, constellation: "Per" },
  { name: "Algol", ra: 3.136, dec: 40.957, mag: 2.12, constellation: "Per" },

  // ── Andrómeda ──
  { name: "Alpheratz", ra: 0.14, dec: 29.091, mag: 2.06, constellation: "And" },
  { name: "Mirach", ra: 1.162, dec: 35.621, mag: 2.05, constellation: "And" },
  { name: "Almach", ra: 2.065, dec: 42.33, mag: 2.17, constellation: "And" },

  // ── Pegasus ──
  { name: "Markab", ra: 23.079, dec: 15.205, mag: 2.49, constellation: "Peg" },
  { name: "Scheat", ra: 23.063, dec: 28.083, mag: 2.42, constellation: "Peg" },
  { name: "Algenib", ra: 0.22, dec: 15.185, mag: 2.84, constellation: "Peg" },

  // ── Aries ──
  { name: "Hamal", ra: 2.12, dec: 23.462, mag: 2.0, constellation: "Ari" },
  { name: "Sheratan", ra: 1.911, dec: 20.808, mag: 2.64, constellation: "Ari" },

  // ── Cáncer ──
  { name: "Acubens", ra: 8.975, dec: 11.858, mag: 4.25, constellation: "Cnc" },

  // ── Virgo ──
  {
    name: "Vindemiatrix",
    ra: 13.036,
    dec: 10.959,
    mag: 2.83,
    constellation: "Vir",
  },

  // ── Libra ──
  {
    name: "Zubeneschamali",
    ra: 15.283,
    dec: -9.383,
    mag: 2.61,
    constellation: "Lib",
  },
  {
    name: "Zubenelgenubi",
    ra: 14.848,
    dec: -16.042,
    mag: 2.75,
    constellation: "Lib",
  },

  // ── Capricornio ──
  {
    name: "Deneb Algedi",
    ra: 21.784,
    dec: -16.127,
    mag: 2.87,
    constellation: "Cap",
  },

  // ── Piscis ──
  {
    name: "Eta Piscium",
    ra: 1.525,
    dec: 15.346,
    mag: 3.62,
    constellation: "Psc",
  },

  // ── Géminis ──
  { name: "Alhena", ra: 6.629, dec: 16.399, mag: 1.93, constellation: "Gem" },
  { name: "Tejat", ra: 6.383, dec: 22.514, mag: 2.88, constellation: "Gem" },
  { name: "Mebsuta", ra: 6.732, dec: 25.131, mag: 2.98, constellation: "Gem" },

  // ── Auriga ──
  {
    name: "Menkalinan",
    ra: 5.992,
    dec: 44.948,
    mag: 1.9,
    constellation: "Aur",
  },

  // ── Canis Major ──
  { name: "Adhara", ra: 6.977, dec: -28.972, mag: 1.5, constellation: "CMa" },
  { name: "Wezen", ra: 7.14, dec: -26.393, mag: 1.84, constellation: "CMa" },
  { name: "Mirzam", ra: 6.378, dec: -17.956, mag: 1.98, constellation: "CMa" },
  { name: "Aludra", ra: 7.402, dec: -29.303, mag: 2.45, constellation: "CMa" },

  // ── Centaurus ──
  {
    name: "Rigil Kent",
    ra: 14.66,
    dec: -60.834,
    mag: -0.27,
    constellation: "Cen",
  },
  { name: "Hadar", ra: 14.064, dec: -60.373, mag: 0.61, constellation: "Cen" },

  // ── Carina ──
  {
    name: "Miaplacidus",
    ra: 9.22,
    dec: -69.717,
    mag: 1.69,
    constellation: "Car",
  },
  { name: "Avior", ra: 8.375, dec: -59.51, mag: 1.86, constellation: "Car" },

  // ── Eridanus ──
  {
    name: "Achernar",
    ra: 1.629,
    dec: -57.237,
    mag: 0.46,
    constellation: "Eri",
  },
  { name: "Cursa", ra: 5.131, dec: -5.086, mag: 2.79, constellation: "Eri" },

  // ── Triángulo Austral ──
  { name: "Atria", ra: 16.811, dec: -69.028, mag: 1.92, constellation: "TrA" },

  // ── Pavo ──
  {
    name: "Peacock",
    ra: 20.427,
    dec: -56.735,
    mag: 1.94,
    constellation: "Pav",
  },

  // ── Grus ──
  { name: "Alnair", ra: 22.137, dec: -46.961, mag: 1.74, constellation: "Gru" },

  // ── Corona Borealis ──
  {
    name: "Alphecca",
    ra: 15.578,
    dec: 26.715,
    mag: 2.23,
    constellation: "CrB",
  },

  // ── Draco ──
  { name: "Eltanin", ra: 17.943, dec: 51.489, mag: 2.23, constellation: "Dra" },
  {
    name: "Rastaban",
    ra: 17.507,
    dec: 52.301,
    mag: 2.79,
    constellation: "Dra",
  },

  // ── Cassiopeia ──
  { name: "Schedar", ra: 0.675, dec: 56.537, mag: 2.23, constellation: "Cas" },
  { name: "Caph", ra: 0.153, dec: 59.15, mag: 2.27, constellation: "Cas" },
  {
    name: "Gamma Cas",
    ra: 0.945,
    dec: 60.717,
    mag: 2.47,
    constellation: "Cas",
  },
  { name: "Ruchbah", ra: 1.43, dec: 60.235, mag: 2.68, constellation: "Cas" },
  { name: "Segin", ra: 1.907, dec: 63.67, mag: 3.37, constellation: "Cas" },

  // ── Cepheus ──
  {
    name: "Alderamin",
    ra: 21.31,
    dec: 62.586,
    mag: 2.51,
    constellation: "Cep",
  },

  // ── Ophiuchus ──
  {
    name: "Rasalhague",
    ra: 17.582,
    dec: 12.56,
    mag: 2.07,
    constellation: "Oph",
  },

  // ── Aquila ──
  { name: "Tarazed", ra: 19.771, dec: 10.614, mag: 2.72, constellation: "Aql" },
  { name: "Alshain", ra: 19.922, dec: 6.407, mag: 3.71, constellation: "Aql" },

  // ── Lyra ──
  { name: "Sheliak", ra: 18.835, dec: 33.363, mag: 3.45, constellation: "Lyr" },
  { name: "Sulafat", ra: 18.982, dec: 32.69, mag: 3.24, constellation: "Lyr" },

  // ── Hércules ──
  {
    name: "Kornephoros",
    ra: 16.503,
    dec: 21.49,
    mag: 2.77,
    constellation: "Her",
  },
  {
    name: "Rasalgethi",
    ra: 17.244,
    dec: 14.39,
    mag: 3.48,
    constellation: "Her",
  },

  // ── Hydra ──
  { name: "Alphard", ra: 9.46, dec: -8.659, mag: 1.98, constellation: "Hya" },
];

// ── Estrellas débiles adicionales para llenar el cielo ──
// Generadas proceduralmente con distribución uniforme
const FILLER_STARS = [];
(function generateFillerStars() {
  // Semilla pseudo-aleatoria para reproducibilidad
  let seed = 42;
  function seededRandom() {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  }
  for (let i = 0; i < 800; i++) {
    FILLER_STARS.push({
      ra: seededRandom() * 24,
      dec: seededRandom() * 180 - 90,
      mag: 3.5 + seededRandom() * 2.5,
    });
  }
})();

// ── Líneas de constelaciones (pares de nombres de estrellas que se conectan) ──
const CONSTELLATION_LINES = [
  // Orión
  ["Betelgeuse", "Bellatrix"],
  ["Betelgeuse", "Alnilam"],
  ["Bellatrix", "Mintaka"],
  ["Mintaka", "Alnilam"],
  ["Alnilam", "Alnitak"],
  ["Alnitak", "Saiph"],
  ["Mintaka", "Rigel"],
  ["Rigel", "Saiph"],

  // Osa Mayor
  ["Dubhe", "Merak"],
  ["Merak", "Phecda"],
  ["Phecda", "Megrez"],
  ["Megrez", "Dubhe"],
  ["Megrez", "Alioth"],
  ["Alioth", "Mizar"],
  ["Mizar", "Alkaid"],

  // Cassiopeia
  ["Caph", "Schedar"],
  ["Schedar", "Gamma Cas"],
  ["Gamma Cas", "Ruchbah"],
  ["Ruchbah", "Segin"],

  // Cruz del Sur
  ["Acrux", "Gacrux"],
  ["Mimosa", "Imai"],

  // Géminis
  ["Castor", "Pollux"],
  ["Castor", "Tejat"],
  ["Pollux", "Alhena"],
  ["Tejat", "Mebsuta"],

  // Cisne (Cygnus)
  ["Deneb", "Sadr"],
  ["Sadr", "Albireo"],

  // Águila (Aquila)
  ["Altair", "Tarazed"],
  ["Altair", "Alshain"],

  // Lyra
  ["Vega", "Sheliak"],
  ["Sheliak", "Sulafat"],
  ["Sulafat", "Vega"],

  // Leo
  ["Regulus", "Algieba"],
  ["Algieba", "Zosma"],
  ["Zosma", "Denebola"],
  ["Regulus", "Denebola"],

  // Escorpio
  ["Antares", "Dschubba"],
  ["Dschubba", "Graffias"],
  ["Antares", "Shaula"],
  ["Shaula", "Sargas"],

  // Andrómeda
  ["Alpheratz", "Mirach"],
  ["Mirach", "Almach"],

  // Pegasus (cuadrado)
  ["Alpheratz", "Scheat"],
  ["Scheat", "Markab"],
  ["Markab", "Algenib"],
  ["Algenib", "Alpheratz"],

  // Aries
  ["Hamal", "Sheratan"],

  // Libra
  ["Zubeneschamali", "Zubenelgenubi"],

  // Canis Major
  ["Sirius", "Mirzam"],
  ["Sirius", "Adhara"],
  ["Adhara", "Wezen"],
  ["Wezen", "Aludra"],

  // Centaurus
  ["Rigil Kent", "Hadar"],

  // Draco
  ["Eltanin", "Rastaban"],
];

// ── Mensajes de amor para estrellas famosas ──
const STAR_MESSAGES = {
  Sirius: "Brillante como tu sonrisa la primera vez que te vi ✨",
  Polaris: "Mi guía en los momentos difíciles, mi norte eterno 🧭",
  Vega: "Aquí fue donde me di cuenta de que te quería 💜",
  Betelgeuse: "Grande como el amor que siento por ti 🔴",
  Rigel: "Nuestra luz en la oscuridad, siempre brillando juntos 💫",
  Aldebarán: "El ojo del cielo que vigila nuestro amor 👁️",
  Antares: "Roja como la pasión que nos une ❤️‍🔥",
  Deneb: "El comienzo de una historia que nunca terminará 🦢",
  Capella: "Cálida como tus abrazos en noches frías 🌟",
  Altair: "Cruzaría cualquier cielo por estar a tu lado 🦅",
  Arcturus: "Guardián de nuestros secretos más bonitos 🧡",
  Spica: "Perfecta como cada momento contigo 💎",
  Procyon: "Pequeña pero poderosa, como nuestro amor 🐕",
  Regulus: "Reina de mi corazón, mi estrella favorita 👑",
  Pollux: "Inseparables, como nosotros dos 👫",
  Castor: "Mi otra mitad en esta constelación de vida 🌌",
  Fomalhaut: "Solitaria y hermosa, como la noche que te conocí 🌊",
  Canopus: "Navegando juntos hacia el infinito ⛵",
  Achernar: "Al final del río, siempre te encontraré 💙",
  Mimosa: "Delicada como tu risa, fuerte como tu alma 🌺",
  Acrux: "Nuestro punto cardinal, nuestro destino juntos ✝️",
  Hadar: "Siempre a tu lado, como las estrellas gemelas 🌠",
  Alphard: "Solitaria en el cielo, pero contigo nunca estoy solo/a 💜",
  Schedar: "La W más bonita del cielo, como tú en mi vida 💛",
};
