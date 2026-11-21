'use client';

import React from 'react';
import { formatTime, GameSettings, HighScore, MetaProgress, RunHistoryEntry } from '@/game/types';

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
          <span className="mm-section-tag">AJUSTES DO SISTEMA</span>
          <h2>Configurações de Áudio, Vídeo & Dados</h2>
          <p>Personalize volumes, efeitos visuais de combate e gerencie o backup do seu progresso.</p>
        </div>
      </div>

      <div className="shop-grid">
        <div className="shop-card">
          <div className="shop-name">🎵 Volume da Música ({Math.round(settings.musicVol * 100)}%)</div>
          <div className="shop-desc">Ajusta o volume da trilha sonora procedural gótica durante as caçadas.</div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(settings.musicVol * 100)}
            onChange={(e) => onUpdateSettings?.({ musicVol: Number(e.target.value) / 100 })}
            style={{ width: '100%', accentColor: '#fbbf24', cursor: 'pointer' }}
          />
        </div>

        <div className="shop-card">
          <div className="shop-name">🔊 Efeitos Sonoros SFX ({Math.round(settings.sfxVol * 100)}%)</div>
          <div className="shop-desc">Ajusta o volume dos disparos, impactos, coleta de gemas e alertas de chefes.</div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(settings.sfxVol * 100)}
            onChange={(e) => onUpdateSettings?.({ sfxVol: Number(e.target.value) / 100 })}
            style={{ width: '100%', accentColor: '#fbbf24', cursor: 'pointer' }}
          />
        </div>

        <div className="shop-card">
          <div className="shop-name">🔢 Números de Dano Flutuantes</div>
          <div className="shop-desc">Exibe o valor de dano, críticos e reações elementais acima dos inimigos atingidos.</div>
          <button
            type="button"
            className={`shop-buy-btn ${settings.showDamageNumbers ? 'can-buy' : ''}`}
            onClick={() => onUpdateSettings?.({ showDamageNumbers: !settings.showDamageNumbers })}
          >
            {settings.showDamageNumbers ? '✓ ATIVADO' : 'DESATIVADO'}
          </button>
        </div>

        <div className="shop-card">
          <div className="shop-name">💥 Tremor de Tela (Screen Shake)</div>
          <div className="shop-desc">Vibração de impacto na câmera ao derrotar chefes, usar a Supernova ou sofrer dano.</div>
          <button
            type="button"
            className={`shop-buy-btn ${settings.screenShake ? 'can-buy' : ''}`}
            onClick={() => onUpdateSettings?.({ screenShake: !settings.screenShake })}
          >
            {settings.screenShake ? '✓ ATIVADO' : 'DESATIVADO'}
          </button>
        </div>

        <div className="shop-card">
          <div className="shop-name">⚡ Partículas Reduzidas (Modo Performance)</div>
          <div className="shop-desc">Reduz a quantidade de partículas em explosões e hordas densas para maior fluidez.</div>
          <button
            type="button"
            className={`shop-buy-btn ${settings.reducedParticles ? 'can-buy' : ''}`}
            onClick={() => onUpdateSettings?.({ reducedParticles: !settings.reducedParticles })}
          >
            {settings.reducedParticles ? '✓ ATIVADO' : 'DESATIVADO'}
          </button>
        </div>

        {(onExportSave || onImportSave) && (
          <div className="shop-card">
            <div className="shop-name">💾 Backup de Progresso (JSON)</div>
            <div className="shop-desc">Exporte ou restaure seu código de save com ouro, conquistas e desbloqueios.</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {onExportSave && (
                <button type="button" className="shop-buy-btn can-buy" onClick={onExportSave}>
                  📤 EXPORTAR
                </button>
              )}
              {onImportSave && (
                <button type="button" className="shop-buy-btn" onClick={onImportSave}>
                  📥 IMPORTAR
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
          <span className="mm-section-tag">MEMORIAL DOS CAÇADORES</span>
          <h2>Recorde Supremo & Histórico de Partidas</h2>
          <p>Acompanhe seu melhor desempenho, estatísticas vitalícias acumuladas e suas últimas expedições.</p>
        </div>
      </div>

      {/* High Score Highlight Banner */}
      <div
        className="shop-card"
        style={{
          marginBottom: 14,
          borderColor: 'rgba(251, 191, 36, 0.55)',
          background: 'linear-gradient(155deg, rgba(46, 28, 14, 0.72), rgba(14, 11, 22, 0.96))',
        }}
      >
        <span className="mm-section-tag">🏆 RECORDE SUPREMO REGISTRADO</span>
        {highScore && highScore.time > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, marginTop: 6 }}>
            <div className="bestiary-stat">
              <span>⏳ Maior Sobrevivência</span>
              <strong style={{ fontSize: 16, color: '#fde047' }}>{formatTime(highScore.time)}</strong>
            </div>
            <div className="bestiary-stat">
              <span>💀 Abates no Recorde</span>
              <strong style={{ fontSize: 16, color: '#f8fafc' }}>{highScore.kills.toLocaleString('pt-BR')}</strong>
            </div>
            <div className="bestiary-stat">
              <span>🌟 Nível no Recorde</span>
              <strong style={{ fontSize: 16, color: '#c084fc' }}>Nível {highScore.level}</strong>
            </div>
          </div>
        ) : (
          <div className="shop-desc">Nenhuma caçada registrada ainda. Inicie uma partida para gravar seu recorde!</div>
        )}
      </div>

      <div className="nf-shop-section-title">Estatísticas Vitalícias</div>
      <div className="shop-grid" style={{ marginBottom: 18 }}>
        <div className="shop-card">
          <span className="mm-section-tag">TOTAL ACUMULADO</span>
          <div className="shop-name">💀 {stats.totalKills.toLocaleString('pt-BR')} Abates</div>
          <div className="shop-desc">Criaturas das trevas eliminadas em todas as suas partidas.</div>
        </div>
        <div className="shop-card">
          <span className="mm-section-tag">CAÇADOR DE TITÃS</span>
          <div className="shop-name">👑 {stats.totalBosses} Chefes Derrotados</div>
          <div className="shop-desc">Senhores da noite abatidos em combate direto.</div>
        </div>
        <div className="shop-card">
          <span className="mm-section-tag">MESTRE DA FORJA</span>
          <div className="shop-name">⚡ {stats.totalEvos} Armas Evoluídas</div>
          <div className="shop-desc">Evoluções supremas e fusões secretas despertadas.</div>
        </div>
        <div className="shop-card">
          <span className="mm-section-tag">SEQUÊNCIA MORTAL</span>
          <div className="shop-name">🔥 {stats.maxCombo ?? 0}x Maior Combo</div>
          <div className="shop-desc">Maior cadeia ininterrupta de abates alcançada.</div>
        </div>
        <div className="shop-card">
          <span className="mm-section-tag">ASCENSÃO</span>
          <div className="shop-name">🌟 Nível {stats.maxLevel ?? 1}</div>
          <div className="shop-desc">Maior nível de poder atingido por um caçador em partida.</div>
        </div>
        <div className="shop-card">
          <span className="mm-section-tag">DESAFIANTE</span>
          <div className="shop-name">☠️ {formatTime(stats.curseSurvived ?? 0)} sob Maldição</div>
          <div className="shop-desc">Maior tempo sobrevivido com ao menos uma Maldição de Risco ativa.</div>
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
                  ⚔️ {r.charName} <span style={{ color: '#c084fc', fontSize: 12 }}>• Nv.{r.level}</span>
                </div>
                <div className="nf-daily-meta">
                  <span>🗺️ {r.mapName}</span>
                  <span>📅 {r.date}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', fontWeight: 800, fontSize: 13 }}>
                <span style={{ color: '#38bdf8' }}>⏳ {formatTime(r.elapsed)}</span>
                <span style={{ color: '#f8fafc' }}>💀 {r.kills}</span>
                <span style={{ color: '#fbbf24' }}>🪙 +{r.gold}</span>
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
          <span className="mm-section-tag">MANUAL DO CAÇADOR</span>
          <h2>Teclas, Atalhos & Mecânicas Avançadas</h2>
          <p>Domine os comandos de teclado/touch e as sinergias de combate para sobreviver à madrugada.</p>
        </div>
      </div>

      <div className="nf-shop-section-title">Comandos & Atalhos</div>
      <div className="shop-grid" style={{ marginBottom: 18 }}>
        <div className="shop-card">
          <div className="shop-name">🕹️ Movimentação</div>
          <div className="shop-desc">
            Use <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> ou as <kbd>Setas</kbd> no teclado. No celular/tablet, arraste em qualquer ponto da tela para usar o joystick virtual.
          </div>
        </div>
        <div className="shop-card">
          <div className="shop-name">💨 Esquiva / Dash Ofensivo</div>
          <div className="shop-desc">
            Pressione <kbd>Espaço</kbd> ou <kbd>Shift</kbd> (ou toque em <strong>💨 Dash</strong> no HUD). Concede invulnerabilidade breve e causa dano/repulsão nos inimigos atravessados.
          </div>
        </div>
        <div className="shop-card">
          <div className="shop-name">⚡ Supernova Astral (Supremo)</div>
          <div className="shop-desc">
            Ao carregar <strong>100%</strong> abatendo inimigos, pressione <kbd>Q</kbd> ou <kbd>E</kbd> (ou toque em <strong>⚡ SUPREMO</strong>) para detonar a horda, limpar projéteis e atrair gemas.
          </div>
        </div>
        <div className="shop-card">
          <div className="shop-name">⬆️ Escolha Rápida & Pausa</div>
          <div className="shop-desc">
            Use <kbd>1</kbd>, <kbd>2</kbd> ou <kbd>3</kbd> para escolher cartas no Level-Up. Pressione <kbd>M</kbd> para mutar o áudio e <kbd>ESC</kbd> ou <kbd>P</kbd> para pausar.
          </div>
        </div>
      </div>

      <div className="nf-shop-section-title">Mecânicas de Combate</div>
      <div className="shop-grid">
        <div className="shop-card">
          <div className="shop-name">⚔️ Sistema de Parry</div>
          <div className="shop-desc">
            Seus projéteis podem destruir disparos inimigos no ar (<strong>Parry de Ataque</strong>). Com a bênção <em>Reflexo de Aparar</em> ou a relíquia <em>Égide de Aparar</em>, você também apara golpes recebidos e contra-ataca em área!
          </div>
        </div>
        <div className="shop-card">
          <div className="shop-name">❄️🔥 Reações Elementais</div>
          <div className="shop-desc">
            Atingir inimigos congelados com Fogo ativa <strong>Choque Térmico</strong> (+60% dano em área). Atingir inimigos envenenados com Raio ativa <strong>Sobrecarga</strong> (+55% dano).
          </div>
        </div>
        <div className="shop-card">
          <div className="shop-name">🌟 Evoluções & Fusões Secretas</div>
          <div className="shop-desc">
            Eleve uma arma ao <strong>Nível 8</strong> com sua relíquia passiva para evoluí-la (★). Combinar certos pares de armas evoluídas desbloqueia <strong>Fusões Secretas</strong> que liberam 1 slot!
          </div>
        </div>
      </div>
    </div>
  );
}
