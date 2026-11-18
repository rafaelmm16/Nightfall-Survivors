# 🌙 Nightfall Survivors

Jogo web de sobrevivência gótica e ação roguelite estilo *Vampire Survivors*, construído com **Next.js 16**, **React 19**, **TypeScript** e **HTML5 Canvas 2D**.

🔗 **Jogar online:** [GitHub Pages](https://rafaelmm16.github.io/Nightfall-Survivors/)

---

## ✨ Recursos

- **10 Caçadores Únicos:** jogue com **Alaric**, **Lyra**, **Gideon**, **Vesper**, **Ignis** e os campeões da loja (**Aurelia**, **Selene**, **Moros**, **Kaelen** e **Seraphina**), cada um com arma inicial, atributos, passiva e animação própria no menu.
- **24 Armas (20 Base + 4 Fusões Secretas) & 15 Passivos:** arsenal com até 8 níveis (incluindo *Chakram de Vento*, *Manto de Espinhos* e *Familiar Espectral*), evoluções supremas e **4 Fusões Secretas** (*Orbe Termonuclear*, *Ceifa Carmesim*, *Eclipse Astral* e *Vórtice das Almas*) que combinam duas armas evoluídas e liberam 1 slot — além de **Reroll (`3x`)**, **Banimento (`2x`)** e **Onda de Repulsão** ao fechar o Level-Up.
- **16 Inimigos & 6 Chefes:** enfrente hordas crescentes (incluindo *Banshee Gritante*, *Cavaleiro Blindado*, *Parasita Sombrio*, *Bomber* e *Invocador*), minichefes com afixos (*Veloz*, *Vampírico*, *Explosivo*) e 6 chefes rotativos (*Senhor Vampiro*, *Arquilich*, *Golem de Ossos*, *Dragão de Cinzas*, *Ceifador Abissal* e *Hidra de Obsidiana*).
- **4 Modos de Jogo:**
  - **⏳ Caçada (10 min):** sobreviva até os 10 minutos finais antes da destruição do mundo.
  - **♾️ Modo Infinito:** armas, passivos e inimigos continuam escalando sem limite de nível.
  - **👑 Boss Rush:** chefes em sequência a cada `25s`.
  - **⚡ Modo Hiper (5 min):** `+35%` velocidade de movimento e `-20%` recarga das armas.
- **4 Cenários com Mapas Procedurais Únicos & Perigos de Bioma:**
  - **🪦 Cemitério da Madrugada:** calçamento gótico, obeliscos rúnicos, lápides, braseiros e vagalumes espectrais.
  - **🌋 Cripta Vulcânica (`+25% Ouro`):** estradas de obsidiana com magma, fissuras/gêiseres de lava, brasas ascendentes e zonas de erupção térmica.
  - **❄️ Picos Glaciais (`+20% XP`):** avenidas de gelo cristalino, pinheiros congelados, cristais arcanos, nevasca e zonas de geada.
  - **🧪 Pântano Maldito (`+30% XP • +15% Ouro`):** passarelas de madeira sobre o brejo, caldeirões borbulhantes, cogumelos gigantes, esporos e poças ácidas.
- **4 Dificuldades, Maldições de Risco & Cartas de Arcana:** **Fácil**, **Normal**, **Difícil** e **Pesadelo**, com modificadores pré-partida (*Horda Frenética*, *Canhão de Vidro* e *Sem Misericórdia*) e **3 Cartas de Arcana** (*I - O Vampiro*, *II - O Berserker* e *III - O Alquimista*).
- **Combate Dinâmico & Sistemas Avançados:**
  - **⚡ Supernova Astral (Ultimate):** carregue até `100%` abatendo inimigos e ative com `Q`, `E` ou botão no HUD para detonar toda a tela e ganhar invencibilidade temporária.
  - **⚔️ Aparar (Parry) & Dash Ofensivo:** bloqueie golpes no instante do impacto para anular o dano e contra-atacar com onda de choque (`350%` ATQ + atordoamento), ou atravesse inimigos com a esquiva (`Espaço`/`Shift`) causando dano e lentidão.
  - **🔥❄️⚡ Reações Elementais & Execução Crítica:** combine Queimadura + Congelamento para causar **Choque Térmico**, ou Eletricidade + elemento ativo para **Sobrecarga** em cadeia, além de execução instantânea em inimigos comuns com HP baixo ao acertar críticos.
  - **Altares Interativos** (*Fúria*, *Fonte Sagrada* e *Obelisco Dourado*), objetos destrutíveis, eventos noturnos, **Missões em Partida**, drops raros (*Ampulheta*, *Frenesi*, *Ímã Global*, *Rosário Astral*), setas indicadoras de baús e **minimapa adaptativo por bioma**.
- **Meta-Progressão, Personalização & Menu Command Deck:**
  - **Mercador (4 Abas):** **Bênçãos** permanentes com reembolso total (incluindo *Reflexo de Aço / Parry*, *Pulso de Nível* e *Sobrecarga Astral*), **Caçadores**, **Arsenal** e aba exclusiva de **✨ Personalização** com prévia ao vivo das **Auras Cosméticas** no personagem selecionado.
  - **Missões Diárias & 10 Conquistas Permanentes** com recompensas em ouro, além de filtros rápidos no **Grimório** e **Bestiário**.
  - **Navegação Unificada:** abas dedicadas na barra principal para **📊 Histórico & Recorde**, **❓ Teclas** e **⚙️ Config** (volume de Música/SFX, números de dano, tremor de tela, partículas reduzidas e Backup JSON).

---

## 🎮 Controles

| Ação | Teclado / Touch |
| :--- | :--- |
| **Movimentar** | `W` `A` `S` `D` ou `Setas` / Joystick virtual (mobile) |
| **Esquiva / Dash Ofensivo** | `Espaço`, `Shift` ou botão `💨 Dash` no HUD |
| **Ultimate (Supernova Astral)** | `Q`, `E` ou botão `⚡ SUPERNOVA` no HUD (quando em `100%`) |
| **Escolher melhoria (Level-Up)** | `1`, `2`, `3` ou clique/toque na carta |
| **Alternar Som** | `M` |
| **Pausar / Continuar** | `ESC` ou `P` |
| **Modo Desenvolvedor (oculto)** | `F9` ou 5 cliques no emblema no menu principal |

---

## 🚀 Como Executar Localmente

### Pré-requisitos
- **Node.js** 20+ e **npm**

### Instalação e desenvolvimento
```bash
npm install
npm run dev
```
Acesse `http://localhost:3000` no navegador.

### Testes, verificação de tipos e build de produção
```bash
npm test
npm run typecheck
npm run build
```

---

## 📁 Estrutura do Projeto

```text
src/
├── app/
│   ├── globals.css               # Variáveis globais, reset e imports de estilos
│   ├── icon.svg                  # Ícone da guia do navegador
│   ├── layout.tsx                # Fontes e metadados
│   └── page.tsx                  # Página principal
├── styles/
│   ├── hud.css                   # Estilos do HUD em partida
│   ├── menu.css                  # Estilos e responsividade do Menu Principal
│   └── modals.css                # Modais de Level-Up, Baú, Pausa e Game Over
├── hooks/
│   ├── useGameInput.ts           # Gerenciamento de teclado, atalhos e eventos de foco/visibilidade
│   └── useMetaProgress.ts        # Estado de loja, diárias, conquistas, auras, configurações e save
├── components/
│   ├── menu/
│   │   ├── BestiaryTab.tsx       # Aba Bestiário com filtros
│   │   ├── CodexTab.tsx          # Aba Grimório, filtros & 4 Fusões Secretas
│   │   ├── DailyTab.tsx          # Aba Missões Diárias, Conquistas & Backup Save
│   │   ├── MenuPopovers.tsx      # Abas e painéis de Histórico/Recorde, Teclas e Configurações
│   │   └── ShopTab.tsx           # Aba Mercador (Bênçãos, Caçadores, Armas e Personalização)
│   ├── modals/
│   │   ├── ChestModal.tsx        # Modal de abertura de Baús (Comum, Raro, Mítico e Evolução)
│   │   ├── GameOverModal.tsx     # Relatório Pós-Partida, Dano/DPS por Arma (MVP) e Medalhas
│   │   ├── LevelUpModal.tsx      # Cartas de Level-Up com dicas de Evolução e Fusão Secreta
│   │   └── PauseModal.tsx        # Resumo de atributos, DPS em tempo real e ajustes de áudio/vídeo
│   ├── DevHudPanel.tsx           # Painel de ferramentas do Modo Desenvolvedor
│   ├── GameIcon.tsx              # Renderizador SVG de ícones RPG
│   ├── Hud.tsx                   # Barra de XP, HP, Ultimate, Parry, inventário com tooltips e joystick
│   ├── MainMenu.tsx              # Menu Command Deck (3 colunas) e navegação unificada
│   ├── Modals.tsx                # Barrel de re-exportação dos modais (src/components/modals/*)
│   └── SurvivorGame.tsx          # Coordenador do loop principal e estado da partida
└── game/
    ├── __tests__/
    │   └── game.test.ts          # Testes unitários (Vitest)
    ├── catalog/
    │   ├── enemies.ts            # Definições de inimigos e chefes
    │   ├── progression.ts        # Caçadores, passivos, biomas, conquistas, auras e maldições
    │   ├── types.ts              # Tipos do catálogo de dados
    │   └── weapons.ts            # Definições e escalonamento das armas e fusões
    ├── icons/
    │   ├── characterSprites.ts   # Sprites 16x16 dos 10 caçadores
    │   ├── core.ts               # Helpers de conversão SVG/Canvas e paleta base
    │   ├── enemySprites.ts       # Sprites 16x16 dos inimigos e chefes
    │   ├── itemSprites.ts        # Sprites 16x16 de passivos, bênçãos e pickups
    │   ├── propSprites.ts        # Sprites 16x16 dos objetos e estruturas dos 4 biomas
    │   └── weaponSprites.ts      # Sprites 16x16 das armas e fusões
    ├── render/
    │   ├── renderEffects.ts      # Renderização de ataques especiais, correntes, partículas e textos
    │   ├── renderMinimap.ts      # Minimapa adaptativo por bioma e setas indicadoras off-screen
    │   └── renderWorldEntities.ts # Renderização de zonas de bioma, altares, destrutíveis e pickups
    ├── audio.ts                  # Efeitos sonoros e trilha procedural (Web Audio API)
    ├── combatLoop.ts             # Atualização de projéteis e comportamento/colisão de inimigos
    ├── data.ts                   # Barrel de re-exportação do catálogo (src/game/catalog/*)
    ├── engine.ts                 # Orquestração da simulação, pickups e estado inicial
    ├── engineHelpers.ts          # Sistemas de dano, altares, destrutíveis, eventos e missões
    ├── entities.ts               # Player, Enemy, Projectile, Pickup, Particle, FloatingText
    ├── gameIconsData.ts          # Barrel de re-exportação dos sprites (src/game/icons/*)
    ├── renderer.ts               # Renderização de entidades, auras, efeitos, minimapa e setas
    ├── spawner.ts                # Spawn de inimigos, partículas e itens espalhados
    ├── sprites.ts                # Cache offscreen de sprites em Canvas
    ├── storage.ts                # Persistência em localStorage e export/import JSON
    ├── types.ts                  # Tipos compartilhados e helpers
    ├── upgradePool.ts            # Pool de Level-Up, fusões secretas e recompensas de baú
    ├── weapons.ts                # Lógica de disparo das armas
    └── worldBackground.ts        # Geração e renderização procedural de tiles e props do mapa
```

---

## 🌐 Deploy & Créditos

- **Deploy (GitHub Pages):** `next.config.ts` e `.github/workflows/deploy.yml` estão configurados com `output: 'export'`, `public/.nojekyll` e `basePath`/`assetPrefix` dinâmico (`NEXT_PUBLIC_BASE_PATH`) para publicar a pasta `out/` corretamente no GitHub Pages.
- **Arte & Áudio:** sprites 16×16 em pixel art renderizados via SVG e `<canvas>` com cache offscreen, além de efeitos sonoros e trilha procedural via Web Audio API.
