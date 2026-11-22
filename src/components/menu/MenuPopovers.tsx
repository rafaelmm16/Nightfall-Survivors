'use client';

import React from 'react';
import {
  Activity,
  Award,
  Check,
  Crown,
  Download,
  Flame,
  Gamepad2,
  Hash,
  Hourglass,
  Keyboard,
  Music,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Upload,
  Volume2,
  Wind,
  Zap,
} from 'lucide-react';
import { formatTime, GameSettings, HighScore, MetaProgress, RunHistoryEntry } from '@/game/types';
import { GameIcon } from '../GameIcon';

export function SettingsTab({
  settings,
  onUpdateSettings,
  onExportSave,
  onImportSave,
}: {
  settings: GameSettings;
  onUpdateSettings?: (patch: Partial<GameSettings>) => void;
  onExportSave?: () => void;
  onImportSave?: () => void;
}) {
  return (
    <div className="mm-panel-scroll">
      <div className="mm-panel-header">
        <div>
          <h2>Configurações</h2>
          <p>Áudio, efeitos visuais de combate e backup local do progresso.</p>
        </div>
      </div>

      <div className="shop-grid">
        <div className="shop-card">
          <div className="shop-name">
            <Music size={15} />
            <span>Música ({Math.round(settings.musicVol * 100)}%)</span>
          </div>
          <div className="shop-desc">Volume da trilha sonora durante as partidas.</div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(settings.musicVol * 100)}
            onChange={(e) => onUpdateSettings?.({ musicVol: Number(e.target.value) / 100 })}
          />
        </div>

        <div className="shop-card">
          <div className="shop-name">
            <Volume2 size={15} />
            <span>Efeitos Sonoros ({Math.round(settings.sfxVol * 100)}%)</span>
          </div>
          <div className="shop-desc">Volume de disparos, impactos, gemas e alertas de chefes.</div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(settings.sfxVol * 100)}
            onChange={(e) => onUpdateSettings?.({ sfxVol: Number(e.target.value) / 100 })}
          />
        </div>

        <div className="shop-card">
          <div className="shop-name">
            <Hash size={15} />
            <span>Números de Dano</span>
          </div>
          <div className="shop-desc">Exibe valores de dano, críticos e reações elementais acima dos inimigos.</div>
          <button
            type="button"
            className={`shop-buy-btn ${settings.showDamageNumbers ? 'can-buy' : 'toggle-off'}`}
            onClick={() => onUpdateSettings?.({ showDamageNumbers: !settings.showDamageNumbers })}
          >
            {settings.showDamageNumbers ? (
              <>
                <Check size={12} /> ATIVADO
              </>
            ) : (
              'DESATIVADO'
            )}
          </button>
        </div>

        <div className="shop-card">
          <div className="shop-name">
            <Activity size={15} />
            <span>Tremor de Tela</span>
          </div>
          <div className="shop-desc">Vibração na câmera ao derrotar chefes, usar especiais ou sofrer dano.</div>
          <button
            type="button"
            className={`shop-buy-btn ${settings.screenShake ? 'can-buy' : 'toggle-off'}`}
            onClick={() => onUpdateSettings?.({ screenShake: !settings.screenShake })}
          >
            {settings.screenShake ? (
              <>
                <Check size={12} /> ATIVADO
              </>
            ) : (
              'DESATIVADO'
            )}
          </button>
        </div>

        <div className="shop-card">
          <div className="shop-name">
            <Zap size={15} />
            <span>Partículas Reduzidas</span>
          </div>
          <div className="shop-desc">Diminui a contagem de partículas em hordas densas para maior fluidez.</div>
          <button
            type="button"
            className={`shop-buy-btn ${settings.reducedParticles ? 'can-buy' : 'toggle-off'}`}
            onClick={() => onUpdateSettings?.({ reducedParticles: !settings.reducedParticles })}
          >
            {settings.reducedParticles ? (
              <>
                <Check size={12} /> ATIVADO
              </>
            ) : (
              'DESATIVADO'
            )}
          </button>
        </div>

        {(onExportSave || onImportSave) && (
          <div className="shop-card">
            <div className="shop-name">
              <Download size={15} />
              <span>Backup do Save (JSON)</span>
            </div>
            <div className="shop-desc">Exporte ou restaure seu código de progresso com ouro e desbloqueios.</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {onExportSave && (
                <button type="button" className="shop-buy-btn can-buy" onClick={onExportSave}>
                  <Download size={12} /> EXPORTAR
                </button>
              )}
              {onImportSave && (
                <button type="button" className="shop-buy-btn toggle-off" onClick={onImportSave}>
                  <Upload size={12} /> IMPORTAR
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function StatsTab({
  meta,
  highScore,
  runHistory,
}: {
  meta: MetaProgress;
  highScore: HighScore | null;
  runHistory: RunHistoryEntry[];
}) {
  const stats = meta.achievements?.stats ?? {
    totalKills: 0,
    totalBosses: 0,
    totalEvos: 0,
    maxElapsed: 0,
  };

  return (
    <div className="mm-panel-scroll">
      <div className="mm-panel-header">
        <div>
          <h2>Histórico & Recordes</h2>
          <p>Melhor sobrevivência, totais acumulados e últimas caçadas.</p>
        </div>
      </div>

      <div className="stats-record-banner">
        <span className="mm-section-label">Melhor Partida</span>
        {highScore && highScore.time > 0 ? (
          <div className="stats-record-grid">
            <div className="bestiary-stat">
              <span>Sobrevivência</span>
              <strong style={{ fontSize: 16, color: 'var(--accent-gold-soft)' }}>
                {formatTime(highScore.time)}
              </strong>
            </div>
            <div className="bestiary-stat">
              <span>Abates</span>
              <strong style={{ fontSize: 16 }}>{highScore.kills.toLocaleString('pt-BR')}</strong>
            </div>
            <div className="bestiary-stat">
              <span>Nível</span>
              <strong style={{ fontSize: 16, color: 'var(--accent-violet)' }}>
                Nível {highScore.level}
              </strong>
            </div>
          </div>
        ) : (
          <div className="shop-desc" style={{ marginTop: 6 }}>
            Nenhuma caçada registrada ainda.
          </div>
        )}
      </div>

      <div className="nf-shop-section-title">Estatísticas Vitalícias</div>
      <div className="shop-grid" style={{ marginBottom: 18 }}>
        <div className="shop-card">
          <div className="shop-name">
            <Skull size={15} />
            <span>{stats.totalKills.toLocaleString('pt-BR')} Abates</span>
          </div>
          <div className="shop-desc">Criaturas eliminadas em todas as partidas.</div>
        </div>
        <div className="shop-card">
          <div className="shop-name">
            <Crown size={15} />
            <span>{stats.totalBosses} Chefes</span>
          </div>
          <div className="shop-desc">Senhores da noite abatidos em combate.</div>
        </div>
        <div className="shop-card">
          <div className="shop-name">
            <Zap size={15} />
            <span>{stats.totalEvos} Evoluções</span>
          </div>
          <div className="shop-desc">Armas evoluídas e fusões despertadas.</div>
        </div>
        <div className="shop-card">
          <div className="shop-name">
            <Flame size={15} />
            <span>{stats.maxCombo ?? 0}x Maior Combo</span>
          </div>
          <div className="shop-desc">Maior sequência contínua de abates.</div>
        </div>
        <div className="shop-card">
          <div className="shop-name">
            <Award size={15} />
            <span>Nível {stats.maxLevel ?? 1}</span>
          </div>
          <div className="shop-desc">Maior nível alcançado em uma única partida.</div>
        </div>
        <div className="shop-card">
          <div className="shop-name">
            <Hourglass size={15} />
            <span>{formatTime(stats.curseSurvived ?? 0)} sob Maldição</span>
          </div>
          <div className="shop-desc">Maior tempo resistido com ao menos uma maldição ativa.</div>
        </div>
      </div>

      <div className="nf-shop-section-title">Últimas Partidas ({runHistory.length})</div>
      {runHistory.length === 0 ? (
        <div className="shop-card">
          <div className="shop-desc">Nenhuma partida finalizada ainda.</div>
        </div>
      ) : (
        <div className="nf-daily-list">
          {runHistory.map((r, i) => (
            <div key={`${r.date}-${i}`} className="nf-daily-card">
              <div className="nf-daily-info">
                <div className="nf-daily-title">
                  <Swords size={14} />
                  <span>{r.charName}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>· Nv.{r.level}</span>
                </div>
                <div className="nf-daily-meta">
                  <span>{r.mapName}</span>
                  <span>{r.date}</span>
                </div>
              </div>
              <div className="stats-run-metrics">
                <span style={{ color: 'var(--accent-cyan)' }}>{formatTime(r.elapsed)}</span>
                <span>{r.kills} abates</span>
                <span style={{ color: 'var(--accent-gold)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <GameIcon kind="pickup" id="gold" size={13} /> +{r.gold}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ControlsTab() {
  return (
    <div className="mm-panel-scroll">
      <div className="mm-panel-header">
        <div>
          <h2>Teclas & Mecânicas</h2>
          <p>Atalhos de teclado, controle/touch e sistemas de combate.</p>
        </div>
      </div>

      <div className="nf-shop-section-title">Comandos</div>
      <div className="shop-grid" style={{ marginBottom: 18 }}>
        <div className="shop-card">
          <div className="shop-name">
            <Gamepad2 size={15} />
            <span>Movimentação</span>
          </div>
          <div className="shop-desc">
            Use <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> ou as <kbd>Setas</kbd>. Em telas touch, arraste em qualquer área para mover.
          </div>
        </div>
        <div className="shop-card">
          <div className="shop-name">
            <Wind size={15} />
            <span>Esquiva / Dash</span>
          </div>
          <div className="shop-desc">
            Pressione <kbd>Espaço</kbd> ou <kbd>Shift</kbd> para atravessar inimigos com breve invulnerabilidade e repulsão.
          </div>
        </div>
        <div className="shop-card">
          <div className="shop-name">
            <Zap size={15} />
            <span>Habilidade Especial</span>
          </div>
          <div className="shop-desc">
            Ao carregar <strong>100%</strong> abatendo inimigos, pressione <kbd>Q</kbd> ou <kbd>E</kbd> para ativar o especial do caçador.
          </div>
        </div>
        <div className="shop-card">
          <div className="shop-name">
            <Keyboard size={15} />
            <span>Atalhos Rápidos</span>
          </div>
          <div className="shop-desc">
            Use <kbd>1</kbd>, <kbd>2</kbd> ou <kbd>3</kbd> para escolher no Level-Up. <kbd>M</kbd> silencia o áudio e <kbd>ESC</kbd> ou <kbd>P</kbd> pausa.
          </div>
        </div>
      </div>

      <div className="nf-shop-section-title">Combate</div>
      <div className="shop-grid">
        <div className="shop-card">
          <div className="shop-name">
            <Shield size={15} />
            <span>Parry</span>
          </div>
          <div className="shop-desc">
            Seus projéteis podem anular disparos inimigos no ar. Com <em>Reflexo de Aparar</em> ou <em>Égide de Aparar</em>, você também apara golpes recebidos e contra-ataca em área.
          </div>
        </div>
        <div className="shop-card">
          <div className="shop-name">
            <Flame size={15} />
            <span>Reações Elementais</span>
          </div>
          <div className="shop-desc">
            Fogo em alvos congelados causa <strong>Choque Térmico</strong> (+60% dano em área). Raio em alvos envenenados ativa <strong>Sobrecarga</strong> (+55% dano).
          </div>
        </div>
        <div className="shop-card">
          <div className="shop-name">
            <Sparkles size={15} />
            <span>Evoluções & Fusões</span>
          </div>
          <div className="shop-desc">
            Eleve uma arma ao <strong>Nível 8</strong> com sua relíquia passiva para evoluí-la. Certos pares evoluídos podem se fundir e liberar 1 slot de arma.
          </div>
        </div>
      </div>
    </div>
  );
}
