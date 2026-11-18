'use client';

import React, { useState } from 'react';
import { gameAudio } from '@/game/audio';
import { DIFFICULTIES, PASSIVES, PassiveId, WEAPONS, WeaponId } from '@/game/data';
import { ChestReward, DEFAULT_SETTINGS, formatTime, GameSettings, HudSnapshot, RunHistoryEntry, UpgradeChoice } from '@/game/types';
import { GameIcon } from './GameIcon';

export function LevelUpModal({
  choices,
  hud,
  rerollsLeft = 0,
  banishesLeft = 0,
  onSelect,
  onReroll,
  onBanish,
}: {
  choices: UpgradeChoice[];
  hud?: HudSnapshot;
  rerollsLeft?: number;
  banishesLeft?: number;
  onSelect: (index: number) => void;
  onReroll?: () => void;
  onBanish?: (index: number) => void;
}) {
  const ownedWeapons = hud?.weapons ?? [];
  const ownedPassives = hud?.passives ?? [];

  return (
    <div className="overlay levelup-overlay">
      <div className="panel levelup-panel">
        <div className="levelup-header">
          <div className="levelup-badge-row">
            <span className="levelup-tag">✦ SUBIU DE NÍVEL{hud ? ` • NV ${hud.level}` : ''} ✦</span>
          </div>
          <h2>Escolha sua Dádiva</h2>
          <p className="levelup-subtitle">Selecione uma carta para fortalecer seu caçador</p>
        </div>

        <div className="upgrade-grid">
          {choices.map((choice, idx) => {
            const isWeapon = choice.kind === 'weapon';
            const weaponDef = isWeapon ? WEAPONS[choice.id as WeaponId] : null;
            const passiveDef = !isWeapon ? PASSIVES[choice.id as PassiveId] : null;
            const maxLevel = weaponDef ? weaponDef.maxLevel : passiveDef ? passiveDef.maxLevel : 8;

            const badgeClass = choice.isEvolution
              ? 'badge-evo'
              : choice.isNew
                ? 'badge-new'
                : choice.kind === 'passive'
                  ? 'badge-passive'
                  : 'badge-lvl';

            const badgeText = choice.isEvolution
              ? '★ EVOLUÇÃO'
              : choice.isNew
                ? '✨ NOVO!'
                : `NV ${choice.nextLevel - 1} → ${choice.nextLevel}`;

            // Synergy calculation
            let synergyNode: React.ReactNode = null;
            if (choice.isEvolution && weaponDef) {
              synergyNode = (
                <div className="upgrade-synergy ready">
                  <span>👑 Evolução Suprema de {weaponDef.name}</span>
                </div>
              );
            } else if (isWeapon && weaponDef) {
              const reqPassiveId = weaponDef.evolution.passive;
              const reqPassive = PASSIVES[reqPassiveId];
              const hasReqPassive = ownedPassives.some((p) => p.id === reqPassiveId);
              synergyNode = (
                <div className={`upgrade-synergy ${hasReqPassive ? 'ready' : ''}`}>
                  <GameIcon kind="passive" id={reqPassiveId} color={hasReqPassive ? '#fde047' : '#94a3b8'} size={14} />
                  <span>
                    Evo: <strong>{weaponDef.evolution.name}</strong> ({reqPassive.name}
                    {hasReqPassive ? ' ✓' : ''})
                  </span>
                </div>
              );
            } else if (!isWeapon && passiveDef) {
              const matchingWeapons = Object.values(WEAPONS).filter(
                (w) => w.evolution.passive === passiveDef.id
              );
              const ownedMatch = matchingWeapons.find((w) => ownedWeapons.some((ow) => ow.id === w.id));
              if (matchingWeapons.length > 0) {
                synergyNode = (
                  <div className={`upgrade-synergy ${ownedMatch ? 'ready' : ''}`}>
                    <span>
                      {ownedMatch ? '⚡ Sinergia ativa: ' : 'Evolui: '}
                      <strong>{matchingWeapons.map((w) => w.name).join(' / ')}</strong>
                    </span>
                  </div>
                );
              }
            }

            const cardVariant = choice.isEvolution
              ? 'evolution'
              : choice.isNew
                ? 'is-new'
                : isWeapon
                  ? 'kind-weapon'
                  : 'kind-passive';

            const iconColor = choice.isEvolution
              ? '#fde047'
              : choice.isNew
                ? '#86efac'
                : choice.kind === 'passive'
                  ? '#7dd3fc'
                  : '#e9d5ff';

            const displayPips = Math.min(maxLevel, 8);

            return (
              <button
                key={`${choice.kind}-${choice.id}`}
                type="button"
                className={`upgrade-card ${cardVariant}`}
                style={{ animationDelay: `${idx * 65}ms` }}
                onClick={() => onSelect(idx)}
              >
                <div className="upgrade-card-glow" />

                <div className="upgrade-card-top">
                  <div className="upgrade-icon-medallion">
                    <GameIcon
                      kind={choice.kind === 'passive' ? 'passive' : 'weapon'}
                      id={choice.id}
                      color={iconColor}
                      size={32}
                    />
                  </div>
                  <div className="upgrade-meta-col">
                    <span className="upgrade-kind-label">
                      {choice.isEvolution
                        ? '⚡ Evolução Mítica'
                        : choice.kind === 'weapon'
                          ? '⚔️ Arma de Combate'
                          : '🔮 Relíquia Passiva'}
                    </span>
                    <span className={`upgrade-badge ${badgeClass}`}>{badgeText}</span>
                  </div>
                </div>

                <div className="upgrade-title-row">
                  <div className="upgrade-title">{choice.name}</div>
                  <div className="upgrade-pips" aria-label={`Nível ${choice.nextLevel} de ${maxLevel}`}>
                    {choice.isEvolution ? (
                      <span className="upgrade-evo-stars">★ NÍVEL MÁXIMO EVOLUÍDO ★</span>
                    ) : (
                      Array.from({ length: displayPips }).map((_, pipIdx) => {
                        const lvlNum = pipIdx + 1;
                        const stateClass =
                          lvlNum < choice.nextLevel
                            ? 'filled'
                            : lvlNum === choice.nextLevel
                              ? 'next'
                              : '';
                        return <span key={pipIdx} className={`upgrade-pip ${stateClass}`} />;
                      })
                    )}
                  </div>
                </div>

                <div className="upgrade-desc-box">
                  <p className="upgrade-desc">{choice.desc}</p>
                </div>

                {synergyNode}

                <div className="upgrade-card-footer">
                  <span className="upgrade-select-cta">Escolher</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {banishesLeft > 0 && onBanish && (
                      <span
                        role="button"
                        tabIndex={0}
                        title="Banir este item desta partida"
                        onClick={(e) => {
                          e.stopPropagation();
                          onBanish(idx);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            e.stopPropagation();
                            onBanish(idx);
                          }
                        }}
                        style={{
                          fontSize: 11,
                          padding: '2px 6px',
                          borderRadius: 4,
                          border: '1px solid rgba(244,63,94,0.55)',
                          background: 'rgba(136,19,55,0.45)',
                          color: '#fda4af',
                          cursor: 'pointer',
                        }}
                      >
                        🚫 Banir
                      </span>
                    )}
                    <span className="upgrade-key-hint">[{idx + 1}]</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 10 }}>
          {onReroll && (
            <button
              type="button"
              className="btn-secondary"
              disabled={rerollsLeft <= 0}
              onClick={onReroll}
              style={{ padding: '7px 14px', fontSize: 13 }}
            >
              🎲 Rerollar ({rerollsLeft})
            </button>
          )}
          <p className="hint-text" style={{ margin: 0 }}>
            Toque em uma carta ou pressione <kbd>1</kbd>, <kbd>2</kbd> ou <kbd>3</kbd>
          </p>
        </div>
      </div>
    </div>
  );
}

export function PauseModal({
  hud,
  settings = DEFAULT_SETTINGS,
  onUpdateSettings,
  onResume,
  onQuit,
}: {
  hud: HudSnapshot;
  settings?: GameSettings;
  onUpdateSettings?: (patch: Partial<GameSettings>) => void;
  onResume: () => void;
  onQuit: () => void;
}) {
  const diff = DIFFICULTIES.find((d) => d.id === hud.difficulty) || DIFFICULTIES[1];
  const [sfxVol, setSfxVol] = useState(Math.round(settings.sfxVol * 100));
  const [musicVol, setMusicVol] = useState(Math.round(settings.musicVol * 100));
  return (
    <div className="overlay">
      <div className="panel pause-panel">
        <div className="levelup-tag">
          {diff.icon} {diff.name.toUpperCase()}
        </div>
        <h2>JOGO PAUSADO</h2>
        <div className="summary-grid">
          <div className="summary-box">
            <span>Tempo</span>
            <strong>{formatTime(hud.elapsed)}</strong>
          </div>
          <div className="summary-box">
            <span>Nível</span>
            <strong>{hud.level}</strong>
          </div>
          <div className="summary-box">
            <span>Abates</span>
            <strong>{hud.kills}</strong>
          </div>
          <div className="summary-box">
            <span>Ouro</span>
            <strong>🪙 {hud.gold}</strong>
          </div>
          <div className="summary-box">
            <span>Dano Global</span>
            <strong>{Math.round(hud.damageMult * 100)}%</strong>
          </div>
          <div className="summary-box">
            <span>Recarga</span>
            <strong>{Math.round(hud.cooldownMult * 100)}%</strong>
          </div>
          <div className="summary-box">
            <span>Velocidade</span>
            <strong>{hud.speed}</strong>
          </div>
          <div className="summary-box">
            <span>Raio de Ímã</span>
            <strong>{hud.pickupRadius}px</strong>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, margin: '10px 0 14px' }}>
          <label style={{ fontSize: 12, color: '#cbd5e1', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span>🔊 Efeitos: {sfxVol}%</span>
            <input
              type="range"
              min={0}
              max={100}
              value={sfxVol}
              onChange={(e) => {
                const v = Number(e.target.value);
                setSfxVol(v);
                gameAudio.setSfxVolume(v / 100);
                onUpdateSettings?.({ sfxVol: v / 100 });
              }}
            />
          </label>
          <label style={{ fontSize: 12, color: '#cbd5e1', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span>🎵 Música: {musicVol}%</span>
            <input
              type="range"
              min={0}
              max={100}
              value={musicVol}
              onChange={(e) => {
                const v = Number(e.target.value);
                setMusicVol(v);
                gameAudio.setMusicVolume(v / 100);
                onUpdateSettings?.({ musicVol: v / 100 });
              }}
            />
          </label>
        </div>
        {onUpdateSettings && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center', marginBottom: 14, fontSize: 12, color: '#cbd5e1' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.showDamageNumbers}
                onChange={(e) => onUpdateSettings({ showDamageNumbers: e.target.checked })}
              />
              <span>Números de Dano</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.screenShake}
                onChange={(e) => onUpdateSettings({ screenShake: e.target.checked })}
              />
              <span>Tremor de Tela</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.reducedParticles}
                onChange={(e) => onUpdateSettings({ reducedParticles: e.target.checked })}
              />
              <span>Partículas Reduzidas</span>
            </label>
          </div>
        )}
        <div className="modal-actions">
          <button type="button" className="btn-primary" onClick={onResume}>
            CONTINUAR
          </button>
          <button type="button" className="btn-danger" onClick={onQuit}>
            VOLTAR AO MENU
          </button>
        </div>
      </div>
    </div>
  );
}

export function GameOverModal({
  hud,
  history = [],
  onRetry,
  onMenu,
}: {
  hud: HudSnapshot;
  history?: RunHistoryEntry[];
  onRetry: () => void;
  onMenu: () => void;
}) {
  const sorted = [...hud.weapons].sort((a, b) => b.damageDealt - a.damageDealt);
  const maxDmg = Math.max(1, sorted[0]?.damageDealt ?? 1);
  const diff = DIFFICULTIES.find((d) => d.id === hud.difficulty) || DIFFICULTIES[1];
  const medals: Array<{ icon: string; label: string }> = [];
  if (hud.kills >= 250) medals.push({ icon: '💀', label: 'Exterminador' });
  if ((hud.combo ?? 0) >= 100) medals.push({ icon: '🔥', label: 'Mestre do Combo' });
  if (hud.weapons.some((w) => w.evolved)) medals.push({ icon: '⚡', label: 'Arsenal Evoluído' });
  if ((hud.curses?.length ?? 0) > 0) medals.push({ icon: '☠️', label: 'Desafiante Amaldiçoado' });
  if (hud.elapsed >= 300) medals.push({ icon: '⏳', label: 'Veterano da Noite' });

  return (
    <div className="overlay">
      <div className="panel gameover-panel">
        <div className="levelup-tag">
          {hud.worldDestroyed ? '🌑 O MUNDO FOI DESTRUÍDO' : 'VOCÊ CAIU NA ESCURIDÃO'} • {diff.icon}{' '}
          {diff.name.toUpperCase()}
        </div>
        <h2 className="gameover-title" style={hud.worldDestroyed ? { color: '#fde68a' } : undefined}>
          {hud.worldDestroyed ? 'SOBREVIVÊNCIA COMPLETA!' : 'FIM DE JOGO'}
        </h2>
        <div className="summary-grid">
          <div className="summary-box">
            <span>Tempo</span>
            <strong>{formatTime(hud.elapsed)}</strong>
          </div>
          <div className="summary-box">
            <span>Nível</span>
            <strong>{hud.level}</strong>
          </div>
          <div className="summary-box">
            <span>Abates</span>
            <strong>{hud.kills}</strong>
          </div>
          <div className="summary-box">
            <span>Ouro Ganho</span>
            <strong>🪙 +{hud.gold}</strong>
          </div>
        </div>
        {medals.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginBottom: 10 }}>
            {medals.map((m) => (
              <span
                key={m.label}
                style={{
                  padding: '3px 9px',
                  borderRadius: 999,
                  background: 'rgba(251, 191, 36, 0.14)',
                  border: '1px solid rgba(251, 191, 36, 0.45)',
                  color: '#fde68a',
                  fontSize: 11,
                  fontWeight: 800,
                }}
              >
                {m.icon} {m.label}
              </span>
            ))}
          </div>
        )}
        <div className="damage-breakdown">
          <h3>Dano por Arma</h3>
          {sorted.map((w) => {
            const def = WEAPONS[w.id];
            const label = w.evolved
              ? `${def.evolution.icon} ${def.evolution.name} (★)`
              : `${def.icon} ${def.name} (Nv ${w.level})`;
            return (
              <div key={w.id} className="dmg-item">
                <div className="dmg-row">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <GameIcon kind="weapon" id={w.id} color={w.evolved ? '#fde047' : '#e2e8f0'} size={16} />
                    {w.evolved ? `${def.evolution.name} (★)` : `${def.name} (Nv ${w.level})`}
                  </span>
                  <strong>
                    {w.damageDealt.toLocaleString('pt-BR')} dano ({Math.round(w.damageDealt / Math.max(1, hud.elapsed))} DPS)
                  </strong>
                </div>
                <div className="dmg-bar-bg">
                  <div className="dmg-bar-fill" style={{ width: `${Math.round((w.damageDealt / maxDmg) * 100)}%` }} />
                </div>
              </div>
            );
          })}
        </div>
        {history.length > 0 && (
          <div style={{ marginTop: 10, textAlign: 'left', fontSize: 11, color: '#94a3b8' }}>
            <div style={{ fontWeight: 800, color: '#cbd5e1', marginBottom: 4 }}>Últimas Caçadas</div>
            {history.slice(0, 3).map((h, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                <span>{h.charName} • {h.mapName.split(' ')[0]}</span>
                <span>{formatTime(h.elapsed)} • {h.kills}💀 • Nv {h.level}</span>
              </div>
            ))}
          </div>
        )}
        <div className="modal-actions">
          <button type="button" className="btn-primary" onClick={onRetry}>
            JOGAR NOVAMENTE
          </button>
          <button type="button" className="btn-secondary" onClick={onMenu}>
            MENU PRINCIPAL
          </button>
        </div>
      </div>
    </div>
  );
}

export function ChestModal({
  reward,
  onCollect,
  onSkip,
}: {
  reward: ChestReward;
  onCollect: () => void;
  onSkip: () => void;
}) {
  const tagText =
    reward.tier === 5
      ? '🌟 BAÚ MÍTICO • 5 POWER-UPS!'
      : reward.tier === 3
        ? '✨ BAÚ RARO • 3 POWER-UPS!'
        : reward.isEvolution
          ? '🌟 EVOLUÇÃO LENDÁRIA!'
          : '🧰 BAÚ DE TESOURO!';

  return (
    <div className="overlay">
      <div className={`panel chest-panel ${reward.isEvolution || reward.tier === 5 ? 'evolution' : ''}`}>
        <div className="chest-sparkles" aria-hidden="true">
          <span>✦</span>
          <span>✧</span>
          <span>✦</span>
          <span>✧</span>
        </div>
        <div className="chest-tag">{tagText}</div>
        <div className="chest-emblem">
          <div className="chest-glow-ring" />
          <span className="chest-main-icon">
            {reward.items[0]?.itemId ? (
              <GameIcon
                kind={reward.items[0].kind === 'passive' ? 'passive' : 'weapon'}
                id={reward.items[0].itemId}
                size={56}
              />
            ) : (
              <GameIcon kind="pickup" id="gold" size={52} />
            )}
          </span>
        </div>

        <div className="chest-reward-box">
          <h2>{reward.title}</h2>
          <p>{reward.subtitle}</p>
        </div>

        {reward.items.length > 1 && (
          <div className="chest-multi-list">
            {reward.items.map((item, idx) => (
              <div key={idx} className={`chest-multi-item ${item.isEvolution ? 'evo' : ''}`}>
                <span className="chest-multi-ico">
                  {item.itemId ? (
                    <GameIcon
                      kind={item.kind === 'passive' ? 'passive' : 'weapon'}
                      id={item.itemId}
                      color={item.isEvolution ? '#fde047' : item.kind === 'passive' ? '#c4b5fd' : '#fef3c7'}
                      size={22}
                    />
                  ) : (
                    item.icon
                  )}
                </span>
                <div className="chest-multi-text">
                  <strong>{item.title}</strong>
                  <small>{item.subtitle}</small>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="chest-bonuses">
          <div className="chest-bonus-pill">🪙 +{reward.gold} Ouro</div>
          <div className="chest-bonus-pill heal">❤️ +{reward.heal} Vida</div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-primary" onClick={onCollect}>
            COLETAR TESOURO
          </button>
          <button type="button" className="btn-secondary" onClick={onSkip}>
            PULAR BAÚ
          </button>
        </div>
      </div>
    </div>
  );
}

