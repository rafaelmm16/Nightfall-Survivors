# 🌙 Nightfall Survivors

Jogo web de sobrevivência gótica e ação roguelite estilo *Vampire Survivors*, construído com **Next.js 16**, **React 19**, **TypeScript** e **HTML5 Canvas 2D**.

---

## ✨ Recursos

- **Caçadores Únicos & Desbloqueáveis:** jogue com **Kael**, **Lyra**, **Vesper** e **Ignis**, cada um com arma inicial, atributos e bônus exclusivos.
- **Arsenal & Evoluções:** 8 armas com até 8 níveis e **evoluções lendárias** ao combinar a arma no nível máximo com seu item passivo correspondente.
- **4 Níveis de Dificuldade:** **Fácil**, **Normal**, **Difícil** e **Pesadelo**, ajustando velocidade, vida, dano, taxa de spawn e bônus de ouro.
- **Loja Vitalícia:** gaste o ouro coletado nas partidas em melhorias permanentes (com opção de reembolso total).
- **Bestiário & Grimório:** consulte atributos de todas as 12 criaturas e chefes (ajustados pela dificuldade selecionada) e receitas de evolução diretamente no menu.
- **Mundo & Mini Mapa:** cenário procedural com ruínas, pilares, lápides, braseiros acesos e itens espalhados, acompanhado de um mini mapa em tempo real.
- **Baús de Tesouro Interativos:** modal visual ao coletar baús com opção de **Coletar Tesouro** ou **Pular Baú**.
- **Sprites Customizados em Canvas & Áudio Procedural:** jogador, inimigos e chefes desenhados em Canvas offscreen (com cache para alto FPS) e efeitos sonoros sintetizados via Web Audio API.

---

## 🎮 Controles

| Ação | Teclado / Touch |
| :--- | :--- |
| **Movimentar** | `W` `A` `S` `D` ou `Setas` / Joystick virtual (mobile) |
| **Pausar / Continuar** | `ESC` ou `P` |
| **Modo Desenvolvedor (oculto)** | `F9` ou 5 cliques no emblema `🌙` no menu principal |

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

### Verificação de tipos e build de produção
```bash
npm run typecheck
npm run build
```

---

## 📁 Estrutura do Projeto

```text
src/
├── app/
│   ├── globals.css          # Tema gótico, layout do menu, HUD e modais
│   ├── icon.svg             # Ícone da guia do navegador
│   ├── layout.tsx           # Fontes (Cinzel + Inter) e metadados
│   └── page.tsx             # Página principal
├── components/
│   ├── Hud.tsx              # Barra de XP, HP, inventário, cronômetro, chefe e joystick
│   ├── MainMenu.tsx         # Menu principal (Jogar, Loja, Grimório, Bestiário)
│   ├── Modals.tsx           # Modais de Level Up, Baú, Pausa e Fim de Jogo
│   └── SurvivorGame.tsx     # Coordenador do loop principal e entradas
└── game/
    ├── audio.ts             # Sintetizador de efeitos sonoros (Web Audio API)
    ├── data.ts              # Definições de armas, passivos, caçadores, inimigos e loja
    ├── engine.ts            # Simulação, ondas, chefes, colisões e pickups
    ├── entities.ts          # Classes Player, Enemy, Projectile, Pickup, Particle
    ├── renderer.ts          # Renderização do mundo, entidades e mini mapa
    ├── sprites.ts           # Geração em cache dos sprites em Canvas
    ├── storage.ts           # Persistência de progresso e recordes (localStorage)
    ├── types.ts             # Tipos compartilhados e helpers
    └── weapons.ts           # Lógica de disparo e evolução das armas
```

---

## 🌐 Deploy (GitHub Pages)

O arquivo `next.config.ts` já está configurado para exportação estática (`output: 'export'` e `basePath: '/Survivor-Game'` em produção). Basta executar `npm run build` para gerar a pasta `out/` ou utilizar o workflow de GitHub Pages configurado no repositório.
