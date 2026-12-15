'use client';

import { useMemo, useState } from 'react';
import { Award, Check, Clock, Dices, Download, Flame, Gift, Sparkles, Upload } from 'lucide-react';
import { ACHIEVEMENTS, AchievementCategory, AchievementTier, DailyChallengeDef } from '@/game/data';
import {
  DAILY_BONUS_GOLD,
  DAILY_STREAK_REWARDS,
  DailyProgress,
  formatMissionValue,
  getAchievementValue,
  MetaProgress,
} from '@/game/types';
import { GameIcon } from '../GameIcon';
import { ChallengeKindIcon } from '../UiGlyph';

interface DailyTabProps {
  todayKey: string;
  dailyChallenges: DailyChallengeDef[];
  dailyState: DailyProgress;
  meta: MetaProgress;
  onClaimDaily: (id: string) => void;
  onClaimDailyBonus?: () => void;
  onClaimDailyStreak?: () => void;
  onRerollDaily?: (id: string) => void;
  onClaimAchievement: (id: string) => void;
  onClaimAllRewards?: () => void;
  onExportSave: () => void;
  onImportSave: () => void;
}

const CATEGORY_LABELS: Record<'all' | 'ready' | AchievementCategory, string> = {
  all: 'Todas',
  ready: 'Prontas',
  combat: 'Combate',
  survival: 'Sobrevivência',
  arsenal: 'Arsenal',
  mastery: 'Maestria',
};

const TIER_LABELS: Record<AchievementTier, string> = {
  bronze: 'Bronze',
  silver: 'Prata',
  gold: 'Ouro',
  mythic: 'Mítico',
};

const DAILY_TIER_LABELS: Record<'common' | 'rare' | 'epic', string> = {
  common: 'Padrão',
  rare: 'Rara',
  epic: 'Épica',
};

function getHunterRank(claimedCount: number, total: number): { title: string; nextAt: number } {
  if (claimedCount >= total) return { title: 'Lenda do Eclipse', nextAt: total };
  if (claimedCount >= 18) return { title: 'Inquisidor da Noite', nextAt: total };
  if (claimedCount >= 12) return { title: 'Veterano Sombrio', nextAt: 18 };
  if (claimedCount >= 6) return { title: 'Caçador Juramentado', nextAt: 12 };
  if (claimedCount >= 2) return { title: 'Sentinela do Crepúsculo', nextAt: 6 };
  return { title: 'Aprendiz da Madrugada', nextAt: 2 };
}

function getResetCountdownText(): string {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diffMin = Math.max(1, Math.floor((midnight.getTime() - now.getTime()) / 60000));
  const h = Math.floor(diffMin / 60);
  const m = diffMin % 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
}

export function DailyTab({
  todayKey,
  dailyChallenges,
  dailyState,
  meta,
  onClaimDaily,
  onClaimDailyBonus,
  onClaimDailyStreak,
  onRerollDaily,
  onClaimAchievement,
  onClaimAllRewards,
  onExportSave,
  onImportSave,
}: DailyTabProps) {
  const [achFilter, setAchFilter] = useState<'all' | 'ready' | AchievementCategory>('all');

  const achClaimed = useMemo(() => meta.achievements?.claimed ?? [], [meta.achievements?.claimed]);
  const rerollsLeft = Math.max(0, 1 - (dailyState.rerollsUsed ?? 0));

  const dailyCompletedCount = useMemo(
    () =>
      dailyChallenges.filter(
        (ch) => dailyState.claimed.includes(ch.id) || (dailyState.progress[ch.id] || 0) >= ch.target
      ).length,
    [dailyChallenges, dailyState]
  );

  const allDailyDone = dailyChallenges.length > 0 && dailyCompletedCount >= dailyChallenges.length;
  const dailyBonusReady = allDailyDone && !dailyState.bonusClaimed;

  // Total claimable gold across Daily + Bonus + Achievements
  const claimableSummary = useMemo(() => {
    let count = 0;
    let gold = 0;
    for (const ch of dailyChallenges) {
      if (!dailyState.claimed.includes(ch.id) && (dailyState.progress[ch.id] || 0) >= ch.target) {
        count++;
        gold += ch.rewardGold;
      }
    }
    if (dailyBonusReady) {
      count++;
      gold += DAILY_BONUS_GOLD;
    }
    for (const ach of ACHIEVEMENTS) {
      if (!achClaimed.includes(ach.id) && getAchievementValue(ach, meta) >= ach.target) {
        count++;
        gold += ach.rewardGold;
      }
    }
    return { count, gold };
  }, [achClaimed, dailyBonusReady, dailyChallenges, dailyState, meta]);

  const enrichedAchievements = useMemo(() => {
    return ACHIEVEMENTS.map((ach) => {
      const raw = getAchievementValue(ach, meta);
      const prog = Math.min(ach.target, Math.floor(raw));
      const done = prog >= ach.target;
      const claimed = achClaimed.includes(ach.id);
      const pct = Math.min(100, (prog / ach.target) * 100);
      // Sort priority: 0 = Ready to claim, 1 = In progress (desc pct), 2 = Claimed
      const sortBucket = done && !claimed ? 0 : !claimed ? 1 : 2;
      return { ach, prog, done, claimed, pct, sortBucket };
    }).sort((a, b) => {
      if (a.sortBucket !== b.sortBucket) return a.sortBucket - b.sortBucket;
      if (a.sortBucket === 1 && b.pct !== a.pct) return b.pct - a.pct;
      return 0;
    });
  }, [achClaimed, meta]);

  const readyAchCount = useMemo(
    () => enrichedAchievements.filter((item) => item.done && !item.claimed).length,
    [enrichedAchievements]
  );

  const filteredAchievements = useMemo(() => {
    if (achFilter === 'all') return enrichedAchievements;
    if (achFilter === 'ready') return enrichedAchievements.filter((i) => i.done && !i.claimed);
    return enrichedAchievements.filter((i) => i.ach.category === achFilter);
  }, [achFilter, enrichedAchievements]);

  const totalClaimedAch = achClaimed.length;
  const hunterRank = getHunterRank(totalClaimedAch, ACHIEVEMENTS.length);
  const rankPct = Math.min(100, Math.round((totalClaimedAch / ACHIEVEMENTS.length) * 100));
  const resetCountdown = getResetCountdownText();

  const streakClaimedToday = dailyState.streakClaimedDate === todayKey;
  const currentStreak = dailyState.streakCount ?? 0;
  const nextStreakDay = streakClaimedToday ? currentStreak : currentStreak >= 7 ? 1 : currentStreak + 1;
  const nextStreakGold = DAILY_STREAK_REWARDS[Math.min(DAILY_STREAK_REWARDS.length - 1, Math.max(0, nextStreakDay - 1))];

  return (
    <div className="mm-panel-scroll">
      {/* 7-DAY LOGIN STREAK TRACK */}
      {onClaimDailyStreak && (
        <div className="nf-streak-card">
          <div className="nf-streak-head">
            <div className="nf-streak-title">
              <Flame size={15} />
              <span>Sequência Diária</span>
              <span className="nf-streak-pill">{currentStreak}/7 dias</span>
            </div>
            <button
              type="button"
              className={`shop-buy-btn ${streakClaimedToday ? 'owned' : ''}`}
              disabled={streakClaimedToday}
              onClick={onClaimDailyStreak}
              style={{ width: 'auto', minWidth: 132 }}
            >
              {streakClaimedToday ? 'Resgatado Hoje' : `Resgatar +${nextStreakGold} 🪙`}
            </button>
          </div>
          <div className="nf-streak-track">
            {DAILY_STREAK_REWARDS.map((gold, idx) => {
              const dayNum = idx + 1;
              const isPast = streakClaimedToday ? dayNum <= currentStreak : dayNum < nextStreakDay;
              const isToday = !streakClaimedToday && dayNum === nextStreakDay;
              return (
                <div
                  key={dayNum}
                  className={`nf-streak-node ${isPast ? 'done' : ''} ${isToday ? 'ready' : ''} ${dayNum === 7 ? 'jackpot' : ''}`}
                >
                  <span className="nf-streak-day">D{dayNum}</span>
                  <strong>{isPast ? <Check size={12} /> : `+${gold}`}</strong>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TOP HUNTER RANK & CLAIM-ALL BAR */}
      <div className="missions-hero-banner">
        <div className="missions-rank-block">
          <div className="missions-rank-emblem">
            <Award size={22} />
          </div>
          <div className="missions-rank-info">
            <div className="missions-rank-top">
              <span className="missions-rank-eyebrow">PATENTE DO CAÇADOR</span>
              <strong>{hunterRank.title}</strong>
            </div>
            <div className="missions-rank-bar">
              <div className="missions-rank-fill" style={{ width: `${rankPct}%` }} />
            </div>
            <div className="missions-rank-meta">
              <span>
                Conquistas: <strong>{totalClaimedAch} / {ACHIEVEMENTS.length}</strong> ({rankPct}%)
              </span>
              <span>
                Diárias hoje: <strong>{dailyCompletedCount} / {dailyChallenges.length}</strong>
              </span>
            </div>
          </div>
        </div>

        <div className="missions-hero-actions">
          {onClaimAllRewards && claimableSummary.count > 0 ? (
            <button
              type="button"
              className="shop-buy-btn can-buy missions-claim-all-btn"
              onClick={onClaimAllRewards}
            >
              <Sparkles size={14} />
              <span>
                RESGATAR TUDO ({claimableSummary.count}) · +{claimableSummary.gold.toLocaleString('pt-BR')}
              </span>
              <GameIcon kind="pickup" id="gold" size={13} />
            </button>
          ) : (
            <div className="missions-reset-pill" title="Horário de renovação das missões diárias">
              <Clock size={13} />
              <span>Renova em {resetCountdown}</span>
            </div>
          )}
        </div>
      </div>

      {/* SECTION 1: DAILY BOUNTIES + BONUS CHEST */}
      <div className="mm-panel-header">
        <div>
          <h2>Contratos Diários ({todayKey})</h2>
          <p>
            Complete os 3 contratos do dia para abrir o <strong>Baú Diário Bônus (+{DAILY_BONUS_GOLD} Ouro)</strong>.
          </p>
        </div>
        <div className="mm-shop-actions">
          <span className="missions-reroll-chip">
            <Dices size={12} />
            Trocas hoje: <strong>{rerollsLeft}/1</strong>
          </span>
        </div>
      </div>

      <div className="nf-daily-grid">
        {dailyChallenges.map((ch) => {
          const prog = Math.min(ch.target, Math.floor(dailyState.progress[ch.id] || 0));
          const done = prog >= ch.target;
          const claimed = dailyState.claimed.includes(ch.id);
          const pct = Math.min(100, (prog / ch.target) * 100);
          const tier = ch.tier ?? 'common';
          const canReroll = Boolean(onRerollDaily) && rerollsLeft > 0 && !claimed && !done;

          return (
            <div
              key={ch.id}
              className={`nf-daily-bounty tier-${tier} ${done ? 'done' : ''} ${claimed ? 'claimed' : ''}`}
            >
              <div className="nf-bounty-top">
                <span className={`nf-tier-tag tier-${tier}`}>{DAILY_TIER_LABELS[tier]}</span>
                <div className="nf-bounty-top-right">
                  <span className="nf-reward-chip">
                    <GameIcon kind="pickup" id="gold" size={12} />+{ch.rewardGold}
                  </span>
                  {canReroll && (
                    <button
                      type="button"
                      className="nf-reroll-mini-btn"
                      onClick={() => onRerollDaily?.(ch.id)}
                      title="Trocar esta missão por outro contrato diário (1× por dia)"
                    >
                      <Dices size={12} />
                      <span>Trocar</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="nf-daily-title">
                <ChallengeKindIcon kind={ch.kind} size={15} />
                <span>{ch.title}</span>
              </div>

              <div className="nf-daily-bar">
                <div className="nf-daily-fill" style={{ width: `${pct}%` }} />
              </div>

              <div className="nf-bounty-foot">
                <span className="nf-bounty-progress">
                  <strong>{formatMissionValue(ch.kind, prog)}</strong> /{' '}
                  {formatMissionValue(ch.kind, ch.target)}
                </span>
                <button
                  type="button"
                  className={`shop-buy-btn nf-bounty-btn ${done && !claimed ? 'can-buy' : ''}`}
                  disabled={!done || claimed}
                  onClick={() => onClaimDaily(ch.id)}
                >
                  {claimed ? (
                    <>
                      <Check size={12} /> RESGATADO
                    </>
                  ) : done ? (
                    <>
                      RESGATAR <GameIcon kind="pickup" id="gold" size={12} /> {ch.rewardGold}
                    </>
                  ) : (
                    `${Math.floor(pct)}%`
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* DAILY COMPLETION BONUS CHEST BAR */}
      <div
        className={`nf-daily-bonus-bar ${dailyBonusReady ? 'ready' : ''} ${
          dailyState.bonusClaimed ? 'claimed' : ''
        }`}
      >
        <div className="nf-daily-bonus-left">
          <div className="nf-daily-bonus-icon">
            <GameIcon kind="pickup" id="chest" size={26} />
          </div>
          <div>
            <div className="nf-daily-bonus-title">
              <Gift size={13} />
              <strong>Baú Diário da Alvorada</strong>
            </div>
            <p>
              Complete todos os 3 contratos de hoje para receber{' '}
              <strong>+{DAILY_BONUS_GOLD} Ouro extras</strong>.
            </p>
          </div>
        </div>

        <div className="nf-daily-bonus-pips" aria-label={`${dailyCompletedCount} de 3 missões diárias`}>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={`nf-bonus-pip ${i < dailyCompletedCount ? 'filled' : ''}`}
            />
          ))}
        </div>

        <button
          type="button"
          className={`shop-buy-btn nf-bonus-claim-btn ${dailyBonusReady ? 'can-buy' : ''}`}
          disabled={!dailyBonusReady || !onClaimDailyBonus}
          onClick={() => onClaimDailyBonus?.()}
        >
          {dailyState.bonusClaimed ? (
            <>
              <Check size={13} /> BAÚ ABERTO
            </>
          ) : dailyBonusReady ? (
            <>
              ABRIR BAÚ · <GameIcon kind="pickup" id="gold" size={12} /> {DAILY_BONUS_GOLD}
            </>
          ) : (
            `${dailyCompletedCount} / ${dailyChallenges.length} CONCLUÍDAS`
          )}
        </button>
      </div>

      {/* SECTION 2: PERMANENT ACHIEVEMENTS */}
      <div className="mm-panel-header" style={{ marginTop: 20 }}>
        <div>
          <h2>Conquistas Permanentes</h2>
          <p>
            Marcos vitalícios acumulados em todas as suas expedições — conquistas prontas aparecem primeiro.
          </p>
        </div>

        <div className="mm-filter-bar" role="tablist" aria-label="Filtrar conquistas">
          {(['all', 'ready', 'combat', 'survival', 'arsenal', 'mastery'] as const).map((cat) => {
            const count =
              cat === 'all'
                ? ACHIEVEMENTS.length
                : cat === 'ready'
                  ? readyAchCount
                  : ACHIEVEMENTS.filter((a) => a.category === cat).length;
            if (cat === 'ready' && readyAchCount === 0 && achFilter !== 'ready') return null;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={achFilter === cat}
                className={`mm-filter-pill ${achFilter === cat ? 'active' : ''}`}
                onClick={() => setAchFilter(cat)}
              >
                {CATEGORY_LABELS[cat]} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div className="nf-ach-grid">
        {filteredAchievements.map(({ ach, prog, done, claimed, pct }) => (
          <div
            key={ach.id}
            className={`nf-ach-card tier-${ach.tier} ${done ? 'done' : ''} ${claimed ? 'claimed' : ''}`}
          >
            <div className="nf-ach-head">
              <div className={`nf-ach-icon tier-${ach.tier}`}>
                <ChallengeKindIcon kind={ach.kind} size={17} />
              </div>
              <div className="nf-ach-titles">
                <div className="nf-ach-badges">
                  <span className={`nf-tier-tag tier-${ach.tier}`}>{TIER_LABELS[ach.tier]}</span>
                  <span className="nf-cat-tag">{CATEGORY_LABELS[ach.category]}</span>
                </div>
                <h3>{ach.title}</h3>
                {ach.description && <p className="nf-ach-desc">{ach.description}</p>}
              </div>
            </div>

            <div className="nf-daily-bar">
              <div className="nf-daily-fill" style={{ width: `${pct}%` }} />
            </div>

            <div className="nf-bounty-foot">
              <span className="nf-bounty-progress">
                <strong>{formatMissionValue(ach.kind, prog)}</strong> /{' '}
                {formatMissionValue(ach.kind, ach.target)}
              </span>
              <button
                type="button"
                className={`shop-buy-btn nf-bounty-btn ${done && !claimed ? 'can-buy' : ''}`}
                disabled={!done || claimed}
                onClick={() => onClaimAchievement(ach.id)}
              >
                {claimed ? (
                  <>
                    <Check size={12} /> CONCLUÍDA
                  </>
                ) : done ? (
                  <>
                    RESGATAR <GameIcon kind="pickup" id="gold" size={12} /> {ach.rewardGold}
                  </>
                ) : (
                  <>
                    <GameIcon kind="pickup" id="gold" size={11} /> +{ach.rewardGold}
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="daily-footer-bar">
        <div className="daily-footer-actions">
          <button type="button" className="btn-secondary" onClick={onExportSave}>
            <Download size={13} /> Exportar Save
          </button>
          <button type="button" className="btn-secondary" onClick={onImportSave}>
            <Upload size={13} /> Importar Save
          </button>
        </div>
        <p className="daily-credit">Ícones de sprite: Game-Icons.net (CC BY 3.0)</p>
      </div>
    </div>
  );
}
