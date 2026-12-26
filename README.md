<div align="center">

# 🌙 Nightfall Survivors

**Jogo web de sobrevivência gótica e ação roguelite estilo _Vampire Survivors_, construído com Next.js 16, React 19, TypeScript, Canvas 2D + PixiJS v8 (`pixi-filters` WebGL), RBush (R-Tree), Motion, Zustand, Tone.js e nipplejs.**

[![Jogar Online](https://img.shields.io/badge/🎮_Jogar_Online-GitHub_Pages-7c3aed?style=for-the-badge)](https://rafaelmm16.github.io/Nightfall-Survivors/)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-20232a?style=for-the-badge&logo=react&logoColor=61dafb)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PixiJS](https://img.shields.io/badge/PixiJS-v8_+_Filters-e91e63?style=for-the-badge)](https://pixijs.com/)
[![Vitest](https://img.shields.io/badge/Vitest-57_Tests-6e9f18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)

[Modos de Jogo](#-modos-de-jogo--co-op) •
[Arsenal & Fusões](#%EF%B8%8F-caçadores-arsenal--fusões-secretas) •
[Biomas & Chefes](#%EF%B8%8F-cenários-hordas--chefe-final) •
[Combate & Progressão](#-combate-dinâmico--meta-progressão) •
[Áudio & Animações](#-áudio-trilha-sonora--animações) •
[Controles](#-controles) •
[Como Executar](#-como-executar-localmente) •
[Estrutura](#-estrutura-do-projeto)

<br />

<a href="https://rafaelmm16.github.io/Nightfall-Survivors/">
  <img src="docs/preview.png" alt="Nightfall Survivors — Santuário da Caçada" width="100%" />
</a>

</div>

---

## ✨ Visão Geral

**Nightfall Survivors** combina ação intensa contra hordas de até **420 inimigos simultâneos** (aceleradas por índice espacial **R-Tree `rbush`**) com combate ativo (**Parry Perfeito**, **Dash Ofensivo**, **Combo Fever**, **Relíquias Voláteis com Reação em Cadeia**, **Alvos Procurados com Jackpot Dourado**, **Especiais Únicos**, **Dificuldade Adaptativa em Tempo Real** e **Reações Elementais**), **10 mapas procedurais** gerados com **`simplex-noise`** e zonas interativas, **Co-op Local para 2 jogadores**, **Modo Tudo Automático e Aleatório** (expedição, dádivas e baús), suporte nativo a **Gamepad com vibração (`dual-rumble`)**, **interface mobile/Android em tela cheia com dock inferior e proteção contra a barra de notificações** (Capacitor), **trilha sonora multi-camada com 13 temas** na Web Audio API + Tone.js, **Maestria de Herói (Nv. 1–10 por personagem)**, **Constelação de Talentos (8 constelações · 48 nós · 4 marcos de Ascensão Astral)**, **6 categorias de personalização cosmética com Estúdio Ao Vivo em Canvas**, **Loja de Campo rotativa** e **6 Eventos Aleatórios no Mapa**.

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

- **4 Dificuldades + Diretor de Dificuldade Adaptativa:** **Fácil**, **Normal**, **Difícil (`+45% Ouro`)** e **Pesadelo (`+100% Ouro`)**, com escalonamento dinâmico em tempo real (exibido no HUD e na Pausa) que inicia com rampa justa, acompanha o poder da build/abates e alivia a pressão com chance extra de cura quando a vida cai ou após ressurreição.
- **6 Maldições de Risco:** modificadores pré-partida (_Horda Frenética_, _Canhão de Vidro_, _Sem Misericórdia_, _Inimigos Titânicos_, _Noite Veloz_ e _Dízimo Sombrio_) que elevam o desafio e os multiplicadores de Ouro/XP.
- **8 Cartas de Arcana:** _Multidão_ (`+1` projétil), _Cataclismo_ (`+28%` área & dano explosivo), _Colheita_ (HP e ouro a cada 30 abates), _Vento_ (`+25%` dano), _Sangue_ (`+6%` roubo de vida & `+20%` dano crítico), _Tempo_ (`-14%` recarga & `+20%` duração), _Midas_ (`+35%` ouro, `+20%` XP & `+100` ouro inicial) e _Titã_ (`+45` HP, `+3` armadura & `+35` escudo).
- **Sortear Tudo & Modo Tudo Automático/Aleatório:** sorteia com 1 clique **Caçador desbloqueado + Cenário + Modo + Dificuldade + Arcano + Maldições**, e permite escolher entre **4 modos de seleção automática** (_Manual_, _Auto 6/6_, _Auto Tudo Inteligente_ e _Tudo Automático & Aleatório_ para dádivas e baús sem pausar a ação).

---

## ⚔️ Caçadores, Arsenal & Fusões Secretas

- **17 Caçadores Únicos com Maestria Individual (Nv. 1–10), Sprites 4-Quadros & Especiais Exclusivos (`Q` / `E`):** jogue com **Alaric**, **Lyra**, **Gideon**, **Vesper**, **Ignis** e os campeões recrutáveis (**Aurelia**, **Selene**, **Moros**, **Kaelen**, **Seraphina**, **Valerius**, **Pyra**, **Orion**, **Freya**, **Nyx**, **Draven** e **Isolde**). Cada partida acumula **XP de Maestria** para o herói usado (`+2% Dano`, `+4 HP` e `+2% Ouro/XP` por nível até o Nv. 10), e cada herói possui 4 quadros animados (`idle`, `idle2`, `walk1`, `walk2`), capa dinâmica e um **Especial (Ultimate)** dedicado:
  - _Tempestade Carmesim_, _Chuva de Cometas_, _Bastião da Aurora_, _Mil Adagas_, _Cataclismo Vulcânico_, _Julgamento Solar_, _Zero Temporal_, _Ceifa do Eclipse_, _Prisão do Abismo_, _Espelho Infinito_, _Aurora Purificadora_, _Erupção Solar_, _Alinhamento Estelar_, _Tempestade Nórdica_, _Fúria do Relâmpago_, _Colapso Gravitacional_ e _Tempestade de Lâminas_.
- **51 Armas (39 Base + 12 Fusões Secretas) & 23 Relíquias Passivas:** inclui as novas **Baralho Espectral** (_Arcano do Destino_, cartas perfurantes ricocheteantes com alto bônus crítico), **Morteiro Abissal** (_Chuva do Apocalipse_, bombas vulcânicas em área que se fragmentam em brasas), **Chuva Estelar**, **Foice Glacial** e **Sino do Trovão**, somadas a feixes laser instantâneos, serras ricocheteantes, sinos gravitacionais, prismas fragmentáveis, lanças voltaicas e frascos em arco — todas com sprites 16×16, evoluções dedicadas e **Maestria Evoluída** em todos os modos. Inclui o _Corvo Arcano_ autônomo (forma ascendida no Nv. 5) e os passivos _Cristal de Eco_, _Totem Berserker_ e _Lanterna de Almas_.
- **Tela de Escolha de Dádiva (Level-Up) Reformulada:**
  - **Faixa de Arsenal e Vitalidade ao vivo** exibindo HP/Escudo e os 6 slots de Armas + 6 slots de Relíquias, com **destaque cruzado** ao passar o mouse/focar uma carta para identificar evoluções e ingredientes de fusão na hora.
  - **Deltas numéricos reais (`antes → depois`)** para dano, recarga, quantidade, perfuração e área, além de receitas visuais de Fusão Secreta, sinergias com ícones, **Reroll gratuito/com Ouro**, **Poção de Cura (`+35 HP`)**, **Banimento** (também acessível no mobile), botão **Aleatório (`A`)** e atalho **Auto Tudo Aleatório**.

### 🔮 As 12 Fusões Secretas

Combinar duas armas evoluídas específicas cria uma arma mítica e **libera 1 slot no inventário**:

| Fusão Secreta                | Ingredientes (Evoluídos)                       |
| :--------------------------- | :--------------------------------------------- |
| **Orbe Termo-Arcano**        | Fúria do Inferno + Zero Absoluto               |
| **Ceifa Carmesim**           | Lâmina Sanguinária + Lua Sangrenta             |
| **Eclipse Astral**           | Solstício Eterno + Trovão Celestial            |
| **Vórtice de Almas**         | Corrente do Abismo + Dança das Mil Lâminas     |
| **Lança Supernova**          | Supernova Cósmica + Empalador Eterno           |
| **Eclipse Solar**            | Excalibur Radiante + Tempestade Solar          |
| **Tempestade Abissal**       | Singularidade Abissal + Lança do Trovão        |
| **Aniquilação do Eclipse**   | Olho da Perdição + Caleidoscópio Estelar       |
| **Maelstrom do Carrasco**    | Moedor Sanguinário + Réquiem Abissal           |
| **Relógio da Eternidade**    | Eclipse Perpétuo + Peste Carmesim              |
| **Tempestade Astral**        | Constelação Ruinosa + Campana da Tempestade    |
| **Ceifa do Zero Absoluto**   | Ceifadora do Inverno + Espada Celestial        |

---

## 🗺️ Cenários, Hordas & Chefe Final

### 10 Biomas Procedurais (`simplex-noise`), Zonas Interativas & Trilhas Próprias

| Cenário                       | Bônus                   | Destaques, Fenômeno Interativo & Trilha Sonora                                                                                                                            |
| :---------------------------- | :---------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **🪦 Cemitério da Madrugada** | Padrão                  | Calçamento gótico, lampiões, gárgulas, névoa prateada, **Santuário Espiritual (`+Fúria` & `+3%/s Especial`)** e tema barroco em Ré menor harmônico.                        |
| **🌋 Cripta Vulcânica**       | `+25% Ouro`             | Estradas de obsidiana, fissuras de lava, brasas em duas camadas, **Fissuras de Magma (Queimadura & Fúria de Brasa)** e riff em Lá Frígio Dominante.                        |
| **❄️ Picos Glaciais**         | `+20% XP`               | Avenidas de gelo, pinheiros congelados, nevasca diagonal, **Zonas de Geada (Congela inimigos & acelera Dash)** e tema cristalino em Lá Dórico.                             |
| **🧪 Pântano Maldito**        | `+30% XP` • `+15% Ouro` | Passarelas sobre o brejo, caldeirões borbulhantes, esporos, **Poças de Miasma (Veneno corrosivo ampliado)** e tema sombrio sincopado em Dó menor.                          |
| **⛪ Catedral Carmesim**      | `+25% XP` • `+20% Ouro` | Mármore quadriculado, tapetes carmesim, vitrais e candelabros, **Círculo Sagrado (Escudo, Fúria & Dash veloz)** e tema solene em Sol menor.                                |
| **🌌 Abismo Astral**          | `+35% XP` • `+30% Ouro` | Ardósia estelar, monólitos flutuantes, nebulosa violeta, **Poço Gravitacional (Puxa inimigos e magnetiza XP/Ouro)** e tema cósmico em Fá♯ menor.                           |
| **🏜️ Dunas do Crepúsculo**    | `+30% Ouro` • `+15% XP` | Areias douradas com rajadas de vento solar, **Redemoinho de Areia (gira inimigos em espiral & acelera Dash)** e tema hipnótico em Ré Frígio Dominante.                     |
| **⛈️ Cidadela do Relâmpago**  | `+40% XP` • `+35% Ouro` | Aço tempestuoso com chuva elétrica, **Espiral Voltaica (arcos de Tesla que chocam inimigos & carregam `+5.5%/s` Especial)** e tema acelerado em Mi menor.                  |
| **🩸 Floresta de Sangue**     | `+30% Ouro` • `+25% XP` | Árvores rubras, totens de osso, pétalas e névoa carmesim, **Altar Floral Sanguíneo (enfraquece inimigos & ativa Fúria/Cura)** e tema sombrio em Si menor harmônico.        |
| **🔱 Ruínas Submersas**       | `+40% XP` • `+20% Ouro` | Colunas de coral, lanternas abissais, raios cáusticos e bolhas, **Corrente Abissal (desacelera inimigos & acelera Dash/Especial)** e tema oceânico em Mi Dórico.           |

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
- **🔥 Combo Fever (`50x / 120x / 250x`) & Especial Cadenciado:** manter abates consecutivos ativa tiers reais de sobrecarga em combate — **Ritmo Sombrio (`50x`: `+10% Vel · +10% XP`)**, **Frenesi Carmesim (`120x`: `+18% ATQ · -10% Recarga`)** e **Êxtase do Eclipse (`250x`: `+30% ATQ · -15% Recarga · +20% Ouro`)** — exibidos ao vivo no HUD.
- **🛒 Loja de Campo (Mercador Errante):** acampamento periódico com **estoque rotativo de 6 ofertas** (catálogo de **10 itens** em 4 raridades: `COMUM`, `RARA`, `MÍTICA` e `PACTO`), **1 Oferta do Dia com `-30% Ouro`**, botão **Renovar Estoque (`[R]`)** e barra de vitais (Ouro, HP e Escudo) no cabeçalho. Inclui **4 Relíquias exclusivas da partida** (*Crítico Explosivo*, *Ímã Cósmico*, *Sinete Carmesim* e *Ampulheta Arcana*), *Forja Portátil* (`+1` nível em arma equipada), *Tomo de Sabedoria* (surto de XP + `+12%` EXP), *Cristal de Supernova* (`100%` Especial + Dash zerado + Frenesi), *Pacto de Sangue*, *Baú do Contrabandista* e *Elixir Supremo*.
- **🌩️ 6 Eventos Aleatórios no Mapa:** ciclo sem repetição consecutiva com **banner dedicado no HUD** (ícone, efeito e barra regressiva), **aura atmosférica nas bordas da tela** e **moldura reativa no minimapa**:
  - _Lua de Sangue_ (`2x XP & Ouro` + inimigos mais velozes), _Cerco do Enxame_ (duas ondas cercadoras), _Tempestade Arcana_ (raios escaláveis), _Chuva de Meteoros_ (detonações flamejantes que soltam ouro/XP), _Corrida dos Goblins_ (Goblins do Tesouro + moedas + `1.5x Ouro`) e _Fenda do Eclipse_ (elites poderosos + orbe raro garantido + `+50% XP`).
- **🔥❄️⚡ Reações Elementais & Execução Crítica:** combine Queimadura + Congelamento (**Choque Térmico**) ou Eletricidade + Veneno (**Sobrecarga**) — compatível também com Fusões Secretas — além de execução crítica instantânea em inimigos comuns com HP baixo.
- **👑 Economia Viva de Ouro:** o **Poder de Midas** concede até `+30%` de Dano conforme o ouro acumulado na partida, e você pode gastá-lo em tempo real no Level-Up ou na Loja de Campo.
- **💥 Relíquias Voláteis & Reações em Cadeia:** 4 armadilhas elementais espalhadas pelo campo (**Pólvora Rúnica**, **Cristal Criogênico**, **Bobina Voltaica** e **Mina do Vazio**), detonáveis com **Dash** ou **qualquer projétil** — disparam efeito dominó (`REAÇÃO EM CADEIA ×2, ×3...`) com `+35%` dano por elo, ouro extra e `+8%` Especial!
- **👑 Alvos Procurados (Jackpot Dourado):** elites coroados com contagem regressiva de `24s`, mira rotativa, seta direcional dourada e banner dedicado no HUD; abatê-los antes que escapem explode uma chuva de 10 moedas, 5 gemas épicas de XP, `+22%` Especial, `+15` Combo e **1 Orbe Raro garantido**.
- **Mundo Interativo & Power-ups:** altares rúnicos, objetos destrutíveis, círculos de telégrafo com alto contraste, missões em partida e **9 power-ups raros de mapa** (*Rosário Astral*, *Congelamento Total*, *Frenesi Arcano*, *Ímã Global*, *Orbe de Sobrecarga `+45% ULT`*, *Égide Cristalina `+40% Escudo`*, **Cálice Carmesim `+45 HP & Pulso Sanguíneo`**, **Orbe Temporal `Slow Global + Limpa Projéteis + Dash`** e **Orbe de Midas `Explosão Dourada + Ímã + Ouro`**), **HUD Mobile/Android em tela cheia com proteção contra a barra de notificações** e **minimapa adaptativo aos 10 biomas**.

### Santuário Principal, Constelação & Personalização

- **🏰 Menu Principal Santuário Gótico:** layout redesenhado com **Trilho Lateral Gótico**, **Altar do Herói** em destaque, **Dock de Retratos** de 6 colunas (com prévia de heróis bloqueados) e **Tomo de Expedição** com termômetro ao vivo de Ouro, XP e Ameaça.
- **🌌 Constelação de Talentos (8 Constelações · 48 Nós · 4 Marcos de Ascensão Astral):** árvore permanente em grafos diamante de 4 níveis nos ramos **Carnificina**, **Bastião**, **Arcano**, **Tempestade**, **Sangue**, **Sombra**, **Eclipse** e **Vanguarda**, com custos unificados (`100 / 180 / 280 / 440`), barra de progresso por ramo, navegação bidirecional no Inspetor (`Requer:` e `Desbloqueia:`), compra e reembolso rápido por constelação e **4 marcos globais de Ascensão Astral (`2 / 4 / 6 / 8 Domínios`)**.
- **🏪 Mercador (4 Abas) & Estúdio Cosmético Ao Vivo (6 Categorias):**
  - Economia rebalanceada em **20 Bênçãos Permanentes**, **Caçadores & Armas**, e **🔥 Forja de Expedição** (8 consumíveis acessíveis entre `65–120` ouro com reembolso antes da partida).
  - **✨ Aba Estilo com Estúdio Ao Vivo em Canvas 60fps**, pré-visualização instantânea ao passar o mouse em qualquer card (mesmo bloqueado), botões **Testar Dash / Abate / Dano**, botão **Aleatorizar** e troca rápida no **Menu de Pausa** durante a partida:
    - **7 Adornos & Coroas do Herói** desenhados diretamente no caçador (_Coroa da Aurora_, _Auréola Astral_, _Chifres Carmesim_, _Diadema Glacial_, _Asas do Eclipse_ e _Manto do Vazio_)
    - **10 Auras** com geometria exclusiva + halo aditivo GPU no PixiJS
    - **9 Rastros de Passos** com partículas em formas próprias (pétalas, cristais, faíscas, fumaça)
    - **6 Efeitos de Dash** com silhuetas *afterimage* do próprio herói e linhas de velocidade
    - **6 Efeitos de Abate** com anéis de choque e fragmentos temáticos
    - **7 Estilos de Números de Dano** com contorno e brilho próprios
- **📜 Contratos Diários/Semanais & 32 Conquistas Permanentes:** **12 contratos diários rotativos** (3 tipos distintos por dia, **1 troca gratuita diária** e **Baú Bônus Diário `+320 Ouro`**), **contratos semanais**, **32 conquistas permanentes em camadas** divididas em 4 categorias, **Patente de Caçador**, botão **Resgatar Tudo** em 1 clique, Grimório e Bestiário com busca/filtros instantâneos, histórico de **50 caçadas** via **IndexedDB (`idb-keyval`)** e backup/restauração validado por **`zod`**.
- **📱 Experiência Mobile & Android Fullscreen (Capacitor):** dock de navegação inferior ergonômico no celular, botões de Pausa/Som afastados da zona de gestos superiores, injeção de `WindowInsets` nativos mesmo em modo imersivo ([`MainActivity.java`](android/app/src/main/java/com/rafaelmm16/nightfallsurvivors/MainActivity.java)), suporte a modo canhoto, joystick fixo/flutuante e alerta pulsante de HP baixo.
- **⚡ Arquitetura, Shaders GPU & Pós-Partida:** camada **PixiJS v8 + `pixi-filters`** com **`AdvancedBloomFilter`**, **`ShockwaveFilter`** (Ultimate, Parry Perfeito, Nuke, Boss) e **`GlitchFilter`** (impacto de dano), índice espacial **R-Tree (`rbush`)** $O(\log N)$ para até **420 inimigos simultâneos**, transições *spring* via **`motion`**, estado global via **`zustand`**, síntese polifônica com reverb via **`tone`**, câmera com antecipação suave (*look-ahead*) e **tela de Fim de Jogo com Nota da Caçada (`S+`–`C`)**.

---

## 🎵 Áudio, Trilha Sonora & Animações

- **🎼 Trilha Sonora Multi-Camada (13 Temas na Web Audio API + Tone.js):** motor de áudio com **compressor master**, barramentos independentes de Música e SFX, **ducking automático** em modais e arranjos completos de 32 tempos com pad harmônico, baixo, melodia, contramelodia e percussão sintetizada:
  - _Santuário da Noite_ (menu), _Cemitério dos Esquecidos_, _Cratera de Obsidiana_, _Abismo Glacial_, _Pântano Sombrio_, _Catedral Carmesim_, _Abismo Astral_, _Dunas do Crepúsculo_, _Cidadela do Relâmpago_, _Floresta de Sangue_, _Ruínas Submersas_, _Ira do Chefe_ e _O Senhor do Eclipse_ — todos testáveis ao vivo pelo **Jukebox nas Configurações**.
- **🔊 12 Vozes de Armas & 25+ Efeitos Sonoros:** vozes dedicadas por elemento/categoria (`fire`, `frost`, `blade`, `holy`, `void`, `poison`, `bow`, `whip`, `wand`, `axe`, `lightning`, `totem`), além de SFX próprios para críticos, reações elementais, dash, parry perfeito, esquiva rente, abates comuns/elites/chefes, evoluções, fusões secretas, altares, eventos noturnos, loja, reroll, banimento e vitória.
- **🎞️ Animações Fluídas de Personagens & Inimigos:**
  - **Caçadores:** 4 quadros 16×16 (`idle`, `idle2`, `walk1`, `walk2`), virada suave, capa animada na cor do herói, impulso ao atacar/conjurar, recuo com flash carmesim pixel-a-pixel ao sofrer dano, linhas de velocidade e aterrissagem elástica no dash e barra de HP com rastro suave de dano.
  - **Inimigos & Chefes:** 4 quadros gerados por arquétipo (batida de asas, ondulação de manto etéreo, patas de rastejantes e passada alternada de bípedes), entrada elástica com anel de névoa, silhueta branca pixel-a-pixel no impacto, anel de carga antes de ataques à distância/chefes, congelamento real da animação sob `freezeTimer` e status animados (brasas, bolhas tóxicas e cristais de gelo).

---

## 🎮 Controles

| Ação                           | Teclado (P1 / P2 Co-op)                                        | Gamepad (com vibração)                  | Mobile / Touch           |
| :----------------------------- | :------------------------------------------------------------- | :-------------------------------------- | :----------------------- |
| **Movimentar**                 | `W` `A` `S` `D` ou `Setas` _(P2 usa `Setas` no Co-op)_         | Analógico Esquerdo / D-Pad              | Joystick analógico 360° (`nipplejs`) |
| **Dash + Parry Perfeito**      | `Espaço` ou `Shift`                                            | `A`, `RB` ou `LT`                       | Botão `DASH` no HUD                  |
| **Especial do Caçador**        | `Q` ou `E` _(em `100%`)_                                       | `Y`, `LB` ou `RT`                       | Botão `ULT` no HUD                   |
| **Escolher Dádiva (Level-Up)** | `1`, `2`, `3` ou `←`/`→` + `Enter` (`A` aleatório · `R` rerolla · `H` poção) | `X`/`LB` (1), `A` (2), `B`/`RB` (3)     | Toque na carta / `Aleatório` / `Banir` |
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
npm test            # Executa a suíte de 57 testes unitários (Vitest)
npm run typecheck   # Verificação de tipos TypeScript (tsc --noEmit)
npm run lint        # Verificação de lint/estilo com Biome
npm run format      # Formatação automática de código com Biome
npm run build       # Gera o build estático de produção (pasta out/)
npm run build:mobile && npm run cap:sync  # Gera bundle e sincroniza o app Android (Capacitor)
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
│   │   ├── BestiaryTab.tsx         # Aba Bestiário com busca, filtros e escalonamento por dificuldade
│   │   ├── CodexTab.tsx            # Aba Grimório, busca, filtros & 12 Fusões Secretas
│   │   ├── ConstellationTab.tsx    # Aba Constelação (8 constelações, 48 nós, 4 Ascensões & ações por ramo)
│   │   ├── CosmeticPreviewCanvas.tsx # Estúdio Ao Vivo em Canvas 60fps (hover preview + testar Dash/Abate/Dano)
│   │   ├── DailyTab.tsx            # Aba Contratos Diários/Semanais, 32 Conquistas & Patente
│   │   ├── MenuAmbientParticles.tsx # Partículas temáticas de fundo adaptadas aos 10 reinos
│   │   ├── MenuPopovers.tsx        # Histórico/Recorde, Guia, Configurações, Auto-Escolha, Jukebox & Save
│   │   └── ShopTab.tsx             # Aba Mercador (Bênçãos, Arsenal, Forja e Estúdio de Estilo 6 categorias)
│   ├── modals/
│   │   ├── ChestModal.tsx          # Abertura animada em roleta de Baús (Comum, Raro, Mítico e Evolução)
│   │   ├── GameOverModal.tsx       # Relatório Pós-Partida, Nota (S+–C), Relíquias, Barras de DPS (MVP) e Medalhas
│   │   ├── LevelUpModal.tsx        # Tela de Dádivas (Motion), faixa de arsenal, deltas, Aleatório & Auto-Pick
│   │   ├── MerchantModal.tsx       # Loja de Campo rotativa com raridades, desconto -30%, vitais e reroll
│   │   ├── MotionModalShell.tsx    # Wrapper reutilizável de modais com física spring (Motion)
│   │   └── PauseModal.tsx          # Resumo de atributos, intensidade adaptativa, DPS, Auto-Escolha e cosméticos
│   ├── GameIcon.tsx                # Renderizador SVG 16×16 de ícones pixel art (armas e evoluções)
│   ├── Hud.tsx                     # XP, HP (alerta baixo), Escudo, Ult, Febre, Alvo Procurado, eventos e touch
│   ├── MainMenu.tsx                # Santuário Gótico: Maestria, 8 Arcanos, 6 Maldições, Sortear Tudo & Auto Aleatório
│   ├── Modals.tsx                  # Barrel de re-exportação dos modais
│   ├── SurvivorGame.tsx            # Coordenador do loop principal, PixiJS VFX, Auto-Pick e estado (Zustand)
│   └── UiGlyph.tsx                 # Glifos vetoriais de 10 biomas, 17 Ultimates, modos, dificuldades e constelações
├── types/
│   └── zzfx.d.ts                   # Declaração de tipos para a biblioteca zzfx
└── game/
    ├── __tests__/
    │   └── game.test.ts            # Suíte com 57 testes unitários e de regressão (Vitest)
    ├── audio/
    │   └── toneLayer.ts            # Síntese polifônica com reverb para fanfarras e alertas (Tone.js)
    ├── catalog/
    │   ├── enemies.ts              # Definições dos 24 inimigos e chefes
    │   ├── progression.ts          # 17 Caçadores, Maestria, 10 mapas, 23 passivos, 20 bênçãos, 32 conquistas
    │   ├── types.ts                # Tipos do catálogo de dados
    │   └── weapons.ts              # Definições e escalonamento das 51 armas
    ├── entities/
    │   ├── Effects.ts              # Pickup (com 9 power-ups), Particle (formas/rotação/gravidade) e FloatingText
    │   ├── Enemy.ts                # Enemy com animações 4 quadros, Alvos Procurados, flash e rastros
    │   ├── Player.ts               # Player com Combo Fever, 8 Arcanos, capa animada, dash e armas/passivos
    │   └── Projectile.ts           # Projectile com física avançada e sprites dedicados
    ├── icons/
    │   ├── characterSprites.ts     # Sprites 16×16 em 4 quadros (idle/idle2/walk1/walk2) dos 17 caçadores
    │   ├── core.ts                 # Helpers de conversão SVG/Canvas e paleta base
    │   ├── enemySprites.ts         # Sprites 16×16 dos 24 inimigos e chefes
    │   ├── itemSprites.ts          # Sprites 16×16 de passivos, bênçãos e pickups/power-ups
    │   ├── propSprites.ts          # Sprites 16×16 dos objetos e estruturas dos 10 biomas
    │   └── weaponSprites.ts        # Sprites 16×16 das 51 armas, evoluções e projéteis
    ├── render/
    │   ├── cosmetics.ts            # Renderizador compartilhado de Auras, Adornos, Dash Afterimages e Partículas
    │   ├── pixiOverlay.ts          # Camada WebGL/WebGPU PixiJS v8 + shaders Bloom, Shockwave e Glitch
    │   ├── renderEffects.ts        # Ataques especiais, garras, correntes, partículas e textos flutuantes
    │   ├── renderMinimap.ts        # Minimapa adaptativo aos 10 biomas, relíquias voláteis, alvos procurados e drops
    │   └── renderWorldEntities.ts  # 10 zonas interativas de bioma, relíquias voláteis, altares, mercador e Eclipse
    ├── adaptiveDifficulty.ts       # Diretor de dificuldade adaptativa (poder da build, alívio de pressão e tiers)
    ├── audio.ts                    # Motor Web Audio + Tone.js: compressor, 13 trilhas, ducking e 25+ SFX
    ├── combatLoop.ts               # Projéteis, táticas de inimigos (knight/lich/banshee), despawn e colisões
    ├── constellation.ts            # 8 Constelações (48 nós, 8 Keystones, 8 Maestrias e 4 Ascensões Astrais)
    ├── dailySeed.ts                # Gerador determinístico (pure-rand) da Corrida Diária
    ├── data.ts                     # Barrel de re-exportação do catálogo
    ├── engine.ts                   # Loop da simulação, Co-op local, Combo Fever, fila de level-up e cosméticos
    ├── engineHelpers.ts            # Dano, Parry Perfeito, altares, 6 eventos aleatórios, 10 zonas de bioma e missões
    ├── entities.ts                 # Barrel de re-exportação das entidades (Player, Enemy, Projectile, Effects)
    ├── finalBoss.ts                # Arena Rúnica, pilares ativos e 3 fases do Chefe Final (Senhor do Eclipse)
    ├── gameIconsData.ts            # Barrel de re-exportação dos sprites
    ├── merchant.ts                 # Loja de Campo: 10 ofertas, estoque rotativo, desconto -30% e reroll
    ├── renderer.ts                 # Câmera look-ahead, entidades, coroa de Alvo Procurado e iluminação por bioma
    ├── spatialGrid.ts              # Índice espacial R-Tree (RBush) O(log N) para hordas densas (até 420 mobs)
    ├── spawner.ts                  # Spawn por bioma, dificuldade adaptativa, 6 Maldições e itens no mapa
    ├── sprites.ts                  # Cache offscreen 4-quadros de mobs + silhuetas de flash de impacto
    ├── storage.ts                  # Persistência tolerante com Zod (incluindo Maestria e AutoPickMode) + IndexedDB
    ├── types.ts                    # Tipos compartilhados, AutoPickMode, Forja de Expedição, cosméticos e helpers
    ├── ultimates.ts                # Lógica dos 17 Especiais exclusivos dos caçadores
    ├── upgradePool.ts              # Pool de Level-Up, Maestria Evoluída, 12 Fusões Secretas, Auto-Pick e baús
    ├── weapons.ts                  # Lógica de disparo, físicas únicas e vozes sonoras das 51 armas
    ├── worldBackground.ts          # 10 biomas (simplex-noise), medalhão inicial, luzes, clima dinâmico e cache
    └── worldEvents.ts              # Relíquias Voláteis (Reação em Cadeia) & Contratos de Alvos Procurados (Jackpot)
```

---

## 🌐 Deploy & Créditos

- **Deploy automático (GitHub Pages & Android APK):** [`next.config.ts`](next.config.ts), [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) e [`.github/workflows/android-apk.yml`](.github/workflows/android-apk.yml) geram o build estático (`out/`) para o GitHub Pages e empacotam o APK Android nativo com Capacitor em tela cheia (`MainActivity.java` com `WindowInsets` imersivos).
- **Arte & Áudio:** sprites 16×16 em pixel art renderizados via SVG e `<canvas>` com cache offscreen em 4 quadros e silhuetas de flash, além de sintetizador Web Audio com compressor master, 13 trilhas musicais multi-camada e 25+ efeitos sonoros.
