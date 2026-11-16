# 🌙 Nightfall Survivors

Jogo web de sobrevivência gótica e ação roguelite estilo *Vampire Survivors*, construído com **Next.js 16**, **React 19**, **TypeScript** e **HTML5 Canvas 2D**.

🔗 **Jogar online:** [GitHub Pages](https://rafaelmm16.github.io/Survivor-Game/)

---

## ✨ Recursos

- **8 Caçadores Únicos:** jogue com **Alaric**, **Lyra**, **Gideon**, **Vesper**, **Ignis** e os campeões compráveis na loja (**Aurelia**, **Selene** e **Moros**), cada um com arma inicial, atributos e passiva exclusivos.
- **17 Armas, 11 Passivos & Evoluções Supremas:** arsenal com até 8 níveis e evoluções lendárias ao combinar a arma no nível máximo com sua relíquia passiva correspondente (incluindo *Besta Sombria*, *Totem Solar*, *Lente Arcana*, *Fênix Eterna* e *Manto do Vento*) — além de **Reroll (`3x`)** e **Banimento (`2x`)** no Level-Up.
- **11 Inimigos & 6 Chefes:** enfrente hordas crescentes (incluindo *Lobisomem Alfa*, *Cão Infernal* e *Acólito Sombrio*) e 6 chefes rotativos (*Senhor Vampiro*, *Arquilich*, *Golem de Ossos*, *Dragão de Cinzas*, *Ceifador Abissal* e *Hidra de Obsidiana*).
- **2 Modos de Jogo:**
  - **⏳ Caçada (10 min):** sobreviva até os 10 minutos finais antes da destruição do mundo.
  - **♾️ Modo Infinito:** armas, passivos e inimigos continuam escalando sem limite de nível.
- **3 Biomas Selecionáveis:** **🪦 Cemitério da Madrugada**, **🌋 Cripta Vulcânica** (`+25% Ouro`, `+12% dano inimigo`) e **❄️ Picos Glaciais** (`+20% XP`, `+8% velocidade inimiga`).
- **4 Níveis de Dificuldade:** **Fácil**, **Normal**, **Difícil** e **Pesadelo**.
- **Combate Dinâmico & Mapa Vivo:**
  - **Esquiva / Dash ativo** (`Espaço` ou `Shift`) com breve invulnerabilidade.
  - **Chefes e Minichefes** com ataques em área telegrafados, projéteis e drop garantido de **Baús** (com chance de **1, 3 ou 5 power-ups**, ou opção de pular).
  - **Altares Interativos** pelo mapa (*Fúria*, *Fonte Sagrada* e *Obelisco Dourado*), além de setas indicadoras para baús fora da tela e **minimapa** em tempo real.
  - **Missões Dinâmicas em Partida** com barra de progresso no HUD e anel indicador no personagem.
- **Meta-Progressão Completa:**
  - **Mercador:** melhorias permanentes com reembolso total, além de personagens e armas para compra.
  - **Missões Diárias & Conquistas Permanentes:** contratos rotativos por data e honrarias vitalícias com recompensas em ouro.
  - **Histórico, DPS & Backup de Save:** tabela de DPS por arma e últimas caçadas no fim de jogo, mais **Exportar / Importar Save (JSON)**.
- **Áudio Procedural & Controles de Volume:** efeitos sonoros e trilha ambiente sombria via Web Audio API (que intensifica contra chefes), com sliders separados no menu de pausa.

---

## 🎮 Controles

| Ação | Teclado / Touch |
| :--- | :--- |
| **Movimentar** | `W` `A` `S` `D` ou `Setas` / Joystick virtual (mobile) |
| **Esquiva / Dash** | `Espaço`, `Shift` ou botão `💨 Dash` no HUD |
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
│   └── useMetaProgress.ts        # Estado de loja, diárias, conquistas, histórico e save
├── components/
│   ├── menu/
│   │   ├── BestiaryTab.tsx       # Aba Bestiário
│   │   ├── CodexTab.tsx          # Aba Grimório & Evoluções
│   │   ├── DailyTab.tsx          # Aba Missões Diárias, Conquistas & Backup Save
│   │   └── ShopTab.tsx           # Aba Mercador (Bênçãos, Caçadores e Armas)
│   ├── GameIcon.tsx              # Renderizador SVG de ícones RPG
│   ├── Hud.tsx                   # Barra de XP, HP, inventário, dash, missões e joystick
│   ├── MainMenu.tsx              # Menu principal e seletor de caçada/bioma
│   ├── Modals.tsx                # Modais de Level-Up, Baú, Pausa e Fim de Jogo
│   └── SurvivorGame.tsx          # Coordenador do loop principal e entradas
└── game/
    ├── __tests__/
    │   └── game.test.ts          # Testes unitários (Vitest)
    ├── audio.ts                  # Efeitos sonoros e trilha procedural (Web Audio API)
    ├── data.ts                   # Caçadores, armas, passivos, biomas, inimigos e conquistas
    ├── engine.ts                 # Loop de simulação, ondas, chefes, pickups e dash
    ├── engineHelpers.ts          # Sistemas de dano, altares, perigos de chefe e missões
    ├── entities.ts               # Player, Enemy, Projectile, Pickup, Particle, FloatingText
    ├── gameIconsData.ts          # Sprites 16x16 em pixel art (personagens, armas, inimigos e pickups)
    ├── renderer.ts               # Renderização do mundo, efeitos, minimapa e setas de baú
    ├── sprites.ts                # Cache offscreen de sprites em Canvas
    ├── storage.ts                # Persistência em localStorage e export/import JSON
    ├── types.ts                  # Tipos compartilhados e helpers
    └── weapons.ts                # Lógica de disparo das armas
```

---

## 🌐 Deploy & Créditos

- **Deploy (GitHub Pages):** `next.config.ts` e `.github/workflows/deploy.yml` estão configurados com `output: 'export'`, `public/.nojekyll` e `basePath`/`assetPrefix` dinâmico (`NEXT_PUBLIC_BASE_PATH`) para publicar a pasta `out/` corretamente no GitHub Pages.
- **Arte & Áudio:** sprites 16×16 em pixel art renderizados via SVG e `<canvas>` com cache offscreen, além de efeitos sonoros e trilha procedural via Web Audio API.
