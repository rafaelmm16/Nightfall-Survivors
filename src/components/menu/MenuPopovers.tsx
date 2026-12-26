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
import { gameAudio, MUSIC_TRACKS, MusicTrackId } from '@/game/audio';
import { getStorageDiagnostics } from '@/game/storage';
import {
  AutoPickMode,
  formatTime,
  GameSettings,
  HighScore,
  MetaProgress,
  resolveAutoPickMode,
  RunHistoryEntry,
} from '@/game/types';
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
  const [previewTrack, setPreviewTrack] = React.useState<MusicTrackId | null>(() =>
    gameAudio.isMusicPlaying() ? gameAudio.getActiveTrack() : null,
  );

  const handlePreviewTrack = (trackId: MusicTrackId) => {
    if (previewTrack === trackId && gameAudio.isMusicPlaying()) {
      gameAudio.stopMusic();
      setPreviewTrack(null);
      return;
    }
    gameAudio.startTrack(trackId);
    setPreviewTrack(trackId);
  };

  return (
    <div className="mm-panel-scroll">
      <div className="mm-panel-header">
        <div>
          <h2>Configurações</h2>
          <p>Áudio, trilha sonora, efeitos visuais de combate e backup local do progresso.</p>
        </div>
      </div>

      <div className="shop-grid">
        <div className="shop-card">
          <div className="shop-name">
            <Music size={15} />
            <span>Música ({Math.round(settings.musicVol * 100)}%)</span>
          </div>
          <div className="shop-desc">Volume da trilha sonora no menu, biomas e batalhas contra chefes.</div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(settings.musicVol * 100)}
            onChange={(e) => {
              const v = Number(e.target.value) / 100;
              gameAudio.setMusicVolume(v);
              onUpdateSettings?.({ musicVol: v });
            }}
          />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 8 }}>
            {(Object.keys(MUSIC_TRACKS) as MusicTrackId[]).map((tId) => {
              const active = previewTrack === tId;
              return (
                <button
                  key={tId}
                  type="button"
                  className={`shop-buy-btn ${active ? 'can-buy' : 'toggle-off'}`}
                  style={{ padding: '4px 8px', fontSize: 10.5 }}
                  onClick={() => handlePreviewTrack(tId)}
                >
                  {active ? '■ ' : '▶ '}
                  {MUSIC_TRACKS[tId].label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="shop-card">
          <div className="shop-name">
            <Volume2 size={15} />
            <span>Efeitos Sonoros ({Math.round(settings.sfxVol * 100)}%)</span>
          </div>
          <div className="shop-desc">Volume de armas, críticos, reações elementais, dash, especiais e alertas.</div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(settings.sfxVol * 100)}
            onChange={(e) => {
              const v = Number(e.target.value) / 100;
              gameAudio.setSfxVolume(v);
              onUpdateSettings?.({ sfxVol: v });
            }}
          />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 8 }}>
            <button
              type="button"
              className="shop-buy-btn toggle-off"
              style={{ padding: '4px 8px', fontSize: 10.5 }}
              onClick={() => gameAudio.playEvolution()}
            >
              Testar Evolução
            </button>
            <button
              type="button"
              className="shop-buy-btn toggle-off"
              style={{ padding: '4px 8px', fontSize: 10.5 }}
              onClick={() => gameAudio.playParry(true)}
            >
              Testar Parry
            </button>
            <button
              type="button"
              className="shop-buy-btn toggle-off"
              style={{ padding: '4px 8px', fontSize: 10.5 }}
              onClick={() => gameAudio.playUltimate()}
            >
              Testar Especial
            </button>
          </div>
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

        <div className="shop-card">
          <div className="shop-name">
            <Sparkles size={15} />
            <span>Auto-Escolher Dádivas &amp; Baús</span>
          </div>
          <div className="shop-desc">
            Escolha entre seleção manual, automática após 6/6 slots, automática em tudo (inteligente) ou <strong>tudo automático e aleatório</strong> (dádivas e baús sem pausar).
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {(
              [
                { id: 'off', label: 'Manual' },
                { id: 'full_slots_smart', label: 'Auto 6/6' },
                { id: 'all_smart', label: 'Auto Tudo' },
                { id: 'all_random', label: 'Tudo Aleatório' },
              ] as Array<{ id: AutoPickMode; label: string }>
            ).map((opt) => {
              const active = resolveAutoPickMode(settings) === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`shop-buy-btn ${active ? 'can-buy' : 'toggle-off'}`}
                  style={{ flex: '1 1 46%', padding: '6px 8px', fontSize: 11 }}
                  onClick={() =>
                    onUpdateSettings?.({
                      autoPickMode: opt.id,
                      autoPickFullSlots: opt.id !== 'off',
                    })
                  }
                >
                  {active && <Check size={12} />} {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="shop-card">
          <div className="shop-name">
            <Gamepad2 size={15} />
            <span>Controles Mobile · Modo Canhoto</span>
          </div>
          <div className="shop-desc">
            Inverte os lados na tela touch: botões de Dash/Especial à esquerda e movimento à direita.
          </div>
          <button
            type="button"
            className={`shop-buy-btn ${settings.mobileLeftHanded ? 'can-buy' : 'toggle-off'}`}
            onClick={() => onUpdateSettings?.({ mobileLeftHanded: !settings.mobileLeftHanded })}
          >
            {settings.mobileLeftHanded ? (
              <>
                <Check size={12} /> CANHOTO
              </>
            ) : (
              'DESTRO (PADRÃO)'
            )}
          </button>
        </div>

        <div className="shop-card">
          <div className="shop-name">
            <Wind size={15} />
            <span>Joystick Touch ({settings.mobileJoystickMode === 'fixed' ? 'Fixo' : 'Flutuante'})</span>
          </div>
          <div className="shop-desc">
            Flutuante aparece onde o polegar toca; Fixo mantém o analógico ancorado no canto inferior.
          </div>
          <button
            type="button"
            className={`shop-buy-btn ${settings.mobileJoystickMode === 'fixed' ? 'can-buy' : 'toggle-off'}`}
            onClick={() =>
              onUpdateSettings?.({
                mobileJoystickMode: settings.mobileJoystickMode === 'fixed' ? 'floating' : 'fixed',
              })
            }
          >
            {settings.mobileJoystickMode === 'fixed' ? 'FIXO NO CANTO' : 'FLUTUANTE (PADRÃO)'}
          </button>
        </div>

        <div className="shop-card">
          <div className="shop-name">
            <Swords size={15} />
            <span>Tamanho Botões Touch ({Math.round((settings.mobileButtonScale ?? 1) * 100)}%)</span>
          </div>
          <div className="shop-desc">Ajusta o tamanho dos botões de Dash e Especial no celular.</div>
          <input
            type="range"
            min={85}
            max={120}
            step={5}
            value={Math.round((settings.mobileButtonScale ?? 1) * 100)}
            onChange={(e) => {
              onUpdateSettings?.({ mobileButtonScale: Number(e.target.value) / 100 });
            }}
          />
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

        <div className="shop-card">
          <div className="shop-name">
            <Shield size={15} />
            <span>Diagnóstico de Save</span>
          </div>
          {(() => {
            const diag = getStorageDiagnostics();
            return (
              <div className="shop-desc" style={{ lineHeight: 1.55 }}>
                <div>
                  localStorage:{' '}
                  <strong style={{ color: diag.localStorageOk ? '#4ade80' : '#f87171' }}>
                    {diag.localStorageOk ? 'Ativo' : 'Bloqueado'}
                  </strong>{' '}
                  · IndexedDB:{' '}
                  <strong style={{ color: diag.indexedDbAvailable ? '#4ade80' : '#fbbf24' }}>
                    {diag.indexedDbAvailable ? 'Disponível' : 'Indisponível'}
                  </strong>
                </div>
                <div>
                  Save gravado:{' '}
                  <strong>{diag.hasMetaKey ? `${diag.metaBytes} bytes` : 'Ainda não gravado'}</strong>
                </div>
              </div>
            );
          })()}
        </div>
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
          <h2>Guia Rápido · Teclas & Mecânicas</h2>
          <p>Domine os comandos de teclado, controle, co-op local e os sistemas de combate da noite.</p>
        </div>
      </div>

      <div className="nf-shop-section-title">Comandos (Teclado, Controle & Touch)</div>
      <div className="shop-grid" style={{ marginBottom: 18 }}>
        <div className="shop-card">
          <div className="shop-name">
            <Gamepad2 size={15} />
            <span>Movimentação & Co-op</span>
          </div>
          <div className="shop-desc">
            Use <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> ou <kbd>Setas</kbd> (ou analógico esquerdo/touch). No <strong>Co-op Local</strong>, P1 usa <kbd>WASD</kbd>/Controle e P2 usa as <kbd>Setas</kbd>.
          </div>
        </div>
        <div className="shop-card">
          <div className="shop-name">
            <Wind size={15} />
            <span>Dash + Parry Perfeito</span>
          </div>
          <div className="shop-desc">
            Pressione <kbd>Espaço</kbd>, <kbd>Shift</kbd> ou <kbd>A</kbd>/<kbd>RB</kbd> no controle para esquivar e abrir <strong>0,35s de Parry Perfeito</strong> que reflete projéteis e cura HP.
          </div>
        </div>
        <div className="shop-card">
          <div className="shop-name">
            <Zap size={15} />
            <span>Especial do Caçador</span>
          </div>
          <div className="shop-desc">
            Ao carregar <strong>100%</strong> abatendo inimigos, pressione <kbd>Q</kbd>, <kbd>E</kbd> ou <kbd>Y</kbd>/<kbd>LB</kbd> no controle para liberar a habilidade suprema.
          </div>
        </div>
        <div className="shop-card">
          <div className="shop-name">
            <Keyboard size={15} />
            <span>Atalhos Rápidos</span>
          </div>
          <div className="shop-desc">
            No Level-Up use <kbd>1</kbd>, <kbd>2</kbd>, <kbd>3</kbd> (ou <kbd>X</kbd>/<kbd>A</kbd>/<kbd>B</kbd> no controle). <kbd>M</kbd> silencia o áudio e <kbd>ESC</kbd>/<kbd>P</kbd> pausa.
          </div>
        </div>
      </div>

      <div className="nf-shop-section-title">Sistemas de Combate & Progressão</div>
      <div className="shop-grid">
        <div className="shop-card">
          <div className="shop-name">
            <Shield size={15} />
            <span>Parry & Contra-Ataque</span>
          </div>
          <div className="shop-desc">
            Aparar ataques no momento exato do Dash anula o dano, devolve projéteis teleguiados, reduz 50% da recarga do Dash e carrega o Especial.
          </div>
        </div>
        <div className="shop-card">
          <div className="shop-name">
            <Flame size={15} />
            <span>Reações Elementais</span>
          </div>
          <div className="shop-desc">
            Fogo em alvos congelados gera <strong>Choque Térmico</strong> (+60% dano em área). Raio em alvos envenenados ativa <strong>Sobrecarga</strong> (+55% dano).
          </div>
        </div>
        <div className="shop-card">
          <div className="shop-name">
            <Sparkles size={15} />
            <span>Evoluções & Fusões Secretas</span>
          </div>
          <div className="shop-desc">
            Eleve uma arma ao <strong>Nível 8</strong> com seu passivo correspondente para evoluí-la. Pares evoluídos específicos podem se fundir e liberar 1 slot de arma.
          </div>
        </div>
        <div className="shop-card">
          <div className="shop-name">
            <Crown size={15} />
            <span>Mercador Errante &amp; Chefe Final</span>
          </div>
          <div className="shop-desc">
            Procure o <strong>Mercador Errante</strong> no mapa para relíquias exclusivas da partida. No modo Caçada (10m), vença o <strong>Senhor do Eclipse</strong> em 3 fases.
          </div>
        </div>
        <div className="shop-card">
          <div className="shop-name">
            <Flame size={15} />
            <span>Relíquias Voláteis (Reação em Cadeia)</span>
          </div>
          <div className="shop-desc">
            Acerte ou dê <strong>Dash</strong> em <strong>Pólvora Rúnica</strong>, <strong>Cristais Criogênicos</strong>, <strong>Bobinas Voltaicas</strong> e <strong>Minas do Vazio</strong> espalhadas no mapa para detonar hordas e disparar <strong>Reações em Cadeia</strong> com ouro e carga de Especial extras!
          </div>
        </div>
        <div className="shop-card">
          <div className="shop-name">
            <Award size={15} />
            <span>Alvos Procurados (Jackpot Dourado)</span>
          </div>
          <div className="shop-desc">
            Durante a caçada, um <strong>Alvo Procurado</strong> coroado aparece com contagem regressiva. Abata-o antes que escape para explodir uma chuva de moedas, XP épico, +22% de Especial e um Orbe Raro garantido!
          </div>
        </div>
      </div>
    </div>
  );
}
