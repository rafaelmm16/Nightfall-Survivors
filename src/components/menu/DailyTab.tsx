'use client';

import { useMemo, useState } from 'react';
import { Award, Check, Clock, Dices, Download, Flame, Gift, Sparkles, Upload } from 'lucide-react';
import {
  ACHIEVEMENTS,
  AchievementCategory,
  AchievementTier,
  DailyChallengeDef,
  getHunterRankProgress,
  WEEKLY_BONUS_GOLD,
} from '@/game/data';
import {
  DAILY_BONUS_GOLD,
  DAILY_STREAK_REWARDS,
  DailyProgress,
  formatMissionValue,
  getAchievementValue,
  MetaProgress,
  WeeklyProgress,
} from '@/game/types';
import { GameIcon } from '../GameIcon';
import { ChallengeKindIcon } from '../UiGlyph';

interface DailyTabProps {
  todayKey: string;
  weekKey?: string;
  dailyChallenges: DailyChallengeDef[];
  dailyState: DailyProgress;
  weeklyChallenges?: DailyChallengeDef[];
  weeklyState?: WeeklyProgress;
  meta: MetaProgress;
  onClaimDaily: (id: string) => void;
  onClaimDailyBonus?: () => void;
  onClaimDailyStreak?: () => void;
  onClaimWeekly?: (id: string) => void;
  onClaimWeeklyBonus?: () => void;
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

export function DailyTab({
  todayKey,
  weekKey,
  dailyChallenges,
  dailyState,
  weeklyChallenges = [],
  weeklyState,
  meta,
  onClaimDaily,
  onClaimDailyBonus,
  onClaimDailyStreak,
  onClaimWeekly,
  onClaimWeeklyBonus,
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

  const weeklyCompletedCount = useMemo(
    () =>
      weeklyChallenges.filter(
        (ch) => weeklyState?.claimed.includes(ch.id) || (weeklyState?.progress[ch.id] || 0) >= ch.target
      ).length,
    [weeklyChallenges, weeklyState]
  );
  const allWeeklyDone = weeklyChallenges.length > 0 && weeklyCompletedCount >= weeklyChallenges.length;
  const weeklyBonusReady = allWeeklyDone && !weeklyState?.bonusClaimed;

  // Total claimable gold across Daily + Bonus + Weekly + Weekly Bonus + Achievements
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
    for (const wch of weeklyChallenges) {
      if (weeklyState && !weeklyState.claimed.includes(wch.id) && (weeklyState.progress[wch.id] || 0) >= wch.target) {
        count++;
        gold += wch.rewardGold;
      }
    }
    if (weeklyBonusReady) {
      count++;
      gold += WEEKLY_BONUS_GOLD;
    }
    for (const ach of ACHIEVEMENTS) {
      if (!achClaimed.includes(ach.id) && getAchievementValue(ach, meta) >= ach.target) {
        count++;
        gold += ach.rewardGold;
      }
    }
    return { count, gold };
  }, [achClaimed, dailyBonusReady, dailyChallenges, dailyState, meta, weeklyBonusReady, weeklyChallenges, weeklyState]);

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
  const rankProgress = getHunterRankProgress(totalClaimedAch);
  const hunterRank = rankProgress.current;
  const rankPct = rankProgress.pct;
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diffMin = Math.max(1, Math.floor((midnight.getTime() - now.getTime()) / 60000));
  const resetCountdown = `${String(Math.floor(diffMin / 60)).padStart(2, '0')}h ${String(diffMin % 60).padStart(2, '0')}m`;

  const activeRankBonuses: string[] = [];
  if (hunterRank.goldBonusPct > 0) activeRankBonuses.push(`+${hunterRank.goldBonusPct}% Ouro`);
  if (hunterRank.xpBonusPct > 0) activeRankBonuses.push(`+${hunterRank.xpBonusPct}% XP`);
  if (hunterRank.damageBonusPct > 0) activeRankBonuses.push(`+${hunterRank.damageBonusPct}% Dano`);
  if (hunterRank.maxHpBonus > 0) activeRankBonuses.push(`+${hunterRank.maxHpBonus} HP`);

  const yesterdayDate = new Date(now);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayKey = `${yesterdayDate.getFullYear()}-${String(yesterdayDate.getMonth() + 1).padStart(2, '0')}-${String(yesterdayDate.getDate()).padStart(2, '0')}`;

  const streakClaimedToday = dailyState.streakClaimedDate === todayKey;
  const rawStreak = dailyState.streakCount ?? 0;
  const streakContinued = dailyState.lastStreakDate === yesterdayKey;
  const currentStreak = streakClaimedToday ? rawStreak : streakContinued ? rawStreak : 0;
  const nextStreakDay = streakClaimedToday
    ? currentStreak
    : currentStreak >= 7
      ? 1
      : currentStreak + 1;
  const nextStreakGold =
    DAILY_STREAK_REWARDS[Math.min(DAILY_STREAK_REWARDS.length - 1, Math.max(0, nextStreakDay - 1))];

  return (
    <div className="mm-panel-scroll">
      {/* 7-DAY LOGIN STREAK TRACK */}
      {onClaimDailyStreak && (
        <div className={`nf-streak-card ${streakClaimedToday ? 'claimed' : 'ready'}`}>
          <div className="nf-streak-head">
            <div className="nf-streak-title-col">
              <div className="nf-streak-title">
                <Flame size={15} />
                <span>Recompensa Diária</span>
                <span className="nf-streak-pill">{currentStreak}/7 dias</span>
                {!streakClaimedToday && <span className="nf-streak-ready-tag">DISPONÍVEL</span>}
              </div>
              <p className="nf-streak-sub">
                {streakClaimedToday
                  ? `Recompensa de hoje resgatada! Volte amanhã para continuar sua sequência (${resetCountdown}).`
                  : `Seu bônus do Dia ${nextStreakDay} está pronto — clique para resgatar +${nextStreakGold} Ouro agora.`}
              </p>
            </div>
            <button
              type="button"
              className={`shop-buy-btn nf-streak-claim-btn ${streakClaimedToday ? 'claimed' : 'can-buy'}`}
              disabled={streakClaimedToday}
              onClick={onClaimDailyStreak}
            >
              {streakClaimedToday ? (
                <>
                  <Check size={13} /> RESGATADO HOJE
                </>
              ) : (
                <>
                  <Gift size={13} /> RESGATAR DIA {nextStreakDay} ·{' '}
                  <GameIcon kind="pickup" id="gold" size={12} /> +{nextStreakGold}
                </>
              )}
            </button>
          </div>
          <div className="nf-streak-track">
            {DAILY_STREAK_REWARDS.map((gold, idx) => {
              const dayNum = idx + 1;
              const isPast = streakClaimedToday ? dayNum <= currentStreak : dayNum < nextStreakDay;
              const isToday = !streakClaimedToday && dayNum === nextStreakDay;
              if (isToday) {
                return (
                  <button
                    key={dayNum}
                    type="button"
                    className={`nf-streak-node ready clickable ${dayNum === 7 ? 'jackpot' : ''}`}
                    onClick={onClaimDailyStreak}
                    title={`Clique para resgatar a recompensa do Dia ${dayNum} (+${gold} Ouro)`}
                  >
                    <span className="nf-streak-today-tag">HOJE</span>
                    <span className="nf-streak-day">Dia {dayNum}</span>
                    <strong>
                      <GameIcon kind="pickup" id="gold" size={11} /> +{gold}
                    </strong>
                  </button>
                );
              }
              return (
                <div
                  key={dayNum}
                  className={`nf-streak-node ${isPast ? 'done' : ''} ${dayNum === 7 ? 'jackpot' : ''}`}
                >
                  <span className="nf-streak-day">Dia {dayNum}</span>
                  <strong>
                    {isPast ? (
                      <Check size={13} />
                    ) : (
                      <>
                        <GameIcon kind="pickup" id="gold" size={11} /> +{gold}
                      </>
                    )}
                  </strong>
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
              <span className="missions-rank-eyebrow">PATENTE NV.{hunterRank.level}</span>
              <strong>{hunterRank.title}</strong>
            </div>
            <div className="missions-rank-bar">
              <div className="missions-rank-fill" style={{ width: `${rankPct}%` }} />
            </div>
            <div className="missions-rank-meta">
              <span>
                Conquistas: <strong>{totalClaimedAch} / {rankProgress.next ? rankProgress.next.minAchievements : ACHIEVEMENTS.length}</strong>
                {rankProgress.next ? ` → ${rankProgress.next.title}` : ' (MÁX)'}
              </span>
              <span>
                {activeRankBonuses.length > 0 ? activeRankBonuses.join(' · ') : 'Resgate 3 conquistas para +4% Ouro'}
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

      {/* SECTION 1.5: WEEKLY BOUNTIES + WEEKLY CHEST */}
      {weeklyChallenges.length > 0 && weeklyState && (
        <>
          <div className="mm-panel-header" style={{ marginTop: 20 }}>
            <div>
              <h2>Contratos Semanais {weekKey ? `(${weekKey})` : ''}</h2>
              <p>
                Metas de médio prazo da semana. Complete os 3 contratos para abrir o{' '}
                <strong>Baú Semanal (+{WEEKLY_BONUS_GOLD} Ouro)</strong>.
              </p>
            </div>
          </div>

          <div className="nf-daily-grid">
            {weeklyChallenges.map((ch) => {
              const prog = Math.min(ch.target, Math.floor(weeklyState.progress[ch.id] || 0));
              const done = prog >= ch.target;
              const claimed = weeklyState.claimed.includes(ch.id);
              const pct = Math.min(100, (prog / ch.target) * 100);
              const tier = ch.tier ?? 'rare';

              return (
                <div
                  key={ch.id}
                  className={`nf-daily-bounty tier-${tier} ${done ? 'done' : ''} ${claimed ? 'claimed' : ''}`}
                >
                  <div className="nf-bounty-top">
                    <span className={`nf-tier-tag tier-${tier}`}>Semanal</span>
                    <div className="nf-bounty-top-right">
                      <span className="nf-reward-chip">
                        <GameIcon kind="pickup" id="gold" size={12} />+{ch.rewardGold}
                      </span>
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
                      disabled={!done || claimed || !onClaimWeekly}
                      onClick={() => onClaimWeekly?.(ch.id)}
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

          <div
            className={`nf-daily-bonus-bar ${weeklyBonusReady ? 'ready' : ''} ${
              weeklyState.bonusClaimed ? 'claimed' : ''
            }`}
          >
            <div className="nf-daily-bonus-left">
              <div className="nf-daily-bonus-icon">
                <GameIcon kind="pickup" id="chest" size={26} />
              </div>
              <div>
                <div className="nf-daily-bonus-title">
                  <Gift size={13} />
                  <strong>Baú Semanal do Eclipse</strong>
                </div>
                <p>
                  Complete os 3 contratos semanais para receber{' '}
                  <strong>+{WEEKLY_BONUS_GOLD} Ouro extras</strong>.
                </p>
              </div>
            </div>

            <div className="nf-daily-bonus-pips" aria-label={`${weeklyCompletedCount} de 3 missões semanais`}>
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className={`nf-bonus-pip ${i < weeklyCompletedCount ? 'filled' : ''}`}
                />
              ))}
            </div>

            <button
              type="button"
              className={`shop-buy-btn nf-bonus-claim-btn ${weeklyBonusReady ? 'can-buy' : ''}`}
              disabled={!weeklyBonusReady || !onClaimWeeklyBonus}
              onClick={() => onClaimWeeklyBonus?.()}
            >
              {weeklyState.bonusClaimed ? (
                <>
                  <Check size={13} /> BAÚ ABERTO
                </>
              ) : weeklyBonusReady ? (
                <>
                  ABRIR BAÚ · <GameIcon kind="pickup" id="gold" size={12} /> {WEEKLY_BONUS_GOLD}
                </>
              ) : (
                `${weeklyCompletedCount} / ${weeklyChallenges.length} CONCLUÍDAS`
              )}
            </button>
          </div>
        </>
      )}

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
