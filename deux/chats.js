/* Jouer à deux — le dessin d'un chat de « Quel chat est-ce ? » (x : un chat de Deux.CHATS) */
window.chatSVG = function chatSVG(x) {
  const E = '#2c2050', P = ['#ff8a1f', '#a9b9d0', '#1d1930', '#ffffff', '#ffe59a', '#8c4a20'][x.poil], M = ['#b04400', '#5a6f90', '#8a82b5', '#b9b4cf', '#d49a2a', '#4a240c'][x.poil];
  const rond = (a, b, r) => `M${a - r} ${b} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z `; let t = '';
  const p = (d, f, s = 'none', w = 0) => { t += `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`; };
  p('M11 34 L12 13 L26 23 Z', P, E, 2); p('M53 34 L52 13 L38 23 Z', P, E, 2);
  p('M9 39 C9 27 19 21 32 21 C45 21 55 27 55 39 C55 51 45 57 32 57 C19 57 9 51 9 39 Z', P, E, 2);
  if (x.motif === 1) p('M27 23 V30 M32 22 V31 M37 23 V30 M11 41 H17 M12 47 L18 45 M53 41 H47 M52 47 L46 45', 'none', M, 3);
  if (x.motif === 2) p('M13 31 Q19 22 27 24 Q29 32 22 34 Q15 36 13 31 Z M44 46 Q52 42 53 45 Q51 53 44 54 Q40 50 44 46 Z', M);
  if (x.joue) p(rond(16, 46, 3.5) + rond(48, 46, 3.5), '#ff7fa0');
  p(rond(23, 38, 6) + rond(41, 38, 6), ['#58c84d', '#4aa8f0', '#ffd53d'][x.yeux], E, 1.2); p(rond(23, 38, 2.6) + rond(41, 38, 2.6), '#120c22');
  if (x.lan) p('M29 49 H35 V52 Q32 58 29 52 Z', '#ff5f7f', E, 1.2);
  p('M29 44 H35 L32 48 Z', '#e0607e');
  if (x.mou) p('M20 46 L4 43 M20 49 L4 51 M44 46 L60 43 M44 49 L60 51', 'none', x.poil === 2 ? '#8a82b5' : E, 1.5);
  if (x.lun) p(rond(23, 38, 8.5) + rond(41, 38, 8.5) + 'M31 37 H33', 'none', '#c2185b', 2.8);
  if (x.tete === 1) { p('M22 5 H42 V19 H22 Z', '#1f6f5c', E, 1.5); p('M14 18 H50 V23 H14 Z', '#1f6f5c', E, 1.5); }
  if (x.tete === 2) p('M19 22 V7 L26 14 L32 4 L38 14 L45 7 V22 Z', '#ffc928', E, 1.5);
  if (x.tete === 3) { p(rond(43, 13, 4) + rond(51, 13, 4) + rond(44, 20, 4) + rond(51, 20, 4), '#ff6fb0', E, 1); p(rond(47, 16.5, 3), '#ffd53d'); }
  if (x.tete === 4) { p('M15 24 Q17 7 32 7 Q47 7 49 24 Z', '#3d7de0', E, 1.5); p('M13 20 H51 V26 H13 Z', '#ffffff', E, 1.5); p(rond(32, 6, 4.5), '#ffffff', E, 1.5); }
  if (x.cou === 1) p('M32 60 L20 54 V66 Z M32 60 L44 54 V66 Z', '#e23a4e', E, 1.2);
  if (x.cou === 2) { p('M18 54 Q32 62 46 54', 'none', '#7a3fd0', 3.5); p(rond(32, 61, 4.5), '#ffc928', E, 1.2); }
  if (x.cou === 3) p('M15 52 Q32 64 49 52 L50 58 Q32 69 14 58 Z M40 59 L48 57 L49 66 H41 Z', '#1fa58a', E, 1.2);
  return `<svg viewBox="0 0 64 68" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${t}</svg>`;
};
