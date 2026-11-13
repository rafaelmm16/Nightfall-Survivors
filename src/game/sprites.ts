import { CharacterDef, EnemyTypeDef } from './data';

const enemySpriteCache = new Map<string, HTMLCanvasElement>();
const playerSpriteCache = new Map<string, HTMLCanvasElement>();

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

export function getPlayerSprite(charDef: CharacterDef): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const cached = playerSpriteCache.get(charDef.id);
  if (cached) return cached;

  const [c, ctx] = makeCanvas(56, 56);
  if (!ctx) return null;
  ctx.translate(28, 28);

  // Flowing cloak
  ctx.fillStyle = '#1e1b2e';
  ctx.beginPath();
  ctx.moveTo(-12, -2);
  ctx.lineTo(-16, 16);
  ctx.lineTo(14, 16);
  ctx.lineTo(12, -2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = charDef.color;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Armored torso
  ctx.fillStyle = charDef.color;
  ctx.beginPath();
  ctx.roundRect(-10, -4, 20, 17, 5);
  ctx.fill();
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Pauldrons
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.arc(-11, -1, 5.5, 0, Math.PI * 2);
  ctx.arc(11, -1, 5.5, 0, Math.PI * 2);
  ctx.fill();

  // Hood / Helm
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(0, -10, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Hood peak / crest
  ctx.fillStyle = charDef.color;
  ctx.beginPath();
  ctx.moveTo(-8, -14);
  ctx.lineTo(0, -23);
  ctx.lineTo(8, -14);
  ctx.closePath();
  ctx.fill();

  // Visor & glowing eyes
  ctx.fillStyle = '#090710';
  ctx.fillRect(-6, -12, 12, 5);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(-4, -10.5, 3, 2.5);
  ctx.fillRect(2, -10.5, 3, 2.5);

  playerSpriteCache.set(charDef.id, c);
  return c;
}

export function getEnemySprite(typeDef: EnemyTypeDef): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const cached = enemySpriteCache.get(typeDef.id);
  if (cached) return cached;

  const dim = typeDef.isBoss ? 104 : 60;
  const [c, ctx] = makeCanvas(dim, dim);
  if (!ctx) return null;

  ctx.translate(dim / 2, dim / 2);
  const r = typeDef.radius;

  switch (typeDef.id) {
    case 'bat': {
      // Serrated bat wings
      ctx.fillStyle = '#4c1d95';
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.quadraticCurveTo(-14, -18, -24, -4);
      ctx.lineTo(-16, 4);
      ctx.lineTo(-9, 2);
      ctx.lineTo(0, 6);
      ctx.lineTo(9, 2);
      ctx.lineTo(16, 4);
      ctx.lineTo(24, -4);
      ctx.quadraticCurveTo(14, -18, 0, -2);
      ctx.fill();
      ctx.stroke();
      // Body & ears
      ctx.fillStyle = '#2e1065';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-6, -5);
      ctx.lineTo(-8, -13);
      ctx.lineTo(-2, -7);
      ctx.moveTo(6, -5);
      ctx.lineTo(8, -13);
      ctx.lineTo(2, -7);
      ctx.fill();
      // Glowing eyes & fangs
      ctx.fillStyle = typeDef.eyeColor;
      ctx.fillRect(-4, -2, 2.5, 2.5);
      ctx.fillRect(1.5, -2, 2.5, 2.5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-2.5, 3, 1.5, 2.5);
      ctx.fillRect(1, 3, 1.5, 2.5);
      break;
    }

    case 'spider': {
      // 8 articulated legs
      ctx.strokeStyle = '#365314';
      ctx.lineWidth = 2.2;
      for (const side of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const yOff = -5 + i * 3.5;
          ctx.beginPath();
          ctx.moveTo(side * 4, yOff);
          ctx.lineTo(side * 14, yOff - 5 + i * 2);
          ctx.lineTo(side * 20, yOff + 4 + i * 2);
          ctx.stroke();
        }
      }
      // Abdomen
      ctx.fillStyle = '#1a2e05';
      ctx.strokeStyle = '#84cc16';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 4, 9, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Venom markings
      ctx.fillStyle = '#84cc16';
      ctx.beginPath();
      ctx.arc(0, 5, 3, 0, Math.PI * 2);
      ctx.fill();
      // Head & 4 eyes
      ctx.fillStyle = '#365314';
      ctx.beginPath();
      ctx.arc(0, -6, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = typeDef.eyeColor;
      ctx.fillRect(-4, -9, 2, 2);
      ctx.fillRect(2, -9, 2, 2);
      ctx.fillRect(-2, -7, 1.5, 1.5);
      ctx.fillRect(0.5, -7, 1.5, 1.5);
      break;
    }

    case 'skeleton': {
      // Ribcage torso
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(-8, 1, 16, 13, 4);
      ctx.fill();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, 4);
      ctx.lineTo(6, 4);
      ctx.moveTo(-5, 8);
      ctx.lineTo(5, 8);
      ctx.moveTo(0, 2);
      ctx.lineTo(0, 12);
      ctx.stroke();
      // Skull
      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath();
      ctx.arc(0, -7, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-5, -2, 10, 5);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      // Eye sockets + red pupils
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-3.5, -7, 2.5, 0, Math.PI * 2);
      ctx.arc(3.5, -7, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = typeDef.eyeColor;
      ctx.fillRect(-4, -7.5, 1.8, 1.8);
      ctx.fillRect(2.5, -7.5, 1.8, 1.8);
      break;
    }

    case 'cultist': {
      // Arcane robe
      ctx.fillStyle = '#4c1d95';
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-10, -2);
      ctx.lineTo(-14, 15);
      ctx.lineTo(14, 15);
      ctx.lineTo(10, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Hood
      ctx.fillStyle = '#2e1065';
      ctx.beginPath();
      ctx.moveTo(-9, -4);
      ctx.lineTo(0, -19);
      ctx.lineTo(9, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Shadowed face + eyes
      ctx.fillStyle = '#090710';
      ctx.beginPath();
      ctx.arc(0, -7, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = typeDef.eyeColor;
      ctx.fillRect(-3.5, -8, 2.5, 2);
      ctx.fillRect(1, -8, 2.5, 2);
      // Staff orb
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(13, 14);
      ctx.lineTo(13, -10);
      ctx.stroke();
      ctx.fillStyle = '#e879f9';
      ctx.beginPath();
      ctx.arc(13, -12, 4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'zombie': {
      // Hunched tattered coat
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(-12, -2, 24, 17, 5);
      ctx.fill();
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Outstretched zombie arms
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(8, 0, 10, 4);
      ctx.fillRect(-17, 2, 8, 4);
      // Decayed head
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.arc(0, -8, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // Glowing red eyes & stitched mouth
      ctx.fillStyle = typeDef.eyeColor;
      ctx.fillRect(-4.5, -10, 3, 2.5);
      ctx.fillRect(1.5, -10, 3, 2.5);
      ctx.strokeStyle = '#052e16';
      ctx.beginPath();
      ctx.moveTo(-4, -4);
      ctx.lineTo(4, -4);
      ctx.stroke();
      break;
    }

    case 'wraith': {
      // Wispy spectral cloak
      ctx.fillStyle = 'rgba(14, 116, 144, 0.88)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.quadraticCurveTo(15, -6, 13, 12);
      ctx.lineTo(6, 7);
      ctx.lineTo(0, 16);
      ctx.lineTo(-6, 7);
      ctx.lineTo(-13, 12);
      ctx.quadraticCurveTo(-15, -6, 0, -18);
      ctx.fill();
      ctx.stroke();
      // Hollow face
      ctx.fillStyle = '#082f49';
      ctx.beginPath();
      ctx.arc(0, -7, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = typeDef.eyeColor;
      ctx.beginPath();
      ctx.arc(-2.5, -7.5, 1.8, 0, Math.PI * 2);
      ctx.arc(2.5, -7.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'gargoyle': {
      // Stone wings
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-8, -4);
      ctx.lineTo(-24, -14);
      ctx.lineTo(-19, 5);
      ctx.lineTo(-8, 4);
      ctx.moveTo(8, -4);
      ctx.lineTo(24, -14);
      ctx.lineTo(19, 5);
      ctx.lineTo(8, 4);
      ctx.fill();
      ctx.stroke();
      // Heavy granite body
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.roundRect(-12, -6, 24, 21, 5);
      ctx.fill();
      ctx.stroke();
      // Horned head
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.arc(0, -10, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-7, -15);
      ctx.lineTo(-13, -23);
      ctx.lineTo(-3, -17);
      ctx.moveTo(7, -15);
      ctx.lineTo(13, -23);
      ctx.lineTo(3, -17);
      ctx.fill();
      // Amber rune eyes
      ctx.fillStyle = typeDef.eyeColor;
      ctx.fillRect(-4.5, -11, 3, 2.5);
      ctx.fillRect(1.5, -11, 3, 2.5);
      break;
    }

    case 'demon': {
      // Fiend wings
      ctx.fillStyle = '#7c2d12';
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-6, -2);
      ctx.lineTo(-22, -16);
      ctx.lineTo(-18, 6);
      ctx.lineTo(-6, 5);
      ctx.moveTo(6, -2);
      ctx.lineTo(22, -16);
      ctx.lineTo(18, 6);
      ctx.lineTo(6, 5);
      ctx.fill();
      ctx.stroke();
      // Muscular crimson torso
      ctx.fillStyle = '#9a3412';
      ctx.beginPath();
      ctx.roundRect(-11, -4, 22, 18, 5);
      ctx.fill();
      ctx.stroke();
      // Horned head
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(0, -10, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(-6, -15);
      ctx.lineTo(-12, -25);
      ctx.lineTo(-2, -17);
      ctx.moveTo(6, -15);
      ctx.lineTo(12, -25);
      ctx.lineTo(2, -17);
      ctx.fill();
      ctx.fillStyle = typeDef.eyeColor;
      ctx.fillRect(-4.5, -11, 3, 2.5);
      ctx.fillRect(1.5, -11, 3, 2.5);
      break;
    }

    case 'boss_vampire': {
      // High-collared aristocratic vampire cape
      ctx.fillStyle = '#4c0519';
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-18, -26);
      ctx.lineTo(-32, 26);
      ctx.lineTo(32, 26);
      ctx.lineTo(18, -26);
      ctx.lineTo(8, -12);
      ctx.lineTo(-8, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Aristocratic vest & ruby brooch
      ctx.fillStyle = '#1e1b2e';
      ctx.beginPath();
      ctx.roundRect(-14, -8, 28, 30, 6);
      ctx.fill();
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(0, -1, 4.5, 0, Math.PI * 2);
      ctx.fill();
      // Pale face & silver hair
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(0, -18, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(-12, -20);
      ctx.lineTo(0, -33);
      ctx.lineTo(12, -20);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = typeDef.eyeColor;
      ctx.fillRect(-6, -20, 4, 3);
      ctx.fillRect(2, -20, 4, 3);
      break;
    }

    case 'boss_necromancer': {
      // Tattered lich mantle
      ctx.fillStyle = '#2e1065';
      ctx.strokeStyle = '#8b5cf6';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-16, -12);
      ctx.lineTo(-28, 28);
      ctx.lineTo(-10, 21);
      ctx.lineTo(0, 30);
      ctx.lineTo(10, 21);
      ctx.lineTo(28, 28);
      ctx.lineTo(16, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Lich skull & horned crown
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(0, -16, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(-12, -24);
      ctx.lineTo(-16, -37);
      ctx.lineTo(-5, -28);
      ctx.lineTo(0, -38);
      ctx.lineTo(5, -28);
      ctx.lineTo(16, -37);
      ctx.lineTo(12, -24);
      ctx.closePath();
      ctx.fill();
      // Cyan soul eyes
      ctx.fillStyle = '#090710';
      ctx.beginPath();
      ctx.arc(-5, -16, 3.8, 0, Math.PI * 2);
      ctx.arc(5, -16, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = typeDef.eyeColor;
      ctx.beginPath();
      ctx.arc(-5, -16, 2, 0, Math.PI * 2);
      ctx.arc(5, -16, 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'boss_golem': {
      // Massive bone-and-obsidian colossus
      ctx.fillStyle = '#451a03';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-28, -14, 56, 42, 10);
      ctx.fill();
      ctx.stroke();
      // Shoulder bone plates
      ctx.fillStyle = '#e7e5e4';
      ctx.beginPath();
      ctx.arc(-25, -10, 12, 0, Math.PI * 2);
      ctx.arc(25, -10, 12, 0, Math.PI * 2);
      ctx.fill();
      // Magma chest cracks
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-10, -4);
      ctx.lineTo(0, 8);
      ctx.lineTo(12, -2);
      ctx.moveTo(0, 8);
      ctx.lineTo(-3, 22);
      ctx.stroke();
      // Horned skull helm
      ctx.fillStyle = '#d6d3d1';
      ctx.beginPath();
      ctx.arc(0, -22, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = typeDef.eyeColor;
      ctx.fillRect(-7, -24, 5, 4);
      ctx.fillRect(2, -24, 5, 4);
      break;
    }

    case 'boss_dragon': {
      // Sweeping ash-dragon wings
      ctx.fillStyle = '#450a0a';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-10, -6);
      ctx.lineTo(-46, -28);
      ctx.lineTo(-38, 12);
      ctx.lineTo(-12, 12);
      ctx.moveTo(10, -6);
      ctx.lineTo(46, -28);
      ctx.lineTo(38, 12);
      ctx.lineTo(12, 12);
      ctx.fill();
      ctx.stroke();
      // Scaled body & ember chest
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.ellipse(0, 4, 20, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.ellipse(0, 6, 10, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      // Dragon head & horns
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.arc(0, -22, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(-9, -30);
      ctx.lineTo(-20, -44);
      ctx.lineTo(-4, -34);
      ctx.moveTo(9, -30);
      ctx.lineTo(20, -44);
      ctx.lineTo(4, -34);
      ctx.fill();
      ctx.fillStyle = typeDef.eyeColor;
      ctx.fillRect(-7, -24, 5, 3.5);
      ctx.fillRect(2, -24, 5, 3.5);
      break;
    }

    default: {
      ctx.fillStyle = typeDef.color;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  enemySpriteCache.set(typeDef.id, c);
  return c;
}

