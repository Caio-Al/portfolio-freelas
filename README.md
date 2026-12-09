# Portfólio de Caio Alves

Portfólio comercial em Next.js (App Router), TypeScript e Tailwind CSS, com três demos que rodam inteiras no navegador.

| Rota | O que é |
|---|---|
| `/` | Portfólio, simulador de prazo e contato |
| `/demos/landing` | Atelier Vitta: landing de clínica com pré-agendamento em 3 etapas |
| `/demos/sistema` | FluxoOS: ordens de serviço, quadro de etapas e cobrança Pix (dados em `localStorage`) |
| `/demos/automacao` | AutoSheet: limpeza de CSV, log, antes e depois, download e relatório |

## Onde editar

Contatos, prazos do simulador e tempo de resposta ficam em `src/config/contato.ts`. O projeto em destaque (Tablekeep, com link ao vivo e do código) é o objeto `destaque` em `src/app/page.tsx`; o print dele é `public/projetos/tablekeep.jpg` (1440×900). A foto da seção "Quem escreve o código" é `public/foto-caio.jpg` (proporção 4:5).

## Rodar

```bash
npm install
npm run dev
```

## Deploy

Importe o repositório na Vercel. Não há variáveis de ambiente; todas as rotas são estáticas.
