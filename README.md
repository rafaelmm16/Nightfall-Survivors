# 🌙 Nightfall Survivors

Jogo web de sobrevivência gótica e ação roguelite estilo *Vampire Survivors*, construído com **Next.js 16**, **React 19**, **TypeScript** e **HTML5 Canvas 2D**.

🔗 **Jogar online:** [GitHub Pages](https://rafaelmm16.github.io/Nightfall-Survivors/)

---

## ✨ Recursos

- **10 Caçadores Únicos com Especiais Exclusivos:** jogue com **Alaric**, **Lyra**, **Gideon**, **Vesper**, **Ignis** e os campeões da loja (**Aurelia**, **Selene**, **Moros**, **Kaelen** e **Seraphina**), cada um com arma inicial, atributos, passiva e **Especial (Ultimate `Q`/`E`) próprio** (*Tempestade Carmesim*, *Chuva de Cometas*, *Bastião da Aurora*, *Mil Adagas*, *Cataclismo Vulcânico*, *Julgamento Solar*, *Zero Temporal*, *Ceifa do Eclipse*, *Prisão do Abismo* e *Espelho Infinito*).
- **26 Armas (22 Base + 4 Fusões Secretas) & 16 Passivos:** arsenal com até 8 níveis (incluindo *Pulso Estelar*, *Lança Carmesim*, *Chakram de Vento*, *Manto de Espinhos*, *Égide de Aparar* e *Corvo Arcano* autônomo com forma ascendida no Nv.5), evoluções supremas e **4 Fusões Secretas** (*Orbe Termo-Arcano*, *Ceifa Carmesim*, *Eclipse Astral* e *Vórtice de Almas*) — com **dicas de Evolução/Fusão direto nas cartas**, **Reroll gratuito + Reroll pago com Ouro**, **Poção de Cura com Ouro (`+35 HP`)** e **Banimento**.
- **16 Inimigos & 6 Chefes:** enfrente hordas crescentes (incluindo *Banshee Gritante*, *Cavaleiro Blindado*, *Parasita Sombrio*, *Bomber* e *Invocador*), minichefes com afixos (*Veloz*, *Vampírico*, *Explosivo*) e 6 chefes rotativos (*Senhor Vampiro*, *Arquilich*, *Golem de Ossos*, *Dragão de Cinzas*, *Ceifador Abissal* e *Hidra de Obsidiana*).
- **4 Modos de Jogo:**
  - **⏳ Caçada (10 min):** sobreviva até os 10 minutos finais antes da destruição do mundo.
  - **♾️ Modo Infinito:** armas, passivos e inimigos continuam escalando sem limite de nível.
  - **👑 Boss Rush:** chefes em sequência a cada `25s`.
  - **⚡ Modo Hiper (5 min):** `+35%` velocidade de movimento e `-20%` recarga das armas.
- **4 Cenários com Mapas Procedurais Orgânicos (`simplex-noise`) & Trilhas Próprias:**
  - **🪦 Cemitério da Madrugada:** calçamento gótico, obeliscos rúnicos, lápides, braseiros, vagalumes espectrais e tema gótico em Ré menor.
  - **🌋 Cripta Vulcânica (`+25% Ouro`):** estradas de obsidiana com magma, fissuras/gêiseres de lava, brasas ascendentes, zonas térmicas e tema Frígio acelerado.
  - **❄️ Picos Glaciais (`+20% XP`):** avenidas de gelo cristalino, pinheiros congelados, cristais arcanos, nevasca, zonas de geada e tema Dórico cristalino.
  - **🧪 Pântano Maldito (`+30% XP • +15% Ouro`):** passarelas de madeira sobre o brejo, caldeirões borbulhantes, cogumelos gigantes, esporos, poças ácidas e tema cromático sombrio.
- **4 Dificuldades, Maldições de Risco & Cartas de Arcana:** **Fácil**, **Normal**, **Difícil** e **Pesadelo**, com modificadores pré-partida (*Horda Frenética*, *Canhão de Vidro* e *Sem Misericórdia*) e **4 Cartas de Arcana** (*Multidão*, *Cataclismo*, *Colheita* e *Vento*).
- **Combate Dinâmico & Sistemas Avançados:**
  - **⚔️ Parry Ativo & Perfeito + Dash Ofensivo:** ativar a esquiva (`Espaço`/`Shift`) abre uma janela de **Parry Perfeito (`0.35s`)** com escudo hexagonal — aparar anula o dano, **reflete projéteis inimigos de volta como disparos teleguiados**, dispara onda de choque com lentidão, cura HP, reduz 50% da recarga do Dash e carrega o Especial.
  - **🔥 Multiplicador de Combo (até `400x+`):** exibido no centro inferior com barra de tempo ao vivo, concedendo até **`×2.00` XP & Ouro**, **`+25%` ATQ** em combate e recarga do Especial em marcos (`50x`, `100x`, `200x`, `400x`).
  - **👑 Economia Viva de Ouro:** além da loja, o **Poder de Midas** concede até `+30%` de Dano conforme o ouro acumulado na partida, e você pode gastar ouro em tempo real no Level-Up para **Reroll extra** ou **Poção de Cura**.
  - **🔥❄️⚡ Reações Elementais & Execução Crítica:** combine Queimadura + Congelamento (**Choque Térmico**) ou Eletricidade + Veneno (**Sobrecarga**), além de execução instantânea em inimigos comuns com HP baixo ao acertar críticos.
  - **Altares Interativos**, objetos destrutíveis, eventos noturnos, **Missões em Partida**, drops raros, setas indicadoras com margens seguras, **HUD Mobile dedicado sem sobreposições** e **minimapa adaptativo por bioma**.
- **Meta-Progressão, Forja, Personalização & Performance:**
  - **Mercador (4 Abas):** **15 Bênçãos Permanentes** com reembolso total, **Caçadores & Armas**, **🔥 Forja de Expedição (8 consumíveis de uso único)** e **✨ Personalização** completa (**Auras Míticas com sigilos orbitais**, **6 Rastros de Passos** e **4 Estilos de Números de Dano** com prévia ao vivo).
  - **Persistência & Polimento:** validação segura de save/backup com **`zod`**, histórico expandido para **50 caçadas** via **IndexedDB (`idb-keyval`)**, celebrações com **`canvas-confetti`**, efeitos sonoros sintetizados via **`zzfx`**, notificações **`sonner`** e ícones vetoriais **`lucide-react`**.
  - **Otimização:** grade espacial (`EnemySpatialGrid`) para colisões $O(1)$, consolidação automática de gemas de XP, remoção *swap-and-pop* e cache offscreen de gradientes e sprites.

---

## 🎮 Controles

| Ação | Teclado / Touch |
| :--- | :--- |
| **Movimentar** | `W` `A` `S` `D` ou `Setas` / Joystick virtual (mobile) |
| **Esquiva / Dash + Parry Ativo** | `Espaço`, `Shift` ou botão `💨 Dash` no HUD |
| **Especial Único do Caçador** | `Q`, `E` ou botão do Especial no HUD (quando em `100%`) |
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
    ├── audio.ts                  # Efeitos sonoros (ZzFX + Web Audio API) e trilhas por bioma
    ├── combatLoop.ts             # Atualização de projéteis e colisões otimizadas com grade espacial
    ├── data.ts                   # Barrel de re-exportação do catálogo (src/game/catalog/*)
    ├── engine.ts                 # Orquestração da simulação, 10 Especiais, pet autônomo e combos
    ├── engineHelpers.ts          # Sistemas de dano, Parry Perfeito, altares, eventos e missões
    ├── entities.ts               # Player, Enemy, Projectile, Pickup, Particle, FloatingText
    ├── gameIconsData.ts          # Barrel de re-exportação dos sprites (src/game/icons/*)
    ├── renderer.ts               # Renderização de entidades, auras orbitais, escudo Parry e pet
    ├── spatialGrid.ts            # Grade espacial O(1) para detecção de colisões e separação
    ├── spawner.ts                # Spawn de inimigos, partículas limitadas e itens espalhados
    ├── sprites.ts                # Cache offscreen de sprites em Canvas
    ├── storage.ts                # Persistência validada com Zod + histórico em IndexedDB (idb-keyval)
    ├── types.ts                  # Tipos compartilhados, Forja de Expedição e helpers
    ├── upgradePool.ts            # Pool de Level-Up, 4 fusões secretas e recompensas de baú
    ├── weapons.ts                # Lógica de disparo das 26 armas com alcance na área visível
    └── worldBackground.ts        # Geração orgânica (simplex-noise) e cache de tiles/brilhos do mapa
```

---

## 🌐 Deploy & Créditos

- **Deploy (GitHub Pages):** `next.config.ts` e `.github/workflows/deploy.yml` estão configurados com `output: 'export'`, `public/.nojekyll` e `basePath`/`assetPrefix` dinâmico (`NEXT_PUBLIC_BASE_PATH`) para publicar a pasta `out/` corretamente no GitHub Pages.
- **Arte & Áudio:** sprites 16×16 em pixel art renderizados via SVG e `<canvas>` com cache offscreen, além de efeitos sonoros e trilha procedural via Web Audio API.
