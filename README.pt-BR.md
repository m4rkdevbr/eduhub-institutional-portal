<div align="center">

<img src="src/assets/logo-azul-horizontal.svg" alt="EduHub 360" width="260">

# EduHub 360 · Portal institucional para EdTech

**Plataforma web multiperfil, feita para uma empresa de serviços educacionais: hub de notícias público, portal do cliente, CMS editorial e admin operacional, tudo em TypeScript.**

[English](README.md) · **Português**

</div>

> **Sobre este repositório.** É a vitrine pública de uma plataforma que projetei e construí para um cliente real. Marca, pessoas, nomes de clientes, mídias e dados de infraestrutura foram trocados por uma empresa fictícia ("Acme Educação") e dados de demonstração. O código, a arquitetura e as funcionalidades são os reais.

## O problema

O cliente vende tecnologia e consultoria educacional para prefeituras e redes privadas. Conteúdo, documentos e comunicação viviam em e-mails, PDFs e planilhas. Era preciso:

- um **site público** com hub de notícias que passasse credibilidade para contratos públicos;
- uma **área restrita** onde cada cliente vê só os próprios contratos, documentos técnicos e alertas;
- um **CMS** para o marketing publicar sem desenvolvedor;
- um **admin operacional** para leads, newsletter, chamados e links com token enviados a prospects.

## Telas

| Hub público | Portal do cliente |
|---|---|
| ![Home](docs/screenshots/home.jpg) | ![Portal](docs/screenshots/restrito.jpg) |
| **CMS editorial** | **Admin operacional** |
| ![CMS](docs/screenshots/cms.jpg) | ![Admin](docs/screenshots/admin.jpg) |

## Destaques técnicos

- **React 19 + Vite + Tailwind 4 + TanStack Query** no front; **Express + Prisma + PostgreSQL 16** na API; **BullMQ + Redis** para newsletter, PDFs e tarefas agendadas.
- **~16.700 linhas** de TypeScript, **~100 endpoints**, **19 modelos**, **8 perfis** com matriz de permissões.
- **Segurança:** access token de 15 min e refresh token rotativo em cookie `httpOnly`, guardado com hash e com revogação da família inteira em caso de reuso; RBAC no back e no front; isolamento por cliente; Helmet, CORS, rate limit, reCAPTCHA v3 e sanitização de HTML.
- **CI** com Postgres e Redis: typecheck, builds, teste da matriz RBAC, teste de rotação de refresh e smoke test de segurança com 11 verificações contra a API rodando.
- **Deploy** em VPS com Nginx e PM2 (API + worker).

## Rodar localmente

```bash
docker compose up -d
cd api && cp .env.example .env && npm install
npx prisma migrate deploy && npm run db:seed
npm run dev
# outro terminal, na raiz
npm install && npm run dev:front
```

Contas de demonstração (senha `demo2024`): `admin@acme-educacao.example` (equipe interna) e `gestor.educacao@municipio-exemplo.mg.gov.br` (gestor público).

## Meu papel

Fui o único engenheiro: levantamento com o cliente, UX, front-end, API, modelagem, segurança, CI e deploy.

## Autor

**Fábio Marques**, Full-Stack & AI Engineer · [LinkedIn](https://www.linkedin.com/in/m4rkdev/)
