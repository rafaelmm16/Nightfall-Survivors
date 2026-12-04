<div align="center">

# 🌙 Nightfall Survivors

**Jogo web de sobrevivência gótica e ação roguelite estilo _Vampire Survivors_, construído com Next.js 16, React 19, TypeScript, Canvas 2D + PixiJS v8 (WebGL), Motion, Zustand e Tone.js.**

[![Jogar Online](https://img.shields.io/badge/🎮_Jogar_Online-GitHub_Pages-7c3aed?style=for-the-badge)](https://rafaelmm16.github.io/Nightfall-Survivors/)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-20232a?style=for-the-badge&logo=react&logoColor=61dafb)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PixiJS](https://img.shields.io/badge/PixiJS-v8_WebGL-e91e63?style=for-the-badge)](https://pixijs.com/)
[![Vitest](https://img.shields.io/badge/Vitest-45_Tests-6e9f18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)

[Modos de Jogo](#-modos-de-jogo--co-op) •
[Arsenal & Fusões](#%EF%B8%8F-caçadores-arsenal--fusões-secretas) •
[Biomas & Chefes](#%EF%B8%8F-cenários-hordas--chefe-final) •
[Combate & Progressão](#-combate-dinâmico--meta-progressão) •
[Áudio & Animações](#-áudio-trilha-sonora--animações) •
[Controles](#-controles) •
[Como Executar](#-como-executar-localmente) •
[Estrutura](#-estrutura-do-projeto)

</div>

---

## ✨ Visão Geral

**Nightfall Survivors** combina ação intensa contra hordas crescentes com combate ativo (**Parry Perfeito**, **Dash Ofensivo**, **Especiais Únicos** e **Reações Elementais**), **6 mapas procedurais** gerados com **`simplex-noise`** e clima dinâmico, **Co-op Local para 2 jogadores**, suporte nativo a **Gamepad com vibração (`dual-rumble`)**, controles touch dedicados para **mobile**, **trilha sonora multi-camada com 9 temas** na Web Audio API, **Menu Principal em estilo Santuário Gótico**, **Tela de Dádivas (Level-Up) tática com prévia do arsenal e deltas reais**, **Constelação de Talentos (6 constelações / 36 nós / 6 Maestrias)**, **5 categorias de personalização cosmética**, **Loja de Campo rotativa** (Mercador Errante) e **6 Eventos Aleatórios no Mapa**.

---

## 🎯 Modos de Jogo & Co-op

| Modo                               | Descrição                                                                                                                                                                          |
| :--------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **⏳ Caçada (10 min)**             | Sobreviva até o clímax da noite e enfrente o **Chefe Final em 3 Fases: O Senhor do Eclipse**.                                                                                      |
| **♾️ Modo Infinito**               | Armas (incluindo Fusões Secretas), passivos e hordas escalam continuamente sem limite de nível.                                                                                    |
| **👑 Boss Rush**                   | Chefes rotativos surgem em sequência acelerada (`8s` inicial e a cada `18s` após derrotar) com atributos reforçados.                                                               |
| **⚡ Modo Hiper (5 min)**          | Ritmo frenético com `+35%` de velocidade de movimento e `-20%` de recarga nas armas.                                                                                               |
| **📅 Corrida Diária (Daily Seed)** | Seed determinística diária com bioma, dificuldade e **2 mutadores rotativos** (_Velocidade Turbo_, _Aceleração Arcana_, _Febre do Ouro_, _Frenesi Crítico_ ou _Impacto Colossal_). |
| **🎮 Co-op Local (2 Jogadores)**   | Ativável no menu principal — **P1** joga com `WASD`/Controle e **P2** com as `Setas` na mesma tela, ambos exibidos no minimapa.                                                    |

- **4 Dificuldades:** **Fácil**, **Normal**, **Difícil (`+45% Ouro`)** e **Pesadelo (`+100% Ouro`)**.
- **3 Maldições de Risco:** modificadores pré-partida (_Horda Frenética_, _Canhão de Vidro_ e _Sem Misericórdia_) que elevam o desafio e as recompensas.
- **4 Cartas de Arcana:** _Multidão_ (`+1` projétil), _Cataclismo_ (`+28%` área & dano explosivo), _Colheita_ (HP e ouro a cada 30 abates) e _Vento_ (`+25%` dano).

---

## ⚔️ Caçadores, Arsenal & Fusões Secretas

- **12 Caçadores Únicos com Sprites 4-Quadros & Especiais Exclusivos (`Q` / `E`):** jogue com **Alaric**, **Lyra**, **Gideon**, **Vesper**, **Ignis** e os campeões recrutáveis (**Aurelia**, **Selene**, **Moros**, **Kaelen**, **Seraphina**, **Valerius** e **Pyra**). Cada herói possui conjunto animado de 4 quadros (`idle`, `idle2`, `walk1`, `walk2`), capa dinâmica, arma inicial, atributos, passiva própria e um **Especial (Ultimate)** dedicado:
  - _Tempestade Carmesim_, _Chuva de Cometas_, _Bastião da Aurora_, _Mil Adagas_, _Cataclismo Vulcânico_, _Julgamento Solar_, _Zero Temporal_, _Ceifa do Eclipse_, _Prisão do Abismo_, _Espelho Infinito_, _Aurora Purificadora_ e _Erupção Solar_.
- **44 Armas (34 Base + 10 Fusões Secretas) & 23 Relíquias Passivas:** cada arma possui **identidade mecânica e visual própria** (feixes laser instantâneos em tela inteira, serras que ricocheteiam nas bordas da tela, sinos gravitacionais que puxam hordas, prismas que se estilhaçam em 4–6 feixes, lanças com cadeia elétrica, frascos em arco parabólico, ondas crescentes luminosas e vórtices gravitacionais), sprites 16×16 redesenhados, **26 sprites exclusivos de evoluções** e **6 sprites dedicados de projéteis**, além de **Maestria Evoluída** em todos os modos. Inclui o _Corvo Arcano_ autônomo (forma ascendida no Nv. 5) e os passivos _Cristal de Eco_, _Totem Berserker_ e _Lanterna de Almas_.
- **Tela de Escolha de Dádiva (Level-Up) Reformulada:**
  - **Faixa de Arsenal e Vitalidade ao vivo** exibindo HP/Escudo e os 6 slots de Armas + 6 slots de Relíquias, com **destaque cruzado** ao passar o mouse/focar uma carta para identificar evoluções e ingredientes de fusão na hora.
  - **Deltas numéricos reais (`antes → depois`)** para dano, recarga, quantidade, perfuração e área, além de receitas visuais de Fusão Secreta, sinergias com ícones, **Reroll gratuito/com Ouro**, **Poção de Cura (`+35 HP`)**, **Banimento** (também acessível no mobile) e **Auto-Escolher (6/6)**.

### 🔮 As 10 Fusões Secretas

Combinar duas armas evoluídas específicas cria uma arma mítica e **libera 1 slot no inventário**:

| Fusão Secreta              | Ingredientes (Evoluídos)                       |
| :------------------------- | :--------------------------------------------- |
| **Orbe Termo-Arcano**      | Fúria do Inferno + Zero Absoluto               |
| **Ceifa Carmesim**         | Lâmina Sanguinária + Lua Sangrenta             |
| **Eclipse Astral**         | Solstício Eterno + Trovão Celestial            |
| **Vórtice de Almas**       | Corrente do Abismo + Dança das Mil Lâminas     |
| **Lança Supernova**        | Supernova Cósmica + Empalador Eterno           |
| **Eclipse Solar**          | Excalibur Radiante + Tempestade Solar          |
| **Tempestade Abissal**     | Singularidade Abissal + Lança do Trovão        |
| **Aniquilação do Eclipse** | Olho da Perdição + Caleidoscópio Estelar       |
| **Maelstrom do Carrasco**  | Moedor Sanguinário + Réquiem Abissal           |
| **Relógio da Eternidade**  | Eclipse Perpétuo + Peste Carmesim              |

---

## 🗺️ Cenários, Hordas & Chefe Final

### 6 Biomas Procedurais (`simplex-noise`), Clima Dinâmico & Trilhas Próprias

| Cenário                       | Bônus                   | Destaques, Fenômeno & Trilha Sonora                                                                                                                                       |
| :---------------------------- | :---------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **🪦 Cemitério da Madrugada** | Padrão                  | Calçamento gótico, lampiões de ferro, gárgulas, lápides, névoa prateada em paralaxe, **Santuário Espiritual (`+Fúria`)** e tema barroco em Ré menor harmônico.            |
| **🌋 Cripta Vulcânica**       | `+25% Ouro`             | Estradas de obsidiana com magma, fissuras/gêiseres de lava, brasas em duas camadas com rastro luminoso, **Fissuras de Magma** e riff frenético em Lá Frígio Dominante.    |
| **❄️ Picos Glaciais**         | `+20% XP`               | Avenidas de gelo cristalino, pinheiros congelados, cristais arcanos, nevasca diagonal em duas camadas, **Zonas de Geada** e tema cristalino em Lá Dórico.                 |
| **🧪 Pântano Maldito**        | `+30% XP` • `+15% Ouro` | Passarelas de madeira sobre o brejo, caldeirões borbulhantes, cogumelos gigantes, esporos e névoa verde, **Poças de Miasma** e tema sombrio sincopado em Dó menor.        |
| **⛪ Catedral Carmesim**      | `+25% XP` • `+20% Ouro` | Mármore quadriculado, tapetes carmesim com borda dourada, feixes de vitral, candelabros, gárgulas, arcos de vitral, **Círculo Sagrado (Escudo & Dano)** e tema em Sol menor. |
| **🌌 Abismo Astral**          | `+35% XP` • `+30% Ouro` | Ardósia estelar, passarelas rúnicas, cristais e monólitos flutuantes, nebulosa violeta com estrelas cintilantes, **Poço Gravitacional** e tema cósmico em Fá♯ menor.      |

- **Ambientação Imersiva:** toda expedição inicia sobre um **Medalhão Rúnico Gravado** exclusivo do bioma, com **halos de luz cintilantes** em props luminosos, **color grading radial cinematográfico**, poeira de passos na cor do terreno, até **3 zonas elementais ativas** simultaneamente e prévia de **Ambiente & Fenômeno** no seletor do menu.

### 24 Inimigos (17 Comuns/Especiais + 7 Chefes)

- **Hordas & Minichefes:** 17 tipos de inimigos com **animação em 4 quadros por classe** (voadores, etéreos/conjuradores, rastejantes/feras e bípedes), entrada elástica ao surgir, telégrafos visuais antes de atacar, flash de impacto pixel-a-pixel e minichefes com afixos animados (_Veloz_, _Vampírico_, _Explosivo_).
- **6 Chefes Rotativos:** _Senhor Vampiro_, _Arquilich_, _Golem de Ossos_, _Dragão de Cinzas_, _Ceifador Abissal_ e _Hidra de Obsidiana_ — com estado enfurecido (`≤ 40% HP`), auras orbitais e escalonamento por dificuldade.
- **🌑 Chefe Final em 3 Fases — O Senhor do Eclipse:** encerra a partida em uma **Arena Rúnica** fechada com tema musical exclusivo:
  1. **Fase 1:** duelo direto com **Nova do Vazio (12 orbes radiais)** e **2 meteoros teleguiados** periódicos.
  2. **Fase 2 (`≤ 65% HP`):** invoca **3 Pilares de Obsidiana** que reduzem em 75% o dano no chefe e disparam **projéteis do eclipse**; destruir cada pilar causa **`-5%` HP direto no chefe** e carrega `+10%` da Ult.
  3. **Fase 3 (`≤ 32% HP`):** entra em fúria e ativa **3 Lasers do Eclipse rotativos** (com telégrafo de aquecimento de `1.2s`) + **Cataclismo em 3 zonas**.

---

## 🔥 Combate Dinâmico & Meta-Progressão

### Sistemas de Combate em Partida

- **⚔️ Parry Ativo & Perfeito + Dash Ofensivo:** esquivar (`Espaço`/`Shift` ou botão touch dedicado) abre uma janela de **Parry Perfeito (`0,35s`)** com escudo hexagonal — anula o dano, **reflete projéteis inimigos de volta como disparos teleguiados**, dispara onda de choque com lentidão, cura HP/Escudo, reduz 50% da recarga do Dash e carrega o Especial.
- **🔥 Multiplicador de Combo (até `400x+`) & Especial Cadenciado:** barra ao vivo no centro inferior que concede até **`×2.00` XP & Ouro**, **`+25%` ATQ** e recarga do Especial em marcos (`50x`, `100x`, `200x`, `400x`).
- **🛒 Loja de Campo (Mercador Errante):** acampamento periódico com **estoque rotativo de 6 ofertas** (catálogo de **10 itens** em 4 raridades: `COMUM`, `RARA`, `MÍTICA` e `PACTO`), **1 Oferta do Dia com `-30% Ouro`**, botão **Renovar Estoque (`[R]`)** e barra de vitais (Ouro, HP e Escudo) no cabeçalho. Inclui **4 Relíquias exclusivas da partida** (*Crítico Explosivo*, *Ímã Cósmico*, *Sinete Carmesim* e *Ampulheta Arcana*), *Forja Portátil* (`+1` nível em arma equipada), *Tomo de Sabedoria* (surto de XP + `+12%` EXP), *Cristal de Supernova* (`100%` Especial + Dash zerado + Frenesi), *Pacto de Sangue*, *Baú do Contrabandista* e *Elixir Supremo*.
- **🌩️ 6 Eventos Aleatórios no Mapa:** ciclo sem repetição consecutiva com **banner dedicado no HUD** (ícone, efeito e barra regressiva), **aura atmosférica nas bordas da tela** e **moldura reativa no minimapa**:
  - _Lua de Sangue_ (`2x XP & Ouro` + inimigos mais velozes), _Cerco do Enxame_ (duas ondas cercadoras), _Tempestade Arcana_ (raios escaláveis), _Chuva de Meteoros_ (detonações flamejantes que soltam ouro/XP), _Corrida dos Goblins_ (Goblins do Tesouro + moedas + `1.5x Ouro`) e _Fenda do Eclipse_ (elites poderosos + orbe raro garantido + `+50% XP`).
- **🔥❄️⚡ Reações Elementais & Execução Crítica:** combine Queimadura + Congelamento (**Choque Térmico**) ou Eletricidade + Veneno (**Sobrecarga**) — compatível também com Fusões Secretas — além de execução crítica instantânea em inimigos comuns com HP baixo.
- **👑 Economia Viva de Ouro:** o **Poder de Midas** concede até `+30%` de Dano conforme o ouro acumulado na partida, e você pode gastá-lo em tempo real no Level-Up ou na Loja de Campo.
- **Mundo Interativo:** altares rúnicos, objetos destrutíveis, círculos de telégrafo com alto contraste, missões em partida, power-ups raros de mapa (*Rosário Astral*, *Congelamento Total*, *Frenesi Arcano*, *Ímã Global*, **Orbe de Sobrecarga `+45% ULT`** e **Égide Cristalina `+40% Escudo`**), **HUD Mobile dedicado** e **minimapa adaptativo por bioma**.

### Santuário Principal, Constelação & Personalização

- **🏰 Menu Principal Santuário Gótico:** layout redesenhado com **Trilho Lateral Gótico**, **Altar do Herói** em destaque, **Dock de Retratos** de 6 colunas (com prévia de heróis bloqueados) e **Tomo de Expedição** com termômetro ao vivo de Ouro, XP e Ameaça.
- **🌌 Constelação de Talentos (6 Constelações · 36 Nós · 6 Maestrias):** árvore permanente em grafos diamante de 4 níveis nos ramos **Carnificina**, **Bastião**, **Arcano**, **Tempestade**, **Sangue** e **Sombra**, com barra de filtro, painel inspetor, reembolso individual seguro ou total, **6 Pedras Angulares (Keystones)** e **6 bônus passivos de Maestria de Ramo** ao completar cada constelação.
- **🏪 Mercador (4 Abas) & Personalização Expandida:**
  - **20 Bênçãos Permanentes** com reembolso total, **Caçadores & Armas**, e **🔥 Forja de Expedição** (8 consumíveis de uso único com reembolso antes da partida).
  - **✨ Aba Estilo com Palco de Pré-visualização ao Vivo**, filtros por categoria e botão `Estilo Padrão`, cobrindo **5 categorias cosméticas**:
    - **10 Auras** (incluindo _Coroa Glacial_ hexagonal, _Rosa Fantasma_ e _Eclipse Total_ com corona solar)
    - **9 Rastros de Passos** bicolores
    - **6 Efeitos de Dash** (explosão, anel/relâmpago e pós-imagem temática)
    - **6 Efeitos de Abate** (explosões temáticas ao derrotar inimigos)
    - **7 Estilos de Números de Dano**
- **📜 Contratos Diários & 24 Conquistas Permanentes:** **12 contratos diários rotativos** (3 tipos distintos por dia, **1 troca gratuita diária** e **Baú Bônus Diário `+250 Ouro`**), **24 conquistas permanentes em camadas** divididas em 4 categorias, **Patente de Caçador**, botão **Resgatar Tudo** em 1 clique, Grimório com busca/filtros, Bestiário, histórico de **50 caçadas** via **IndexedDB (`idb-keyval`)** e backup/restauração validado por **`zod`**.
- **⚡ Arquitetura, VFX em GPU & Pós-Partida:** camada **PixiJS v8 (WebGL/WebGPU)** de partículas atmosféricas e halos *additive* em GPU (com fallback automático para Canvas 2D), transições *spring* via **`motion`**, estado global via **`zustand`**, síntese polifônica com reverb via **`tone`**, câmera com antecipação suave (*look-ahead*), **tela de Fim de Jogo com Nota da Caçada (`S+`–`C`)**, retrato do caçador, Relíquias equipadas e grade espacial (`EnemySpatialGrid`) $O(1)$.

---

## 🎵 Áudio, Trilha Sonora & Animações

- **🎼 Trilha Sonora Multi-Camada (9 Temas na Web Audio API):** motor de áudio com **compressor master**, barramentos independentes de Música e SFX, **ducking automático** em modais (Dádivas, Baú, Mercador e Pausa) e arranjos completos de 32 tempos com pad harmônico, baixo, melodia, contramelodia e percussão sintetizada:
  - _Santuário da Noite_ (menu), _Cemitério dos Esquecidos_, _Cratera de Obsidiana_, _Abismo Glacial_, _Pântano Sombrio_, _Catedral Carmesim_, _Abismo Astral_, _Ira do Chefe_ e _O Senhor do Eclipse_ — todos testáveis ao vivo pelo **Jukebox nas Configurações**.
- **🔊 12 Vozes de Armas & 25+ Efeitos Sonoros:** vozes dedicadas por elemento/categoria (`fire`, `frost`, `blade`, `holy`, `void`, `poison`, `bow`, `whip`, `wand`, `axe`, `lightning`, `totem`), além de SFX próprios para críticos, reações elementais, dash, parry perfeito, esquiva rente, abates comuns/elites/chefes, evoluções, fusões secretas, altares, eventos noturnos, loja, reroll, banimento e vitória.
- **🎞️ Animações Fluídas de Personagens & Inimigos:**
  - **Caçadores:** 4 quadros 16×16 (`idle`, `idle2`, `walk1`, `walk2`), virada suave, capa animada na cor do herói, impulso ao atacar/conjurar, recuo com flash carmesim pixel-a-pixel ao sofrer dano, linhas de velocidade e aterrissagem elástica no dash e barra de HP com rastro suave de dano.
  - **Inimigos & Chefes:** 4 quadros gerados por arquétipo (batida de asas, ondulação de manto etéreo, patas de rastejantes e passada alternada de bípedes), entrada elástica com anel de névoa, silhueta branca pixel-a-pixel no impacto, anel de carga antes de ataques à distância/chefes, congelamento real da animação sob `freezeTimer` e status animados (brasas, bolhas tóxicas e cristais de gelo).

---

## 🎮 Controles

| Ação                           | Teclado (P1 / P2 Co-op)                                        | Gamepad (com vibração)                  | Mobile / Touch           |
| :----------------------------- | :------------------------------------------------------------- | :-------------------------------------- | :----------------------- |
| **Movimentar**                 | `W` `A` `S` `D` ou `Setas` _(P2 usa `Setas` no Co-op)_         | Analógico Esquerdo / D-Pad              | Joystick virtual         |
| **Dash + Parry Perfeito**      | `Espaço` ou `Shift`                                            | `A` ou `RB`                             | Botão `DASH` no HUD      |
| **Especial do Caçador**        | `Q` ou `E` _(em `100%`)_                                       | `Y` ou `LB`                             | Botão `ULT` no HUD       |
| **Escolher Dádiva (Level-Up)** | `1`, `2`, `3` ou `←`/`→` + `Enter` (`R` rerolla · `H` poção)   | `X`/`LB` (1), `A` (2), `B`/`RB` (3)     | Toque na carta / `Banir` |
| **Loja de Campo (Mercador)**   | `1`–`6` compra · `R` renova estoque · `ESC` sai                | `B` fechar                              | Toque na oferta / botão  |
| **Baú / Game Over**            | `Enter`/`Espaço` coleta · `Enter`/`R` reinicia · `ESC`/`M` sai | `A` coletar/reiniciar · `B` fechar/menu | Toque no botão           |
| **Pausar / Continuar**         | `ESC` ou `P`                                                   | `Start` _(ou `B` para retomar)_         | Botão de pausa no HUD    |
| **Menu Principal**             | `Enter` inicia caçada · `ESC` volta à Caçada                   | —                                       | Navegação lateral / abas |
| **Alternar Som**               | `M`                                                            | —                                       | Controle no menu/pausa   |
| **Modo Desenvolvedor**         | `F9` ou 5 cliques no emblema do menu                           | —                                       | 5 toques no emblema      |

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
npm test            # Executa a suíte de 45 testes unitários (Vitest)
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
│   ├── hud.css                     # Estilos do HUD em partida e controles touch mobile
│   ├── menu.css                    # Estilos do Santuário Gótico, Constelação e Palco Cosmético
│   └── modals.css                  # Modais de Dádiva (Level-Up), Baú, Mercador, Pausa e Game Over
├── store/
│   └── useGameStore.ts             # Estado global da partida, menu, modais e backend gráfico (Zustand)
├── hooks/
│   ├── useGameInput.ts             # Teclado, atalhos anti-repeat e eventos de foco/visibilidade
│   ├── useGamepad.ts               # Polling de Gamepad (analógico, modais, desconexão e dual-rumble)
│   └── useMetaProgress.ts          # Loja, constelação, cosméticos, diárias, conquistas e save
├── components/
│   ├── dev/
│   │   ├── DevHudPanel.tsx         # Barra Dev (Mercador, Eventos, Altares, Chefes e controles)
│   │   └── DevItemPicker.tsx       # Seletor individual de armas base, evoluções, fusões e passivos
│   ├── menu/
│   │   ├── BestiaryTab.tsx         # Aba Bestiário com filtros e escalonamento por dificuldade
│   │   ├── CodexTab.tsx            # Aba Grimório, busca, filtros & 10 Fusões Secretas
│   │   ├── ConstellationTab.tsx    # Aba Constelação (6 constelações, 36 nós, 6 Maestrias & Inspetor)
│   │   ├── DailyTab.tsx            # Aba Contratos Diários (troca + baú bônus), 24 Conquistas & Patente
│   │   ├── MenuPopovers.tsx        # Histórico/Recorde, Guia, Configurações, Jukebox de Áudio & Save
│   │   └── ShopTab.tsx             # Aba Mercador (Bênçãos, Arsenal, Forja e Palco de Estilo 5 categorias)
│   ├── modals/
│   │   ├── ChestModal.tsx          # Abertura de Baús (Comum, Raro, Mítico e Evolução)
│   │   ├── GameOverModal.tsx       # Relatório Pós-Partida, Nota (S+–C), Relíquias, Dano/DPS (MVP) e Medalhas
│   │   ├── LevelUpModal.tsx        # Tela de Dádivas animada (Motion), faixa de arsenal, deltas e Auto-Pick 6/6
│   │   ├── MerchantModal.tsx       # Loja de Campo rotativa com raridades, desconto -30%, vitais e reroll
│   │   ├── MotionModalShell.tsx    # Wrapper reutilizável de modais com física spring (Motion)
│   │   └── PauseModal.tsx          # Resumo de atributos, DPS em tempo real e áudio/vídeo
│   ├── GameIcon.tsx                # Renderizador SVG 16×16 de ícones pixel art (armas e evoluções)
│   ├── Hud.tsx                     # XP, HP, Escudo, Ultimate, Parry, banner de eventos, combo e joystick mobile
│   ├── MainMenu.tsx                # Santuário Gótico: trilho lateral, altar do herói, dock e expedição
│   ├── Modals.tsx                  # Barrel de re-exportação dos modais
│   ├── SurvivorGame.tsx            # Coordenador do loop principal, PixiJS VFX, áudio e estado (Zustand)
│   └── UiGlyph.tsx                 # Glifos vetoriais de biomas, modos, dificuldades, arcanos e talentos
├── types/
│   └── zzfx.d.ts                   # Declaração de tipos para a biblioteca zzfx
└── game/
    ├── __tests__/
    │   └── game.test.ts            # Suíte com 45 testes unitários e de regressão (Vitest)
    ├── audio/
    │   └── toneLayer.ts            # Síntese polifônica com reverb para fanfarras e alertas (Tone.js)
    ├── catalog/
    │   ├── enemies.ts              # Definições dos 24 inimigos e chefes
    │   ├── progression.ts          # 12 Caçadores, 6 mapas, 23 passivos, 20 bênçãos, cosméticos, 12 diárias e 24 conquistas
    │   ├── types.ts                # Tipos do catálogo de dados
    │   └── weapons.ts              # Definições e escalonamento das 44 armas
    ├── entities/
    │   ├── Effects.ts              # Pickup, Particle e FloatingText
    │   ├── Enemy.ts                # Enemy com animações 4 quadros, flash pixel-a-pixel e rastros
    │   ├── Player.ts               # Player com capa animada, dash, atributos e armas/passivos
    │   └── Projectile.ts           # Projectile com física avançada e sprites dedicados
    ├── icons/
    │   ├── characterSprites.ts     # Sprites 16×16 em 4 quadros (idle/idle2/walk1/walk2) dos 12 caçadores
    │   ├── core.ts                 # Helpers de conversão SVG/Canvas e paleta base
    │   ├── enemySprites.ts         # Sprites 16×16 dos 24 inimigos e chefes
    │   ├── itemSprites.ts          # Sprites 16×16 de passivos, bênçãos e pickups/power-ups
    │   ├── propSprites.ts          # Sprites 16×16 dos 17 objetos e estruturas dos 6 biomas
    │   └── weaponSprites.ts        # Sprites 16×16 das 44 armas, 26 evoluções e 6 projéteis
    ├── render/
    │   ├── pixiOverlay.ts          # Camada WebGL/WebGPU de partículas e glow (PixiJS v8)
    │   ├── renderEffects.ts        # Ataques especiais, garras, correntes, partículas e textos flutuantes
    │   ├── renderMinimap.ts        # Minimapa adaptativo aos 6 biomas e 6 eventos (com P2 e drops)
    │   └── renderWorldEntities.ts  # 6 zonas de bioma, altares, mercador e overlay do Eclipse (3 lasers)
    ├── audio.ts                    # Motor Web Audio + Tone.js: compressor, 9 trilhas, ducking e 25+ SFX
    ├── combatLoop.ts               # Projéteis, táticas de inimigos (knight/lich/banshee), despawn e colisões
    ├── constellation.ts            # 6 Constelações (36 nós, 6 Keystones e 6 Maestrias de Ramo)
    ├── dailySeed.ts                # Gerador determinístico (hash unsigned) da Corrida Diária
    ├── data.ts                     # Barrel de re-exportação do catálogo
    ├── engine.ts                   # Loop da simulação, Co-op local, fila de level-up, cosméticos e combos
    ├── engineHelpers.ts            # Dano, Parry Perfeito, altares, 6 eventos aleatórios, 6 zonas de bioma e missões
    ├── entities.ts                 # Barrel de re-exportação das entidades (Player, Enemy, Projectile, Effects)
    ├── finalBoss.ts                # Arena Rúnica, pilares ativos e 3 fases do Chefe Final (Senhor do Eclipse)
    ├── gameIconsData.ts            # Barrel de re-exportação dos sprites
    ├── merchant.ts                 # Loja de Campo: 10 ofertas, estoque rotativo, desconto -30% e reroll
    ├── renderer.ts                 # Câmera look-ahead, entidades, 10 auras, 6 rastros de dash e iluminação
    ├── spatialGrid.ts              # Grade espacial O(1) para colisões e separação
    ├── spawner.ts                  # Spawn de inimigos, escalonamento de dificuldade e itens no mapa
    ├── sprites.ts                  # Cache offscreen 4-quadros de mobs + silhuetas de flash de impacto
    ├── storage.ts                  # Persistência tolerante com Zod + fallback/histórico em IndexedDB
    ├── types.ts                    # Tipos compartilhados, Forja de Expedição, cosméticos e helpers
    ├── ultimates.ts                # Lógica dos 12 Especiais exclusivos dos caçadores
    ├── upgradePool.ts              # Pool de Level-Up, Maestria Evoluída, 10 Fusões Secretas e baús
    ├── weapons.ts                  # Lógica de disparo, físicas únicas e vozes sonoras das 44 armas
    └── worldBackground.ts          # 6 biomas (simplex-noise), medalhão inicial, luzes, clima dinâmico e cache de tiles
```

---

## 🌐 Deploy & Créditos

- **Deploy automático (GitHub Pages):** [`next.config.ts`](next.config.ts) e [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) estão configurados com `output: 'export'`, `public/.nojekyll` e `basePath`/`assetPrefix` dinâmico (`NEXT_PUBLIC_BASE_PATH`) para publicar a pasta `out/` automaticamente no GitHub Pages.
- **Arte & Áudio:** sprites 16×16 em pixel art renderizados via SVG e `<canvas>` com cache offscreen em 4 quadros e silhuetas de flash, além de sintetizador Web Audio com compressor master, 9 trilhas musicais multi-camada e 25+ efeitos sonoros.
