// 16-bit Pixel Art Sprite & Asset Library (Vampire Survivors / Retro RPG style)
// All sprites are 16x16 pixel grids rendered with crisp-edges (no blurring).

export interface PixelSpriteDef {
  w: number;
  h: number;
  palette: Record<string, string>;
  rows: string[];
}

export function pixelSpriteToSvgBody(sprite: PixelSpriteDef): string {
  const rects: string[] = [];
  for (let y = 0; y < sprite.rows.length; y++) {
    const row = sprite.rows[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      const color = sprite.palette[ch];
      if (!color || ch === '.') {
        x++;
        continue;
      }
      let run = 1;
      while (x + run < row.length && row[x + run] === ch) {
        run++;
      }
      rects.push(`<rect x="${x}" y="${y}" width="${run}" height="1" fill="${color}"/>`);
      x += run;
    }
  }
  return rects.join('');
}

export function drawPixelSpriteToCanvas(
  ctx: CanvasRenderingContext2D,
  sprite: PixelSpriteDef,
  targetSize: number,
  pad = 2
): void {
  ctx.imageSmoothingEnabled = false;
  const drawArea = targetSize - pad * 2;
  const scaleX = drawArea / sprite.w;
  const scaleY = drawArea / sprite.h;

  for (let y = 0; y < sprite.rows.length; y++) {
    const row = sprite.rows[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      const color = sprite.palette[ch];
      if (!color || ch === '.') {
        x++;
        continue;
      }
      let run = 1;
      while (x + run < row.length && row[x + run] === ch) {
        run++;
      }
      ctx.fillStyle = color;
      const rx = Math.round(pad + x * scaleX);
      const ry = Math.round(pad + y * scaleY);
      const rw = Math.max(1, Math.round(pad + (x + run) * scaleX) - rx);
      const rh = Math.max(1, Math.round(pad + (y + 1) * scaleY) - ry);
      ctx.fillRect(rx, ry, rw, rh);
      x += run;
    }
  }
}

const COMMON = {
  '#': '#090710', // Dark outline
  W: '#ffffff',
  S: '#fde68a', // Warm skin / light gold
  s: '#f5cba7', // Skin
  d: '#d4a373', // Shaded skin
};

export const CHARACTER_SPRITES: Record<string, PixelSpriteDef> = {
  // Alaric — Vampire Hunter (Crimson cloak, dark coat, silver hair, red eyes)
  alaric: {
    w: 16,
    h: 16,
    palette: {
      ...COMMON,
      H: '#e2e8f0',
      h: '#94a3b8',
      R: '#e11d48',
      r: '#9f1239',
      C: '#1e1b2e',
      c: '#312e48',
      G: '#fbbf24',
      E: '#ff2a55',
    },
    rows: [
      '.....######.....',
      '....#HHHHHH#....',
      '...#HHHHHHHH#...',
      '...#Hss##ssH#...',
      '..#R#sEsEsE#R#..',
      '..#R#ssssss#R#..',
      '.#RR##dddd##RR#.',
      '.#RRR#CCCC#RRR#.',
      '.#rRR#cGGc#RRr#.',
      '#rrR#CCCCCC#Rrr#',
      '#rrR#CC##CC#Rrr#',
      '#rr##CC##CC##rr#',
      '.##..#C##C#..##.',
      '.....#c##c#.....',
      '....##C##C##....',
      '....########....',
    ],
  },

  // Lyra — Dark Arcanist (Pointed witch hat, violet robe, glowing staff orb)
  lyra: {
    w: 16,
    h: 16,
    palette: {
      ...COMMON,
      P: '#7c3aed',
      p: '#4c1d95',
      V: '#c084fc',
      G: '#fbbf24',
      E: '#38bdf8',
      B: '#a855f7',
      T: '#78350f',
    },
    rows: [
      '.......###......',
      '......#PPP#.....',
      '.....#PPPPP#....',
      '....#pGGGGGP#...',
      '..############..',
      '.#pppppppppppp#.',
      '...#VVssssVV#...',
      '...#V#sEsE#V#...',
      '...#V#ssss#V#.E.',
      '....##PPPP##.EBE',
      '...#PPPPPPPP#.E.',
      '..#pPP#GG#PPp#T.',
      '..#pP#PPPP#Pp#T.',
      '..##.#pppp#.##T.',
      '.....#p##p#...#.',
      '.....######.....',
    ],
  },

  // Gideon — Dawn Paladin (Silver/Gold Crusader Helmet, Sun Tabard, Shield)
  gideon: {
    w: 16,
    h: 16,
    palette: {
      ...COMMON,
      M: '#e2e8f0',
      m: '#94a3b8',
      d: '#475569',
      G: '#fbbf24',
      g: '#d97706',
      W: '#f8fafc',
      B: '#38bdf8',
    },
    rows: [
      '.....######.....',
      '....#MMGGMM#....',
      '...#MMMGGMMM#...',
      '...#M######M#...',
      '...#m##GG##m#...',
      '...#mmmmmmmm#...',
      '..############..',
      '.#GGM#WWWW#MGG#.',
      '.#gGM#WGGW#MGg#.',
      '.#M#M#GGGG#M###.',
      '.#m#M#WGGW#MGBG#',
      '..##M#WWWW#MGBG#',
      '....#mmmmmm#GGG#',
      '....#m#..#m#.###',
      '...##d#..#d##...',
      '...####..####...',
    ],
  },

  // Vesper — Shadow Assassin (Cyan/Dark Ninja Hood, Twin Daggers)
  vesper: {
    w: 16,
    h: 16,
    palette: {
      ...COMMON,
      N: '#1e293b',
      n: '#0f172a',
      C: '#06b6d4',
      c: '#67e8f9',
      M: '#cbd5e1',
    },
    rows: [
      '.....######.....',
      '....#NNNNNN#....',
      '...#CCCCCCCC#...',
      '...#NsccccsN###.',
      '...#N######N#CC#',
      '...#NNNNNNNN#.c#',
      '....#CCCCCC#....',
      '..M.#NNNNNN#.M..',
      '.M#N#NNccNN#N#M.',
      '.#NNN#NNNN#NNN#.',
      '..###NNNNNN###..',
      '....#NN##NN#....',
      '....#nN##Nn#....',
      '...#nn#..#nn#...',
      '...###....###...',
      '................',
    ],
  },

  // Ignis — Infernal Pyromancer (Blazing Flame Hair, Magma Mantle)
  ignis: {
    w: 16,
    h: 16,
    palette: {
      ...COMMON,
      Y: '#fef08a',
      O: '#f97316',
      R: '#dc2626',
      D: '#27171c',
      d: '#451a23',
    },
    rows: [
      '....#.Y..Y.#....',
      '...#OYO##OYO#...',
      '..#OOYYYYYYOO#..',
      '..#ROOYYYYOOR#..',
      '...#Rss##ssR#...',
      '...#RsYssYsR#...',
      '....#dddddd#....',
      '..###DDDDDD###..',
      '.#OR#DDYYDD#RO#.',
      '#OYR#DDOODD#RYO#',
      '.#R##DDRRDD##R#.',
      '....#DDDDDD#....',
      '...#dDD##DDd#...',
      '...#dd#..#dd#...',
      '...###....###...',
      '................',
    ],
  },

  // Aurelia — Paladin of the Dawn (Golden Winged Crown, Radiant Armor)
  aurelia: {
    w: 16,
    h: 16,
    palette: {
      ...COMMON,
      Y: '#fef08a',
      G: '#eab308',
      g: '#ca8a04',
      W: '#f8fafc',
      R: '#e11d48',
      B: '#38bdf8',
    },
    rows: [
      '..#.########.#..',
      '.#Y#GGGGGGGG#Y#.',
      '.#YYGYYYYYYGYY#.',
      '..##Gss##ssG##..',
      '...#GsBssBsG#...',
      '...#GssssssG#...',
      '..###WWWWWW###..',
      '.#R#GWWGGWWG#R#.',
      '.#R#WWGGGGWW#R#.',
      '#RR#WWGYYGWW#RR#',
      '#RR##WWWWWW##RR#',
      '.##.#GGGGGG#.##.',
      '....#gG##Gg#....',
      '....#WW##WW#....',
      '...###G##G###...',
      '...##########...',
    ],
  },

  // Selene — Glacial Chronomancer (Frost Tiara, Ice Robes)
  selene: {
    w: 16,
    h: 16,
    palette: {
      ...COMMON,
      I: '#e0f2fe',
      C: '#38bdf8',
      B: '#0284c7',
      b: '#0369a1',
      W: '#ffffff',
    },
    rows: [
      '......#WW#......',
      '....##ICCI##....',
      '...#IIIIIIII#...',
      '..#IIss##ssII#..',
      '..#IIsCssCsII#..',
      '..#IIssssssII#..',
      '...##CCCCCC##...',
      '..#BBCCCCCCBB#..',
      '.#bB#CCWWCC#Bb#.',
      '.#bB#CWWWWC#Bb#.',
      '..###CCCCCC###..',
      '...#BBBBBBBB#...',
      '..#bBBBBBBBBb#..',
      '..#bb######bb#..',
      '..####....####..',
      '................',
    ],
  },

  // Moros — Moon Reaper (Skull Face, Tattered Purple Cloak, Scythe)
  moros: {
    w: 16,
    h: 16,
    palette: {
      ...COMMON,
      P: '#9333ea',
      p: '#581c87',
      d: '#3b0764',
      B: '#e2e8f0',
      E: '#e879f9',
      M: '#cbd5e1',
    },
    rows: [
      '....#######.###.',
      '...#PPPPPPP#MMM#',
      '..#PP######P##M#',
      '..#P#BBBBBB#P#.#',
      '..#P#B#BB#B#P#..',
      '..#P#BE##EB#P#..',
      '..#p##B##B##p#..',
      '.#ppPPPPPPPPpp#.',
      '.#pP#PPPPPP#Pp#.',
      '#dpP#pEEEEp#Ppd#',
      '#dd##PPPPPP##dd#',
      '.##.#pppppp#.##.',
      '...#ppddddpp#...',
      '..#p#.#dd#.#p#..',
      '..##...##...##..',
      '................',
    ],
  },
};

export const ENEMY_SPRITES: Record<string, PixelSpriteDef> = {
  // Bat — Vampire Bat
  bat: {
    w: 16,
    h: 16,
    palette: {
      ...COMMON,
      P: '#a855f7',
      p: '#6b21a8',
      d: '#3b0764',
      Y: '#fde047',
      W: '#ffffff',
    },
    rows: [
      '................',
      '................',
      '.##...#..#...##.',
      '#PP#.#PPPP#.#PP#',
      '#PPP#PPPPPP#PPP#',
      '#ppppPYPPYPpppp#',
      '#dpp#PWWWWP#ppd#',
      '.#d#.#PPPP#.#d#.',
      '..#...####...#..',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },

  // Spider — Shadow Spider
  spider: {
    w: 16,
    h: 16,
    palette: {
      ...COMMON,
      G: '#84cc16',
      g: '#4d7c0f',
      D: '#1e293b',
      R: '#ef4444',
    },
    rows: [
      '................',
      '..##........##..',
      '.#G#..####..#G#.',
      '#G#..#DDDD#..#G#',
      '...##DDGGDD##...',
      '.##G#DDDDDD#G##.',
      '#G#..#DRRD#..#G#',
      '....##DDDD##....',
      '..##G#R##R#G##..',
      '.#G#..####..#G#.',
      '.##..........##.',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },

  // Skeleton — Bone Warrior
  skeleton: {
    w: 16,
    h: 16,
    palette: {
      ...COMMON,
      B: '#f1f5f9',
      b: '#cbd5e1',
      g: '#64748b',
      R: '#ef4444',
    },
    rows: [
      '.....######.....',
      '....#BBBBBB#....',
      '...#BBBBBBBB#...',
      '...#B#R##R#B#...',
      '...#BBBBBBBB#...',
      '....#b#bb#b#....',
      '.....######.....',
      '..###bBBBBb###..',
      '.#B#.#b##b#.#B#.',
      '.#b#.#BBBB#.#b#.',
      '..#..######..#..',
      '.....#b##b#.....',
      '....#B#..#B#....',
      '....#b#..#b#....',
      '...###....###...',
      '................',
    ],
  },

  // Cultist — Dark Cultist
  cultist: {
    w: 16,
    h: 16,
    palette: {
      ...COMMON,
      P: '#9333ea',
      p: '#581c87',
      G: '#fbbf24',
      E: '#f0abfc',
    },
    rows: [
      '......####......',
      '.....#PPPP#.....',
      '....#PPPPPP#....',
      '...#PP####PP#...',
      '...#P#E##E#P#...',
      '...#P######P#...',
      '..#pPGGGGGGPp#..',
      '.#ppPPPPPPPPpp#.',
      '.#pP#PPGGPP#Pp#.',
      '..##.#PPPP#.##..',
      '....#pPGGPp#....',
      '....#pPPPPp#....',
      '...#ppPPPPpp#...',
      '...#GGGGGGGG#...',
      '...##########...',
      '................',
    ],
  },

  // Zombie — Rotting Undead
  zombie: {
    w: 16,
    h: 16,
    palette: {
      ...COMMON,
      Z: '#4ade80',
      z: '#16a34a',
      R: '#dc2626',
      C: '#475569',
      B: '#78350f',
    },
    rows: [
      '.....######.....',
      '....#ZZZZZZ#....',
      '...#ZZZRRZZZ#...',
      '...#Z#R##R#Z#...',
      '...#ZZZZZZZZ#...',
      '....#z####z#....',
      '.####CCCCCC####.',
      '#ZZZ#CCRRCC#ZZZ#',
      '#zz#.######.#zz#',
      '....#CCCCCC#....',
      '....#BBBBBB#....',
      '....#BB##BB#....',
      '....#z#..#z#....',
      '...##Z#..#Z##...',
      '...####..####...',
      '................',
    ],
  },

  // Wraith — Spectral Ghost
  wraith: {
    w: 16,
    h: 16,
    palette: {
      ...COMMON,
      C: '#38bdf8',
      c: '#0284c7',
      I: '#bae6fd',
      W: '#ffffff',
    },
    rows: [
      '.....######.....',
      '....#CCCCCC#....',
      '...#CCCCCCCC#...',
      '..#CC######CC#..',
      '..#C#W####W#C#..',
      '..#C########C#..',
      '.#cCCCCCCCCCCc#.',
      '#II#CCCCCCCC#II#',
      '#I#.#cCCCCc#.#I#',
      '.#..#cCCCCc#..#.',
      '....#ccIIcc#....',
      '.....#cCCc#.....',
      '......#cc#......',
      '.....#c#..#.....',
      '.....##.........',
      '................',
    ],
  },

  // Gargoyle — Stone Guardian
  gargoyle: {
    w: 16,
    h: 16,
    palette: {
      ...COMMON,
      G: '#94a3b8',
      g: '#64748b',
      d: '#334155',
      Y: '#fbbf24',
    },
    rows: [
      '..#..######..#..',
      '.#d##GGGGGG##d#.',
      '..##G#Y##Y#G##..',
      '.##.#GGGGGG#.##.',
      '#gg##gGGGGg##gg#',
      '#gGG#GGGGGG#GGg#',
      '#dG##gGGGGg##Gd#',
      '.#d#.#GGGG#.#d#.',
      '..#..#g##g#..#..',
      '....#GG##GG#....',
      '....#g#..#g#....',
      '...#dd#..#dd#...',
      '...###....###...',
      '................',
      '................',
      '................',
    ],
  },

  // Demon — Abyssal Demon
  demon: {
    w: 16,
    h: 16,
    palette: {
      ...COMMON,
      R: '#e11d48',
      r: '#9f1239',
      Y: '#fde047',
      O: '#f97316',
    },
    rows: [
      '.##..........##.',
      '#YY#..####..#YY#',
      '.#Y#.#RRRR#.#Y#.',
      '..###R#YY#R###..',
      '.#rR#RRRRRR#Rr#.',
      '#rrR#ROYYOR#Rrr#',
      '#rR##RRRRRR##Rr#',
      '#r#..#RRRR#..#r#',
      '.#...#r##r#...#.',
      '....#RR##RR#....',
      '....#r#..#r#....',
      '...#YY#..#YY#...',
      '...###....###...',
      '................',
      '................',
      '................',
    ],
  },

  // Boss 1: Vampire Lord
  boss_vampire: {
    w: 16,
    h: 16,
    palette: {
      ...COMMON,
      R: '#f43f5e',
      r: '#9f1239',
      D: '#1e1b2e',
      Y: '#fde047',
      P: '#e2e8f0',
    },
    rows: [
      '...#Y#.##.#Y#...',
      '..#YYYyyyyYYY#..',
      '.##R########R##.',
      '#RR#PPPPPPPP#RR#',
      '#RR#P#Y##Y#P#RR#',
      '#rR#P##WW##P#Rr#',
      '#rR##DDDDDD##Rr#',
      '#rRR#DDYYDD#RRr#',
      '#rrR#DDDDDD#Rrr#',
      '#rrR#DD##DD#Rrr#',
      '.#rR#DD##DD#Rr#.',
      '.##.#D#..#D#.##.',
      '....#D#..#D#....',
      '...###....###...',
      '................',
      '................',
    ],
  },

  // Boss 2: Necromancer
  boss_necromancer: {
    w: 16,
    h: 16,
    palette: {
      ...COMMON,
      G: '#22c55e',
      g: '#4ade80',
      P: '#581c87',
      B: '#f1f5f9',
      Y: '#eab308',
    },
    rows: [
      '..#Y#..##..#Y#..',
      '..#YY######YY#..',
      '...#BBBBBBBB#.G.',
      '..#B#g####g#B#gG',
      '..#B########B#.G',
      '.#PPPPGGGGPPPP#Y',
      '#PPPPP#GG#PPPPPY',
      '#PP#PPPPPPPP#PPY',
      '.##.#PPPPPP#.##Y',
      '....#PPggPP#...Y',
      '...#PPPggPPP#..#',
      '..#PPPPPPPPPP#..',
      '..#g#.#PP#.#g#..',
      '..##..####..##..',
      '................',
      '................',
    ],
  },

  // Boss 3: Runic Golem
  boss_golem: {
    w: 16,
    h: 16,
    palette: {
      ...COMMON,
      S: '#94a3b8',
      s: '#64748b',
      d: '#334155',
      O: '#f59e0b',
      Y: '#fde047',
    },
    rows: [
      '....########....',
      '..##SSSSSSSS##..',
      '.#SS#YYYYYY#SS#.',
      '#SSSS######SSSS#',
      '#sSS#OOYYOO#SSs#',
      '#sSS#OYYYYO#SSs#',
      '#dSS#OOYYOO#SSd#',
      '#dSS########SSd#',
      '#ddS#ssssss#Sdd#',
      '.###.#ssss#.###.',
      '....#SS##SS#....',
      '...#sSS##SSs#...',
      '...#dd#..#dd#...',
      '...####..####...',
      '................',
      '................',
    ],
  },

  // Boss 4: Abyssal Dragon
  boss_dragon: {
    w: 16,
    h: 16,
    palette: {
      ...COMMON,
      R: '#dc2626',
      r: '#7f1d1d',
      O: '#f97316',
      Y: '#fde047',
    },
    rows: [
      '.##..#Y##Y#..##.',
      '#RR##RRRRRR##RR#',
      '#RRR#R#YY#R#RRR#',
      '#rRR#RRRRRR#RRr#',
      '#rR##ROOOOR##Rr#',
      '#rR#RROYYORR#Rr#',
      '#r##RROYYORR##r#',
      '.#..#RRRRRR#..#.',
      '....#RR##RR#....',
      '...#RRR##RRR#...',
      '...#YY#..#YY#...',
      '...###....###...',
      '................',
      '................',
      '................',
      '................',
    ],
  },
};

export const WEAPON_SPRITES: Record<string, PixelSpriteDef> = {
  whip: {
    w: 16,
    h: 16,
    palette: { ...COMMON, R: '#f43f5e', r: '#be123c', G: '#fbbf24', B: '#78350f' },
    rows: [
      '.......#####....',
      '.....##RRRRR#...',
      '....#RR####RR#..',
      '...#RR#....#RR#.',
      '...#R#..###.#R#.',
      '...#R#.#RRR#.#R#',
      '....#R##R#R#.#R#',
      '.....###..#R##r#',
      '..........#RRR#.',
      '.....##....###..',
      '....#GG#........',
      '...#GBBG#.......',
      '..#BBBG#........',
      '.#BBB#..........',
      '.###............',
      '................',
    ],
  },
  wand: {
    w: 16,
    h: 16,
    palette: { ...COMMON, C: '#38bdf8', I: '#e0f2fe', P: '#a855f7', G: '#fbbf24', B: '#92400e' },
    rows: [
      '..........#.#...',
      '........##CIC##.',
      '........#CIWIC#.',
      '.......#ICWWWCI#',
      '........#CIWIC#.',
      '........#GGCIC#.',
      '.......#GGP###..',
      '......#BBG#.....',
      '.....#BBB#......',
      '....#BBB#.......',
      '...#BBB#........',
      '..#BBB#.........',
      '.#GGB#..........',
      '.#GG#...........',
      '..##............',
      '................',
    ],
  },
  orbs: {
    w: 16,
    h: 16,
    palette: { ...COMMON, P: '#c084fc', p: '#7e22ce', G: '#fde047', W: '#ffffff' },
    rows: [
      '........#####...',
      '.......#PPPPP#..',
      '......#PPWWPPP#.',
      '......#PPWPPPP#.',
      '......#PPPPPPP#.',
      '.......#pPPPp#..',
      '..#####.#####...',
      '.#GGGGG#........',
      '#GGWWGGG#.......',
      '#GGWGGGG#.......',
      '#GGGGGGG#.......',
      '.#GGGGG#........',
      '..#####.........',
      '................',
      '................',
      '................',
    ],
  },
  axe: {
    w: 16,
    h: 16,
    palette: { ...COMMON, M: '#e2e8f0', m: '#94a3b8', G: '#fbbf24', B: '#78350f' },
    rows: [
      '.....###..###...',
      '....#MMM##MMM#..',
      '...#MMMMGGMMMM#.',
      '...#MMMMBBMMMM#.',
      '...#mmmMBBMmmm#.',
      '....###.BB.###..',
      '.......#BB#.....',
      '.......#BB#.....',
      '.......#BB#.....',
      '.......#BB#.....',
      '.......#BB#.....',
      '.......#GG#.....',
      '.......####.....',
      '................',
      '................',
      '................',
    ],
  },
  aura: {
    w: 16,
    h: 16,
    palette: { ...COMMON, P: '#c084fc', p: '#7e22ce', R: '#f43f5e', W: '#ffffff' },
    rows: [
      '....########....',
      '..##PPPPPPPP##..',
      '.#PP########PP#.',
      '.#P#..####..#P#.',
      '#P#..#RRRR#..#P#',
      '#P#.#RRWWRR#.#P#',
      '#P#.#RWWWWR#.#P#',
      '#P#.#RRWWRR#.#P#',
      '#P#..#RRRR#..#P#',
      '.#P#..####..#P#.',
      '.#PP########PP#.',
      '..##PPPPPPPP##..',
      '....########....',
      '................',
      '................',
      '................',
    ],
  },
  lightning: {
    w: 16,
    h: 16,
    palette: { ...COMMON, Y: '#fde047', O: '#f59e0b', W: '#ffffff' },
    rows: [
      '.......######...',
      '......#YYYYYY#..',
      '.....#YYWWWYY#..',
      '....#YYWWYYY#...',
      '...#YYYYYYY#....',
      '..#YYYYYYYY###..',
      '..######YYYYYY#.',
      '......#YYWWWYY#.',
      '.....#YYWWYYY#..',
      '....#YYYYYYY#...',
      '...#YYYYYY#.....',
      '..#YYYYY#.......',
      '..#YYY#.........',
      '..###...........',
      '................',
      '................',
    ],
  },
  dagger: {
    w: 16,
    h: 16,
    palette: { ...COMMON, C: '#38bdf8', W: '#f8fafc', M: '#94a3b8', G: '#fbbf24', R: '#e11d48' },
    rows: [
      '...........####.',
      '..........#CWWM#',
      '.........#CWWMM#',
      '........#CWWMM#.',
      '.......#CWWMM#..',
      '......#CWWMM#...',
      '....##CWWMM#....',
      '...#GG#WMM#.....',
      '....#GG###......',
      '...#RRGG#.......',
      '..#RRR#G#.......',
      '.#GRR#..........',
      '.###............',
      '................',
      '................',
      '................',
    ],
  },
  fireball: {
    w: 16,
    h: 16,
    palette: { ...COMMON, R: '#dc2626', O: '#f97316', Y: '#fde047', W: '#ffffff' },
    rows: [
      '.........#.#....',
      '.......##ROR#...',
      '.....##ROOOOOR#.',
      '....#ROOYYYYOOR#',
      '...#ROOYYWWYYOR#',
      '..#ROOYYWWWWYYR#',
      '..#ROYYWWWWWWYR#',
      '..#ROYYWWWWWWYR#',
      '...#ROYYWWWWYOR#',
      '...#ROOYYYYYOOR#',
      '....##ROOOOOOR#.',
      '......########..',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  hammer: {
    w: 16,
    h: 16,
    palette: { ...COMMON, G: '#fbbf24', g: '#d97706', M: '#e2e8f0', B: '#78350f' },
    rows: [
      '..############..',
      '.#GGGGGGGGGGGG#.',
      '.#GMMGGGGGGMMG#.',
      '.#GMMMMMMMMMMG#.',
      '.#ggggGGGGgggg#.',
      '..####BBBB####..',
      '.....#BBBB#.....',
      '.....#BBBB#.....',
      '.....#BBBB#.....',
      '.....#BBBB#.....',
      '.....#BBBB#.....',
      '.....#GGGG#.....',
      '.....######.....',
      '................',
      '................',
      '................',
    ],
  },
  scythe: {
    w: 16,
    h: 16,
    palette: { ...COMMON, P: '#c084fc', W: '#f8fafc', M: '#94a3b8', B: '#581c87' },
    rows: [
      '...#########....',
      '.##WWWWWWWWW##..',
      '#WWPPPPPPPPPPW#.',
      '#WPP########BB#.',
      '#WP#.......#BB#.',
      '.##.......#BB#..',
      '.........#BB#...',
      '........#BB#....',
      '.......#BB#.....',
      '......#BB#......',
      '.....#BB#.......',
      '....#BB#........',
      '...#BB#.........',
      '...###..........',
      '................',
      '................',
    ],
  },
  frost: {
    w: 16,
    h: 16,
    palette: { ...COMMON, W: '#ffffff', I: '#bae6fd', C: '#38bdf8', B: '#0284c7' },
    rows: [
      '.......##.......',
      '......#CW#......',
      '..##..#IC#..##..',
      '.#CI#.#WW#.#IC#.',
      '..#IC##WW##CI#..',
      '...#ICWWWWCI#...',
      '.###WWWWWWWW###.',
      '#CIIWWWWWWWWIIW#',
      '.###WWWWWWWW###.',
      '...#ICWWWWCI#...',
      '..#IC##WW##CI#..',
      '.#CI#.#WW#.#IC#.',
      '..##..#CI#..##..',
      '......#WC#......',
      '.......##.......',
      '................',
    ],
  },
};

export const PASSIVE_SPRITES: Record<string, PixelSpriteDef> = {
  boots: {
    w: 16,
    h: 16,
    palette: { ...COMMON, R: '#dc2626', r: '#991b1b', G: '#fde047', W: '#ffffff' },
    rows: [
      '.........####...',
      '.......##WWWW#..',
      '....###RRWWWWW#.',
      '...#RRRRR###WW#.',
      '...#RRRRR#..##..',
      '...#rRRRR#......',
      '...#rRRRR#......',
      '..#RRRRRRR####..',
      '.#RRRRRRRRRRRR#.',
      '.#rRRRRRRRRRRr#.',
      '.#GGGGGGGGGGGG#.',
      '.##############.',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  heart: {
    w: 16,
    h: 16,
    palette: { ...COMMON, R: '#f43f5e', r: '#be123c', W: '#ffffff', G: '#fbbf24' },
    rows: [
      '................',
      '..####....####..',
      '.#RRRR#..#RRRR#.',
      '#RRWWRR##RRRRRR#',
      '#RWWWRRRRRRRRRR#',
      '#RRRRRRRRRRRRrr#',
      '#RRRRRRRRRRRrrr#',
      '.#RRRRRRRRRrrr#.',
      '..#RRRRRRRrrr#..',
      '...#RRRRRrrr#...',
      '....#RRRrrr#....',
      '.....#Rrrr#.....',
      '......#GG#......',
      '.......##.......',
      '................',
      '................',
    ],
  },
  tome: {
    w: 16,
    h: 16,
    palette: { ...COMMON, P: '#7c3aed', p: '#4c1d95', G: '#fbbf24', W: '#f8fafc' },
    rows: [
      '..############..',
      '.#GGPPPPPPPPGG#.',
      '.#GPPPPPPPPPPG#.',
      '.#GPP##GG##PPG#.',
      '.#GP#GGGGGG#PG#.',
      '.#GP#GGWWGG#PG#.',
      '.#GP#GGGGGG#PG#.',
      '.#GPP##GG##PPG#.',
      '.#GPPPPPPPPPPG#.',
      '.#GGppppppppGG#.',
      '.#WWWWWWWWWWWW#.',
      '..############..',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  magnet: {
    w: 16,
    h: 16,
    palette: { ...COMMON, R: '#ef4444', B: '#3b82f6', M: '#e2e8f0', Y: '#fde047' },
    rows: [
      '....########....',
      '..##RRRRBBBB##..',
      '.#RRRRRRRRBBBB#.',
      '.#RRR######BBB#.',
      '#RRR#......#BBB#',
      '#RRR#......#BBB#',
      '#RRR#......#BBB#',
      '#MMM#......#MMM#',
      '#MMM#......#MMM#',
      '.###..Y..Y..###.',
      '.....Y....Y.....',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  gauntlet: {
    w: 16,
    h: 16,
    palette: { ...COMMON, R: '#e11d48', r: '#9f1239', G: '#fbbf24', M: '#cbd5e1' },
    rows: [
      '...##..##..##...',
      '..#MM##MM##MM#..',
      '..#RRRRRRRRRR#..',
      '.#RRRRRRRRRRRR#.',
      '.#RRRGGGGGGrrr#.',
      '.#RRRRRRRRRrrr#.',
      '..#RRRRRRRrrr#..',
      '..#GGGGGGGGGG#..',
      '..#RRRRRRRRRR#..',
      '..#GGGGGGGGGG#..',
      '..############..',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
};

export const UPGRADE_SPRITES: Record<string, PixelSpriteDef> = {
  might: WEAPON_SPRITES.axe,
  vitality: PASSIVE_SPRITES.heart,
  agility: PASSIVE_SPRITES.boots,
  haste: PASSIVE_SPRITES.tome,
  greedMagnet: PASSIVE_SPRITES.magnet,
  recovery: {
    w: 16,
    h: 16,
    palette: { ...COMMON, G: '#4ade80', g: '#16a34a', W: '#ffffff', I: '#bae6fd', B: '#a16207' },
    rows: [
      '......####......',
      '.....#BBBB#.....',
      '......#II#......',
      '.....#IIII#.....',
      '....#IIIIII#....',
      '...#IGGGGGGI#...',
      '..#IGWWGGGGGI#..',
      '..#IGWGGGGggg#..',
      '..#IGGGGGgggg#..',
      '...#GGGGgggg#...',
      '....########....',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
};

export const PICKUP_SPRITES: Record<string, PixelSpriteDef> = {
  xp_blue: {
    w: 12,
    h: 12,
    palette: { ...COMMON, C: '#38bdf8', c: '#0284c7', W: '#e0f2fe' },
    rows: [
      '....####....',
      '...#CWCC#...',
      '..#CWWCCC#..',
      '.#CWWCCCCC#.',
      '.#CCCCCCCC#.',
      '.#cccCCCCC#.',
      '..#cccccc#..',
      '...#cccc#...',
      '....####....',
      '............',
      '............',
      '............',
    ],
  },
  xp_green: {
    w: 12,
    h: 12,
    palette: { ...COMMON, C: '#4ade80', c: '#16a34a', W: '#dcfce7' },
    rows: [
      '....####....',
      '...#CWCC#...',
      '..#CWWCCC#..',
      '.#CWWCCCCC#.',
      '.#CCCCCCCC#.',
      '.#cccCCCCC#.',
      '..#cccccc#..',
      '...#cccc#...',
      '....####....',
      '............',
      '............',
      '............',
    ],
  },
  xp_purple: {
    w: 12,
    h: 12,
    palette: { ...COMMON, C: '#c084fc', c: '#7e22ce', W: '#f3e8ff' },
    rows: [
      '....####....',
      '...#CWCC#...',
      '..#CWWCCC#..',
      '.#CWWCCCCC#.',
      '.#CCCCCCCC#.',
      '.#cccCCCCC#.',
      '..#cccccc#..',
      '...#cccc#...',
      '....####....',
      '............',
      '............',
      '............',
    ],
  },
  heal: {
    w: 14,
    h: 14,
    palette: { ...COMMON, B: '#d97706', b: '#92400e', W: '#fef3c7', G: '#ffffff' },
    rows: [
      '......#####...',
      '....##BBBBB#..',
      '...#BBWWBBBB#.',
      '...#BWWWBBBB#.',
      '...#BBBBBBBb#.',
      '....#BBBBbb#..',
      '...##bbbb##...',
      '..#WW####.....',
      '.#WWW#........',
      '.###..........',
      '..............',
      '..............',
      '..............',
      '..............',
    ],
  },
  magnet: PASSIVE_SPRITES.magnet,
  gold: {
    w: 12,
    h: 12,
    palette: { ...COMMON, Y: '#fde047', G: '#f59e0b', g: '#b45309', W: '#ffffff' },
    rows: [
      '...######...',
      '..#YYYYYY#..',
      '.#YYWGGYYY#.',
      '.#YWWGGGGg#.',
      '.#YWGGGGGg#.',
      '.#YYGGGGGg#.',
      '..#gggggg#..',
      '...######...',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  chest: {
    w: 16,
    h: 16,
    palette: { ...COMMON, G: '#fbbf24', Y: '#fef08a', B: '#92400e', b: '#78350f' },
    rows: [
      '................',
      '..############..',
      '.#GGGGGGGGGGGG#.',
      '.#GBBBBBBBBBBG#.',
      '.#GBBBBBBBBBBG#.',
      '.#GGGGGGGGGGGG#.',
      '.#GGGGYYYYGGGG#.',
      '.#GbbbbYYbbbbG#.',
      '.#GbbbbbbbbbbG#.',
      '.#GbbbbbbbbbbG#.',
      '.#GGGGGGGGGGGG#.',
      '..############..',
      '................',
      '................',
      '................',
      '................',
    ],
  },
};

export const CHARACTER_ICON_BODIES: Record<string, string> = Object.fromEntries(
  Object.entries(CHARACTER_SPRITES).map(([id, sp]) => [id, pixelSpriteToSvgBody(sp)])
);

export const ENEMY_ICON_BODIES: Record<string, string> = Object.fromEntries(
  Object.entries(ENEMY_SPRITES).map(([id, sp]) => [id, pixelSpriteToSvgBody(sp)])
);

export const WEAPON_ICON_BODIES: Record<string, string> = Object.fromEntries(
  Object.entries(WEAPON_SPRITES).map(([id, sp]) => [id, pixelSpriteToSvgBody(sp)])
);

export const PASSIVE_ICON_BODIES: Record<string, string> = Object.fromEntries(
  Object.entries(PASSIVE_SPRITES).map(([id, sp]) => [id, pixelSpriteToSvgBody(sp)])
);

export const UPGRADE_ICON_BODIES: Record<string, string> = Object.fromEntries(
  Object.entries(UPGRADE_SPRITES).map(([id, sp]) => [id, pixelSpriteToSvgBody(sp)])
);

export const PICKUP_ICON_BODIES: Record<string, string> = Object.fromEntries(
  Object.entries(PICKUP_SPRITES).map(([id, sp]) => [id, pixelSpriteToSvgBody(sp)])
);
