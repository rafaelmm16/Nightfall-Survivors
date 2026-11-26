<div align="center">

# 🌙 Nightfall Survivors

**Jogo web de sobrevivência gótica e ação roguelite estilo *Vampire Survivors*, construído com Next.js 16, React 19, TypeScript e HTML5 Canvas 2D.**

[![Jogar Online](https://img.shields.io/badge/🎮_Jogar_Online-GitHub_Pages-7c3aed?style=for-the-badge)](https://rafaelmm16.github.io/Nightfall-Survivors/)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-20232a?style=for-the-badge&logo=react&logoColor=61dafb)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vitest](https://img.shields.io/badge/Vitest-35_Tests-6e9f18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)

[Modos de Jogo](#-modos-de-jogo--co-op) •
[Arsenal & Fusões](#%EF%B8%8F-caçadores-arsenal--fusões-secretas) •
[Biomas & Chefes](#%EF%B8%8F-cenários-hordas--chefe-final) •
[Combate & Progressão](#-combate-dinâmico--meta-progressão) •
[Controles](#-controles) •
[Como Executar](#-como-executar-localmente) •
[Estrutura](#-estrutura-do-projeto)

</div>

---

## ✨ Visão Geral

**Nightfall Survivors** combina ação intensa contra hordas crescentes com combate ativo (**Parry Perfeito**, **Dash Ofensivo**, **Especiais Únicos** e **Reações Elementais**), mapas procedurais gerados com **`simplex-noise`**, **Co-op Local para 2 jogadores**, suporte nativo a **Gamepad com vibração (`dual-rumble`)**, **Menu Principal guiado em 3 passos** (com prévia de caçadores bloqueados, barra de orientação inteligente e termômetro ao vivo de risco/recompensa) e meta-progressão profunda com **Constelação de Talentos (4 ramos / 16 nós)**, **Forja de Expedição** e **Mercador Errante** em partida.

---

## 🎯 Modos de Jogo & Co-op

| Modo | Descrição |
| :--- | :--- |
| **⏳ Caçada (10 min)** | Sobreviva até o clímax da noite e enfrente o **Chefe Final em 3 Fases: O Senhor do Eclipse**. |
| **♾️ Modo Infinito** | Armas (incluindo Fusões Secretas), passivos e hordas escalam continuamente sem limite de nível. |
| **👑 Boss Rush** | Chefes rotativos surgem em sequência acelerada (`8s` inicial e a cada `18s` após derrotar) com atributos reforçados. |
| **⚡ Modo Hiper (5 min)** | Ritmo frenético com `+35%` de velocidade de movimento e `-20%` de recarga nas armas. |
| **📅 Corrida Diária (Daily Seed)** | Seed determinística diária com bioma, dificuldade e **2 mutadores rotativos** (*Velocidade Turbo*, *Aceleração Arcana*, *Febre do Ouro*, *Frenesi Crítico* ou *Impacto Colossal*). |
| **🎮 Co-op Local (2 Jogadores)** | Ativável no menu principal — **P1** joga com `WASD`/Controle e **P2** com as `Setas` na mesma tela, ambos exibidos no minimapa. |

- **4 Dificuldades:** **Fácil**, **Normal**, **Difícil** e **Pesadelo**.
- **3 Maldições de Risco:** modificadores pré-partida (*Horda Frenética*, *Canhão de Vidro* e *Sem Misericórdia*) que elevam o desafio e as recompensas.
- **4 Cartas de Arcana:** *Multidão* (`+1` projétil), *Cataclismo* (`+28%` área & dano explosivo), *Colheita* (HP e ouro a cada 30 abates) e *Vento* (`+25%` dano).

---

## ⚔️ Caçadores, Arsenal & Fusões Secretas

- **12 Caçadores Únicos com Sprites Animados & Especiais Exclusivos (`Q` / `E`):** jogue com **Alaric**, **Lyra**, **Gideon**, **Vesper**, **Ignis** e os campeões recrutáveis (**Aurelia**, **Selene**, **Moros**, **Kaelen**, **Seraphina**, **Valerius** e **Pyra**). Cada herói possui animação multi-frame (`idle`/`walk`), arma inicial, atributos, passiva própria e um **Especial (Ultimate)** dedicado:
  - *Tempestade Carmesim*, *Chuva de Cometas*, *Bastião da Aurora*, *Mil Adagas*, *Cataclismo Vulcânico*, *Julgamento Solar*, *Zero Temporal*, *Ceifa do Eclipse*, *Prisão do Abismo*, *Espelho Infinito*, *Aurora Purificadora* e *Erupção Solar*.
- **37 Armas (30 Base + 7 Fusões Secretas) & 20 Passivos:** armas com até 8 níveis, evoluções supremas e **Maestria Evoluída** (armas evoluídas e fusões continuam subindo de nível além do máximo em todos os modos), **dicas de Evolução/Fusão direto nas cartas de Level-Up**, além de **Reroll gratuito/com Ouro**, **Poção de Cura (`+35 HP`)**, **Banimento**, **baús focados em melhorias dos itens já equipados** e fila segura de múltiplos Level-Ups simultâneos. Inclui o *Corvo Arcano* autônomo com forma ascendida no Nv. 5.

### 🔮 As 7 Fusões Secretas

Combinar duas armas evoluídas específicas cria uma arma mítica e **libera 1 slot no inventário**:

| Fusão Secreta | Ingredientes (Evoluídos) |
| :--- | :--- |
| **Orbe Termo-Arcano** | Fúria do Inferno + Zero Absoluto |
| **Ceifa Carmesim** | Lâmina Sanguinária + Lua Sangrenta |
| **Eclipse Astral** | Solstício Eterno + Trovão Celestial |
| **Vórtice de Almas** | Corrente do Abismo + Dança das Mil Lâminas |
| **Lança Supernova** | Supernova Cósmica + Empalador Eterno |
| **Eclipse Solar** | Excalibur Radiante + Tempestade Solar |
| **Tempestade Abissal** | Singularidade Abissal + Lança do Trovão |

---

## 🗺️ Cenários, Hordas & Chefe Final

### 4 Biomas Procedurais (`simplex-noise`) & Trilhas Próprias

| Cenário | Bônus | Destaques & Trilha Sonora |
| :--- | :--- | :--- |
| **🪦 Cemitério da Madrugada** | Padrão | Calçamento gótico, obeliscos rúnicos, lápides, braseiros, vagalumes espectrais e tema gótico em Ré menor. |
| **🌋 Cripta Vulcânica** | `+25% Ouro` | Estradas de obsidiana com magma, fissuras/gêiseres de lava, brasas ascendentes, zonas térmicas e tema Frígio acelerado. |
| **❄️ Picos Glaciais** | `+20% XP` | Avenidas de gelo cristalino, pinheiros congelados, cristais arcanos, nevasca, zonas de geada e tema Dórico cristalino. |
| **🧪 Pântano Maldito** | `+30% XP` • `+15% Ouro` | Passarelas de madeira sobre o brejo, caldeirões borbulhantes, cogumelos gigantes, esporos, poças ácidas e tema cromático sombrio. |

### 24 Inimigos (17 Comuns/Especiais + 7 Chefes)

- **Hordas & Minichefes:** 17 tipos de inimigos com **animação em 2 quadros** e **movimentação própria por arquétipo** (botes de predadores, zigue-zague de voadores/parasitas, cerco de conjuradores e cadência cambaleante de zumbis), além de minichefes com afixos (*Veloz*, *Vampírico*, *Explosivo*).
- **6 Chefes Rotativos:** *Senhor Vampiro*, *Arquilich*, *Golem de Ossos*, *Dragão de Cinzas*, *Ceifador Abissal* e *Hidra de Obsidiana* — escalonamento desafiador em todas as dificuldades (**Fácil**, **Normal**, **Difícil `+45% Ouro`** e **Pesadelo `+100% Ouro`**).
- **🌑 Chefe Final em 3 Fases — O Senhor do Eclipse:** encerra a partida em uma **Arena Rúnica** fechada e escalonada pela dificuldade e bioma:
  1. **Fase 1:** duelo direto contra o Senhor do Eclipse sem interferência de hordas comuns.
  2. **Fase 2 (`≤ 65% HP`):** invoca **3 Pilares de Obsidiana** (vulneráveis a projéteis, armas corpo a corpo/AoE e Especiais) que reduzem em 75% o dano no chefe até serem destruídos.
  3. **Fase 3 (`≤ 32% HP`):** entra em fúria e ativa **Lasers do Eclipse** rotativos sobre a arena.

---

## 🔥 Combate Dinâmico & Meta-Progressão

### Sistemas de Combate em Partida
- **⚔️ Parry Ativo & Perfeito + Dash Ofensivo:** esquivar (`Espaço`/`Shift`) abre uma janela de **Parry Perfeito (`0,35s`)** com escudo hexagonal — anula o dano, **reflete o projétil inimigo de volta como disparo teleguiado**, dispara onda de choque com lentidão, cura HP/Escudo, reduz 50% da recarga do Dash e carrega o Especial.
- **🔥 Multiplicador de Combo (até `400x+`) & Especial Cadenciado:** barra ao vivo no centro inferior que concede até **`×2.00` XP & Ouro**, **`+25%` ATQ** e recarga do Especial em marcos (`50x`, `100x`, `200x`, `400x`). Ao atingir `100%`, um banner luminoso surge na tela e desaparece suavemente.
- **🛒 Mercador Errante:** surge periodicamente no mapa oferecendo **Relíquias exclusivas da partida** (*Crítico Explosivo*, *Ímã Cósmico*), *Pacto de Sangue*, *Baú do Contrabandista* e *Elixir Supremo* (HP + Escudo completo).
- **🔥❄️⚡ Reações Elementais & Execução Crítica:** combine Queimadura + Congelamento (**Choque Térmico**) ou Eletricidade + Veneno (**Sobrecarga**) — compatível também com Fusões Secretas — além de execução crítica instantânea em inimigos comuns com HP baixo.
- **👑 Economia Viva de Ouro:** o **Poder de Midas** concede até `+30%` de Dano conforme o ouro acumulado na partida, e você pode gastá-lo em tempo real no Level-Up ou no Mercador Errante.
- **Mundo Interativo:** altares, objetos destrutíveis, eventos noturnos, missões em partida, drops raros, setas indicadoras com margens seguras, **HUD Mobile dedicado** e **minimapa adaptativo por bioma** (com P2 e power-ups raros).

### Menu Inteligente, Meta-Progressão & Engenharia
- **🧭 Menu Principal Guiado (3 Passos):** fluxo organizado em **1. Escolha o Caçador** (com filtros e prévia interativa de heróis bloqueados) → **2. Ficha do Caçador** (mostrando delta de bônus permanentes da Loja + Talentos) → **3. Preparar Expedição** (dividido em `Básico` e `Extras`), com **barra de orientação contextual** e **termômetro ao vivo de Ouro, XP e Ameaça**.
- **🌌 Constelação de Talentos (4 Ramos · 16 Nós):** árvore permanente ramificada em diamante nos caminhos de **Carnificina**, **Bastião**, **Arcano** e **Sombra**, com reembolso individual seguro ou total e **4 Pedras Angulares (Keystones)**: *Super-Crítico*, *Reflexo Sombrio*, *Eco Supremo* e *Colheita Sombria*.
- **🏪 Mercador (4 Abas):** **20 Bênçãos Permanentes** com reembolso total, **Caçadores & Armas**, **🔥 Forja de Expedição (8 consumíveis de uso único com reembolso antes da partida)** e **✨ Personalização** (**7 Auras** incluindo Auras Míticas com sigilos orbitais, **6 Rastros de Passos** e **4 Estilos de Números de Dano** com prévia ao vivo).
- **📜 Grimório (com busca e filtros), Bestiário, Diárias & 12 Conquistas:** acompanhe descobertas, receitas de fusão, histórico expandido de **50 caçadas** via **IndexedDB (`idb-keyval`)**, gravação redundante (`localStorage` + `IndexedDB`) com diagnóstico de save e backup/restauração com schema **`zod`** tolerante a falhas.
- **🔊 Áudio & Feedback:** efeitos sonoros sintetizados via **`zzfx`**, trilhas procedurais por bioma na **Web Audio API** (com proteção contra `AudioContext` suspenso/fechado), celebrações com **`canvas-confetti`**, notificações **`sonner`** e ícones vetoriais **`lucide-react`**.
- **⚡ Otimização:** grade espacial (`EnemySpatialGrid`) para colisões $O(1)$, despawn de inimigos distantes, consolidação automática de gemas de XP, remoção *swap-and-pop* e cache offscreen de gradientes e sprites.

---

## 🎮 Controles

| Ação | Teclado (P1 / P2 Co-op) | Gamepad (com vibração) | Mobile / Touch |
| :--- | :--- | :--- | :--- |
| **Movimentar** | `W` `A` `S` `D` ou `Setas` *(P2 usa `Setas` no Co-op)* | Analógico Esquerdo / D-Pad | Joystick virtual |
| **Dash + Parry Perfeito** | `Espaço` ou `Shift` | `A` ou `RB` | Botão `DASH` no HUD |
| **Especial do Caçador** | `Q` ou `E` *(em `100%`)* | `Y` ou `LB` | Botão `ULT` no HUD |
| **Escolher Carta (Level-Up)** | `1`, `2`, `3` (`R` rerolla · `H` poção) ou clique | `X`/`LB` (1), `A` (2), `B`/`RB` (3) | Toque na carta |
| **Baú / Mercador / Game Over** | `Enter`/`Espaço` coleta · `Enter`/`R` reinicia · `ESC`/`M` sai | `A` coletar/reiniciar · `B` fechar/menu | Toque no botão |
| **Pausar / Continuar** | `ESC` ou `P` | `Start` *(ou `B` para retomar)* | Botão de pausa no HUD |
| **Menu Principal** | `Enter` inicia caçada · `ESC` volta à Caçada | — | Navegação por abas |
| **Alternar Som** | `M` | — | Controle no menu/pausa |
| **Modo Desenvolvedor** | `F9` ou 5 cliques no emblema do menu | — | 5 toques no emblema |

---

## 🚀 Como Executar Localmente

### Pré-requisitos
- **Node.js 20+** e **npm**

### Instalação e servidor de desenvolvimento
```bash
git clone https://github.com/rafaelmm16/Nightfall-Survivors.git
cd Nightfall-Survivors
npm install
npm run dev
```
Acesse `http://localhost:3000` no navegador.

### Scripts disponíveis
```bash
npm test            # Executa a suíte de 35 testes unitários (Vitest)
npm run typecheck   # Verificação de tipos TypeScript (tsc --noEmit)
npm run build       # Gera o build estático de produção (pasta out/)
```

---

## 📁 Estrutura do Projeto

```text
src/
├── app/
│   ├── globals.css                 # Variáveis globais, paleta gótica, reset e imports
│   ├── icon.svg                    # Ícone da guia do navegador
│   ├── layout.tsx                  # Fontes (Cinzel, Barlow, JetBrains Mono) e metadados
│   └── page.tsx                    # Página principal
├── styles/
│   ├── hud.css                     # Estilos do HUD em partida e modo mobile
│   ├── menu.css                    # Estilos e responsividade do Menu Principal guiado
│   └── modals.css                  # Modais de Level-Up, Baú, Mercador, Pausa e Game Over
├── hooks/
│   ├── useGameInput.ts             # Teclado, atalhos anti-repeat e eventos de foco/visibilidade
│   ├── useGamepad.ts               # Polling de Gamepad (analógico, modais, desconexão e dual-rumble)
│   └── useMetaProgress.ts          # Loja, constelação, progresso em lote, conquistas e save
├── components/
│   ├── menu/
│   │   ├── BestiaryTab.tsx         # Aba Bestiário com filtros e escalonamento por dificuldade
│   │   ├── CodexTab.tsx            # Aba Grimório, busca, filtros & 7 Fusões Secretas
│   │   ├── ConstellationTab.tsx    # Aba Constelação de Talentos (4 ramos, 16 nós & 4 Keystones)
│   │   ├── DailyTab.tsx            # Aba Missões Diárias, Conquistas & Backup Save
│   │   ├── MenuPopovers.tsx        # Histórico/Recorde, Guia Rápido, Configurações & Diagnóstico de Save
│   │   └── ShopTab.tsx             # Aba Mercador (Bênçãos, Arsenal, Forja e Personalização)
│   ├── modals/
│   │   ├── ChestModal.tsx          # Abertura de Baús (Comum, Raro, Mítico e Evolução)
│   │   ├── GameOverModal.tsx       # Relatório Pós-Partida, Dano/DPS por Arma (MVP) e Medalhas
│   │   ├── LevelUpModal.tsx        # Cartas de Level-Up com dicas de Evolução e Fusão Secreta
│   │   ├── MerchantModal.tsx       # Loja do Mercador Errante em partida
│   │   └── PauseModal.tsx          # Resumo de atributos, DPS em tempo real e áudio/vídeo
│   ├── DevHudPanel.tsx             # Painel Dev com seletor individual de armas, evoluções, secretas e passivos
│   ├── GameIcon.tsx                # Renderizador SVG 16×16 de ícones pixel art
│   ├── Hud.tsx                     # XP, HP, Escudo, Ultimate, Parry, inventário, combo e joystick
│   ├── MainMenu.tsx                # Menu guiado em 3 passos, prévia de heróis e termômetro de expedição
│   ├── Modals.tsx                  # Barrel de re-exportação dos modais
│   ├── SurvivorGame.tsx            # Coordenador do loop principal e estado da partida
│   └── UiGlyph.tsx                 # Glifos vetoriais de biomas, modos, dificuldades, arcanos e talentos
├── types/
│   └── zzfx.d.ts                   # Declaração de tipos para a biblioteca zzfx
└── game/
    ├── __tests__/
    │   └── game.test.ts            # Suíte com 35 testes unitários e de regressão (Vitest)
    ├── catalog/
    │   ├── enemies.ts              # Definições dos 24 inimigos e chefes
    │   ├── progression.ts          # 12 Caçadores, 20 passivos, 20 bênçãos, biomas, conquistas e maldições
    │   ├── types.ts                # Tipos do catálogo de dados
    │   └── weapons.ts              # Definições e escalonamento das 37 armas
    ├── icons/
    │   ├── characterSprites.ts     # Sprites 16×16 animados (idle/walk) dos 12 caçadores
    │   ├── core.ts                 # Helpers de conversão SVG/Canvas e paleta base
    │   ├── enemySprites.ts         # Sprites 16×16 dos 24 inimigos e chefes
    │   ├── itemSprites.ts          # Sprites 16×16 de passivos, bênçãos e pickups
    │   ├── propSprites.ts          # Sprites 16×16 dos objetos e estruturas dos 4 biomas
    │   └── weaponSprites.ts        # Sprites 16×16 das armas, evoluções, fusões e projéteis
    ├── render/
    │   ├── renderEffects.ts        # Ataques especiais, garras, correntes, partículas e textos flutuantes
    │   ├── renderMinimap.ts        # Minimapa adaptativo por bioma (com P2 e drops) e setas off-screen
    │   └── renderWorldEntities.ts  # Zonas de bioma, altares, mercador, arena e overlay do Eclipse
    ├── audio.ts                    # Efeitos sonoros (ZzFX + Web Audio API) e trilhas por bioma
    ├── combatLoop.ts               # Projéteis, movimentação por arquétipo, despawn e colisões
    ├── constellation.ts            # Árvore de Talentos (Carnificina, Bastião, Arcano e Sombra)
    ├── dailySeed.ts                # Gerador determinístico (hash unsigned) da Corrida Diária
    ├── data.ts                     # Barrel de re-exportação do catálogo
    ├── engine.ts                   # Loop da simulação, Co-op local, fila de level-up e combos
    ├── engineHelpers.ts            # Dano, Parry Perfeito, altares, eventos e missões
    ├── entities.ts                 # Player, Enemy (animações orgânicas), Projectile, Pickup e efeitos
    ├── finalBoss.ts                # Arena Rúnica, pilares e fases do Chefe Final (Senhor do Eclipse)
    ├── gameIconsData.ts            # Barrel de re-exportação dos sprites
    ├── merchant.ts                 # Spawn e ofertas do Mercador Errante em partida
    ├── renderer.ts                 # Entidades, auras orbitais, escudo Parry, pet e pós-efeitos
    ├── spatialGrid.ts              # Grade espacial O(1) para colisões e separação
    ├── spawner.ts                  # Spawn de inimigos, escalonamento de dificuldade e itens no mapa
    ├── sprites.ts                  # Cache offscreen de sprites (com 2 quadros para mobs) em Canvas
    ├── storage.ts                  # Persistência tolerante com Zod + fallback/histórico em IndexedDB
    ├── types.ts                    # Tipos compartilhados, Forja de Expedição e helpers
    ├── ultimates.ts                # Lógica dos 12 Especiais exclusivos dos caçadores
    ├── upgradePool.ts              # Pool de Level-Up, Maestria Evoluída, 7 Fusões Secretas e baús
    ├── weapons.ts                  # Lógica de disparo das 37 armas na área visível
    └── worldBackground.ts          # Geração orgânica (simplex-noise), clima e cache de tiles
```

---

## 🌐 Deploy & Créditos

- **Deploy automático (GitHub Pages):** [`next.config.ts`](next.config.ts) e [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) estão configurados com `output: 'export'`, `public/.nojekyll` e `basePath`/`assetPrefix` dinâmico (`NEXT_PUBLIC_BASE_PATH`) para publicar a pasta `out/` automaticamente no GitHub Pages.
- **Arte & Áudio:** sprites 16×16 em pixel art renderizados via SVG e `<canvas>` com cache offscreen, além de efeitos sonoros sintetizados (`zzfx`) e trilhas procedurais via Web Audio API.
