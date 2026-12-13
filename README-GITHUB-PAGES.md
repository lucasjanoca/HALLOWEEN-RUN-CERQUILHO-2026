# Halloween Run Cerquilho 2026 — GitHub Pages Edition

Versão estática preparada para publicação direta no **GitHub Pages**, mantendo o visual e as principais interações da versão original.

## Publicar

1. Envie todo o conteúdo desta pasta para a raiz da branch `main`.
2. No GitHub: **Settings → Pages**.
3. Em **Source**, escolha `Deploy from a branch`.
4. Selecione `main` e `/(root)`.
5. Salve e aguarde a publicação.

O arquivo `index.html` já está na raiz e os caminhos foram convertidos para funcionar mesmo quando o projeto fica em `usuario.github.io/NOME-DO-REPOSITORIO/`.

## O que foi preservado

- visual principal, animações e responsividade;
- portal de entrada público, sem coleta de senha;
- carrosséis e galeria;
- contagem regressiva e relógio;
- câmera temática/photo booth;
- trilha sonora;
- compartilhamento por WhatsApp;
- links de inscrição, mapa, regulamento e calendário;
- área ADM visual em `admin.html`;
- funcionamento como PWA/cache básico.

## Limitação do GitHub Pages

GitHub Pages não executa APIs, banco D1 ou código de servidor. Nesta edição, analytics e o painel ADM usam `localStorage`, portanto os dados ficam somente no navegador/dispositivo que gerou as interações. A falsa tela de senha local foi removida; o portal é uma demonstração pública, sem autenticação de servidor.

Para manter dados compartilhados, login seguro e analytics reais sem mudar o visual do cliente, conecte esta versão a um backend externo (Cloudflare Worker, Supabase etc.).

## Estrutura

- `index.html` — página publicada pelo GitHub Pages
- `static-app.js` — aplicação cliente compilada
- `static.css` — estilos
- `admin.html` — painel estático de portfólio
- `public/` — imagens, áudio e arquivos do evento
- `app/`, `db/`, `drizzle/` — código-fonte original preservado para portfólio
