# Portfólio de Caio Alves

Portfólio comercial em Next.js (App Router), TypeScript e Tailwind CSS, com três demos que rodam inteiras no navegador.

| Rota | O que é |
|---|---|
| `/` | Portfólio, simulador de prazo e contato |
| `/demos/landing` | Atelier Vitta: landing de clínica com pré-agendamento em 3 etapas |
| `/demos/sistema` | FluxoOS: ordens de serviço, quadro de etapas e cobrança Pix (dados em `localStorage`) |
| `/demos/automacao` | AutoSheet: limpeza de CSV, log, antes e depois, download e relatório |

## Antes de publicar

Edite `src/config/contato.ts`: WhatsApp, e-mail, GitHub, LinkedIn, prazos do simulador e tempo de resposta.

## Rodar

```bash
npm install
npm run dev
```

## Deploy

Importe o repositório na Vercel. Não há variáveis de ambiente; todas as rotas são estáticas.
