# 🎃 Halloween Run Cerquilho 2026

![Halloween Run Cerquilho 2026](./public/og.png)

Experiência digital criada para a **Halloween Run Cerquilho 2026**, com identidade visual noturna, navegação responsiva e recursos interativos voltados à divulgação do evento.

## ✨ Destaques

- Portal de entrada temático, sem coleta de senha
- Contagem regressiva para a largada
- Relógio em tempo real de Cerquilho/SP
- Corrida 5K e caminhada 3K
- Carrossel de destaques e galeria
- Trilha sonora temática
- Photo Booth com acesso à câmera do celular
- Compartilhamento pelo WhatsApp
- Integração com Ticket Sports, mapa e regulamento
- Layout responsivo para celular, tablet e computador
- Painel administrativo de demonstração
- Compatível com **GitHub Pages**

## 🚀 Publicação no GitHub Pages

Esta edição foi preparada para funcionar diretamente em um repositório de projeto, inclusive em endereços no formato:

`usuario.github.io/NOME-DO-REPOSITORIO/`

Configuração recomendada:

**Settings → Pages → Deploy from a branch → main → /(root)**

O `index.html` já está na raiz e todos os arquivos locais usam caminhos compatíveis com o subdiretório do GitHub Pages.

## 🧩 Tecnologias

- React no navegador
- TypeScript/TSX na versão de desenvolvimento original
- HTML5 + CSS responsivo
- APIs do navegador para câmera, áudio, compartilhamento e armazenamento local
- GitHub Pages para hospedagem da edição estática

## 📁 Código-fonte

O repositório preserva as pastas do projeto original (`app`, `db`, `drizzle` etc.) para demonstrar a arquitetura e a evolução do sistema. A publicação estática usa principalmente:

- `index.html`
- `static-app.js`
- `static.css`
- `admin.html`
- `public/`

## ⚠️ Sobre a edição GitHub Pages

GitHub Pages é hospedagem estática e não executa rotas `/api`, banco Cloudflare D1 ou autenticação de servidor. Por isso, nesta edição de portfólio, métricas e o painel ADM são armazenados somente no navegador (`localStorage`). A tela de senha local foi removida da demonstração pública para não simular autenticação real.

Para produção com dados compartilhados e autenticação real, o mesmo front-end pode ser conectado a um backend externo como Cloudflare Workers/D1 ou Supabase.

---

**Criação + Tecnologia:** Plexo.VIVA / InfoTech.io
