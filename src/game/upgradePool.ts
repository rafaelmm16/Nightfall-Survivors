import {
  EVOLVED_WEAPON_MAX_EXTRA_LEVELS,
  getEvolvedWeaponMaxLevel,
  PASSIVES,
  PassiveId,
  WEAPONS,
  WeaponId,
} from "./data";
import { ChestReward, ChestRewardItem, EngineState, UpgradeChoice } from "./types";

export const SECRET_FUSION_RECIPES: Array<{
  id: WeaponId;
  ingredients: [WeaponId, WeaponId];
  desc: string;
}> = [
  {
    id: "thermo_orb",
    ingredients: ["fireball", "frost"],
    desc: "Fusão Secreta: consome Fúria do Inferno e Zero Absoluto (libera 1 slot!).",
  },
  {
    id: "crimson_reap",
    ingredients: ["whip", "scythe"],
    desc: "Fusão Secreta: consome Lâmina Sanguinária e Lua Sangrenta (libera 1 slot!).",
  },
  {
    id: "eclipse_nova",
    ingredients: ["totem", "lightning"],
    desc: "Fusão Secreta: consome Solstício Eterno e Trovão Celestial (libera 1 slot!).",
  },
  {
    id: "soul_vortex",
    ingredients: ["soul_chain", "mirror_blade"],
    desc: "Fusão Secreta: consome Corrente do Abismo e Dança das Mil Lâminas (libera 1 slot!).",
  },
  {
    id: "celestial_lance",
    ingredients: ["nova_pulse", "blood_lance"],
    desc: "Fusão Secreta: consome Supernova Cósmica e Empalador Eterno (libera 1 slot!).",
  },
  {
    id: "solar_eclipse",
    ingredients: ["holy_sword", "ember_fan"],
    desc: "Fusão Secreta: consome Excalibur Radiante e Tempestade Solar (libera 1 slot!).",
  },
  {
    id: "abyssal_storm",
    ingredients: ["void_orb", "storm_javelin"],
    desc: "Fusão Secreta: consome Singularidade Abissal e Lança do Trovão (libera 1 slot!).",
  },
  {
    id: "apocalypse_beam",
    ingredients: ["grimoire_beam", "prism_turret"],
    desc: "Fusão Secreta: consome Olho da Perdição e Caleidoscópio Estelar (libera 1 slot!).",
  },
  {
    id: "blood_saw",
    ingredients: ["sawblade", "gravity_bell"],
    desc: "Fusão Secreta: consome Moedor Sanguinário e Réquiem Abissal (libera 1 slot!).",
  },
  {
    id: "chrono_eclipse",
    ingredients: ["lunar_disc", "plague_flask"],
    desc: "Fusão Secreta: consome Eclipse Perpétuo e Peste Carmesim (libera 1 slot!).",
  },
  {
    id: "astral_tempest",
    ingredients: ["starfall", "thunder_bell"],
    desc: "Fusão Secreta: consome Constelação Ruinosa e Campana da Tempestade (libera 1 slot!).",
  },
  {
    id: "glacial_reaper",
    ingredients: ["frost_scythe", "boomerang"],
    desc: "Fusão Secreta: consome Ceifadora do Inverno e Espada Celestial (libera 1 slot!).",
  },
];

export function buildUpgradePool(
  eng: EngineState,
  unlockedWeapons: WeaponId[],
): UpgradeChoice[] {
  const p = eng.player;
  if (!p) return [];
  const pool: UpgradeChoice[] = [];
  const weaponCount = Object.keys(p.weapons).length;
  const passiveCount = Object.keys(p.passives).length;
  const banished = eng.banishedIds || [];

  for (const [id, def] of Object.entries(WEAPONS) as Array<
    [WeaponId, (typeof WEAPONS)[WeaponId]]
  >) {
    const owned = p.weapons[id];
    if (banished.includes(`weapon:${id}`) || (def.fusionOnly && !owned)) continue;
    if (owned) {
      if (owned.level < def.maxLevel) {
        pool.push({
          kind: "weapon",
          id,
          nextLevel: owned.level + 1,
          isNew: false,
          name: def.name,
          icon: def.icon,
          desc: def.levelDesc[owned.level] || def.description,
        });
      } else if (
        !owned.evolved &&
        (p.passives[def.evolution.passive] || 0) > 0
      ) {
        pool.push({
          kind: "weapon",
          id,
          nextLevel: def.maxLevel,
          isNew: false,
          isEvolution: true,
          name: def.evolution.name,
          icon: def.evolution.icon,
          desc: def.evolution.description,
        });
      } else if (owned.evolved) {
        const evoCap = getEvolvedWeaponMaxLevel(id);
        if (owned.level < evoCap) {
          const nextExtra = owned.level + 1 - def.maxLevel;
          pool.push({
            kind: "weapon",
            id,
            nextLevel: owned.level + 1,
            isNew: false,
            name: def.evolution.name,
            icon: def.evolution.icon,
            desc: `Maestria Evoluída (+${nextExtra}/${EVOLVED_WEAPON_MAX_EXTRA_LEVELS}): +18% dano, -4% recarga (+1 projétil em +3/+6 e +15% área em +6).`,
          });
        }
      } else if (eng.mode === "infinite") {
        pool.push({
          kind: "weapon",
          id,
          nextLevel: owned.level + 1,
          isNew: false,
          name: def.name,
          icon: def.icon,
          desc: "+18% de dano e -4% recarga (Escala Infinita).",
        });
      }
    } else if (weaponCount < 6 && unlockedWeapons.includes(id)) {
      pool.push({
        kind: "weapon",
        id,
        nextLevel: 1,
        isNew: true,
        name: def.name,
        icon: def.icon,
        desc: def.description,
      });
    }
  }

  for (const [id, def] of Object.entries(PASSIVES) as Array<
    [PassiveId, (typeof PASSIVES)[PassiveId]]
  >) {
    if (banished.includes(`passive:${id}`)) continue;
    const lvl = p.passives[id] || 0;
    if (lvl > 0) {
      if (lvl < def.maxLevel || eng.mode === "infinite") {
        pool.push({
          kind: "passive",
          id,
          nextLevel: lvl + 1,
          isNew: false,
          name: def.name,
          icon: def.icon,
          desc:
            lvl >= def.maxLevel
              ? `${def.description} (Nível Infinito)`
              : def.description,
        });
      }
    } else if (passiveCount < 6) {
      pool.push({
        kind: "passive",
        id,
        nextLevel: 1,
        isNew: true,
        name: def.name,
        icon: def.icon,
        desc: def.description,
      });
    }
  }

  for (const recipe of SECRET_FUSION_RECIPES) {
    if (banished.includes(`weapon:${recipe.id}`)) continue;
    const [wA, wB] = recipe.ingredients;
    if (p.weapons[wA]?.evolved && p.weapons[wB]?.evolved && !p.weapons[recipe.id]) {
      const fDef = WEAPONS[recipe.id];
      pool.push({
        kind: "weapon",
        id: recipe.id,
        nextLevel: 8,
        isNew: false,
        isEvolution: true,
        fusionConsume: [wA, wB],
        name: fDef.name,
        icon: fDef.icon,
        desc: recipe.desc,
      });
    }
  }

  return pool;
}

export function pickBestAutoUpgradeIndex(choices: UpgradeChoice[]): number {
  if (choices.length === 0) return 0;
  let bestIdx = 0;
  let bestScore = -1;
  for (let i = 0; i < choices.length; i++) {
    const c = choices[i];
    let score = 1;
    if (c.fusionConsume) {
      score = 100;
    } else if (c.isEvolution) {
      score = 80;
    } else if (!c.isNew) {
      const maxLvl =
        c.kind === "weapon"
          ? WEAPONS[c.id as WeaponId].maxLevel
          : PASSIVES[c.id as PassiveId].maxLevel;
      score = c.nextLevel <= maxLvl ? 50 : 25;
    }
    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export function pickRandomUpgradeIndex(choices: UpgradeChoice[], rng: () => number = Math.random): number {
  if (choices.length <= 1) return 0;
  return Math.min(choices.length - 1, Math.max(0, Math.floor(rng() * choices.length)));
}

export function buildChestReward(
  eng: EngineState,
  unlockedWeapons: WeaponId[],
  diffGoldMult: number,
): ChestReward {
  const chestRoll = Math.random();
  const tier: 1 | 3 | 5 = chestRoll < 0.1 ? 5 : chestRoll < 0.35 ? 3 : 1;
  const goldMultTier = tier === 5 ? 3 : tier === 3 ? 2 : 1;
  const goldBonus = Math.max(50, Math.round(50 * goldMultTier * diffGoldMult));
  const healBonus = (eng.curses || []).includes("no_heal") ? 0 : 40;

  const pool = buildUpgradePool(eng, unlockedWeapons).filter((c) => !c.isNew);
  const evolutions = pool.filter((c) => c.isEvolution);
  const normals = pool.filter((c) => !c.isEvolution).sort(() => Math.random() - 0.5);
  const candidates = [...evolutions, ...normals];

  // Respect 6-slot caps and avoid upgrading weapons consumed by a fusion in the same chest
  const p = eng.player;
  let weaponSlots = p ? Object.keys(p.weapons).length : 0;
  let passiveSlots = p ? Object.keys(p.passives).length : 0;
  const consumedIngredients = new Set<WeaponId>();
  const ordered: UpgradeChoice[] = [];

  for (const c of candidates) {
    if (ordered.length >= tier) break;
    if (c.kind === "weapon" && consumedIngredients.has(c.id as WeaponId)) continue;
    if (c.fusionConsume) {
      if (c.fusionConsume.some((ing) => consumedIngredients.has(ing))) continue;
      for (const ing of c.fusionConsume) consumedIngredients.add(ing);
      weaponSlots = Math.max(1, weaponSlots - (c.fusionConsume.length - 1));
    } else if (c.isNew) {
      if (c.kind === "weapon") {
        if (weaponSlots >= 6) continue;
        weaponSlots++;
      } else {
        if (passiveSlots >= 6) continue;
        passiveSlots++;
      }
    }
    ordered.push(c);
  }

  const items: ChestRewardItem[] = ordered.map((c) => ({
    title: c.isEvolution ? c.name : `${c.name} (Nv ${c.nextLevel})`,
    subtitle: c.isEvolution ? `Evolução desbloqueada! ${c.desc}` : c.desc,
    icon: c.icon,
    isEvolution: !!c.isEvolution,
    kind: c.kind,
    itemId: c.id,
    fusionConsume: c.fusionConsume,
  }));

  if (items.length === 0) {
    return {
      tier: 1,
      title: "Tesouro da Madrugada",
      subtitle: "Todas as armas e passivos já estão no nível máximo!",
      icon: "👑",
      isEvolution: false,
      gold: goldBonus,
      heal: healBonus,
      items: [],
    };
  }

  const lead = items[0];
  return {
    tier,
    title: items.length > 1 ? `Baú com ${items.length} Power-Ups!` : lead.title,
    subtitle:
      items.length > 1
        ? "Você recebeu múltiplas melhorias de uma só vez:"
        : lead.subtitle,
    icon: tier === 5 ? "👑" : tier === 3 ? "💎" : lead.icon,
    isEvolution: items.some((it) => it.isEvolution),
    gold: goldBonus,
    heal: healBonus,
    items,
  };
}
