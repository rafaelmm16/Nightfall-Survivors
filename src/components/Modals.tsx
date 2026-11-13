'use client';

import React from 'react';
import { DIFFICULTIES, WEAPONS } from '@/game/data';
import { ChestReward, formatTime, HudSnapshot, UpgradeChoice } from '@/game/types';
import { GameIcon } from './GameIcon';

export function LevelUpModal({
  choices,
  onSelect,
}: {
  choices: UpgradeChoice[];
  onSelect: (index: number) => void;
}) {
  return (
    <div className="overlay">
      <div className="panel levelup-panel">
        <div className="levelup-header">
          <span className="levelup-tag">SUBIU DE NÍVEL!</span>
          <h2>Escolha uma Melhoria</h2>
        </div>
        <div className="upgrade-grid">
          {choices.map((choice, idx) => {
            const badgeClass = choice.isEvolution
              ? 'badge-evo'
              : choice.isNew
                ? 'badge-new'
                : choice.kind === 'passive'
                  ? 'badge-passive'
                  : 'badge-lvl';
            const badgeText = choice.isEvolution
              ? 'EVOLUÇÃO!'
              : choice.isNew
                ? 'NOVO!'
                : `NV ${choice.nextLevel}`;
            return (
              <button
                key={`${choice.kind}-${choice.id}`}
                type="button"
                className={`upgrade-card ${choice.isEvolution ? 'evo-card' : ''}`}
                onClick={() => onSelect(idx)}
              >
                <div className="upgrade-top">
                  <div className="upgrade-icon">
                    <GameIcon
                      kind={choice.kind === 'passive' ? 'passive' : 'weapon'}
                      id={choice.id}
                      color={choice.isEvolution ? '#fde047' : choice.kind === 'passive' ? '#c4b5fd' : '#f8fafc'}
                      size={30}
                    />
                  </div>
                  <span className={`upgrade-badge ${badgeClass}`}>{badgeText}</span>
                </div>
                <div className="upgrade-kind">
                  {choice.isEvolution ? 'Evolução de Arma' : choice.kind === 'weapon' ? 'Arma' : 'Item Passivo'}
                </div>
                <div className="upgrade-title">{choice.name}</div>
                <div className="upgrade-desc">{choice.desc}</div>
                <div className="upgrade-key">Tecla [{idx + 1}]</div>
              </button>
            );
          })}
        </div>
        <p className="hint-text">
          Clique em uma carta ou pressione <kbd>1</kbd>, <kbd>2</kbd> ou <kbd>3</kbd>
        </p>
      </div>
    </div>
  );
}

export function PauseModal({
  hud,
  onResume,
  onQuit,
}: {
  hud: HudSnapshot;
  onResume: () => void;
  onQuit: () => void;
}) {
  const diff = DIFFICULTIES.find((d) => d.id === hud.difficulty) || DIFFICULTIES[1];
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
  onRetry,
  onMenu,
}: {
  hud: HudSnapshot;
  onRetry: () => void;
  onMenu: () => void;
}) {
  const sorted = [...hud.weapons].sort((a, b) => b.damageDealt - a.damageDealt);
  const maxDmg = Math.max(1, sorted[0]?.damageDealt ?? 1);
  const diff = DIFFICULTIES.find((d) => d.id === hud.difficulty) || DIFFICULTIES[1];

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
                  <strong>{w.damageDealt.toLocaleString('pt-BR')} dano</strong>
                </div>
                <div className="dmg-bar-bg">
                  <div className="dmg-bar-fill" style={{ width: `${Math.round((w.damageDealt / maxDmg) * 100)}%` }} />
                </div>
              </div>
            );
          })}
        </div>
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
          <span className="chest-main-icon">{reward.icon}</span>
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

