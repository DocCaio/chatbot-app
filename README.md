# Chatbot Gemini

Chat com IA construído com **React**, **TypeScript** e **Tailwind CSS**, usando a **API do Google Gemini** com respostas em streaming, histórico de conversas salvo no navegador e rotas com **React Router**.

![Node](https://img.shields.io/badge/Node-24-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)
![Yarn](https://img.shields.io/badge/Yarn-4-2C8EBB?logo=yarn&logoColor=white)

## Sumário

- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Pré-requisitos](#pré-requisitos)
- [Como rodar](#como-rodar)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Scripts](#scripts)
- [Arquitetura](#arquitetura)
- [Rotas](#rotas)
- [CI/CD](#cicd)
- [Segurança da chave da API](#segurança-da-chave-da-api)
- [Próximos passos](#próximos-passos)

## Funcionalidades

- Respostas em **streaming**, exibidas conforme o Gemini escreve
- Botão **Parar** para interromper a resposta (o trecho já gerado é mantido)
- **Múltiplas conversas** com histórico salvo no `localStorage`
- Renderização de **Markdown** (listas, links e blocos de código)
- Barra lateral com lista de conversas, criação e exclusão
- Rotas dedicadas por conversa (`/chat/:conversationId`)
- Layout responsivo (menu lateral em gaveta no mobile) e **dark mode** automático
- Tratamento de erros (chave ausente, falha de rede, resposta vazia)

## Tecnologias

| Área | Ferramentas |
| --- | --- |
| Interface | React, TypeScript (TSX), Tailwind CSS |
| Rotas | React Router |
| IA | Google Gemini via `@google/genai` |
| Build | Vite |
| Testes | Vitest, Testing Library |
| Qualidade | ESLint, `tsc` |
| Pacotes | Yarn 4 (Corepack), Node 24 |
| CI/CD | GitHub Actions, Vercel |

## Pré-requisitos

- **Node.js 24** (há um `.nvmrc` na raiz)
- **Yarn 4**, ativado pelo Corepack (já vem com o Node)
- Uma **chave da API do Gemini** (gratuita para estudo): <https://aistudio.google.com/apikey>

## Como rodar

```bash
# 1. Clonar
git clone <url-do-repositorio>
cd <pasta-do-projeto>

# 2. Usar o Node 24 e ativar o Yarn
nvm use            # lê o .nvmrc
corepack enable

# 3. Instalar as dependências
yarn install

# 4. Configurar o ambiente
cp .env.example .env
# edite o .env e cole sua chave

# 5. Iniciar
yarn dev
```

Abra <http://localhost:5173>.

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `VITE_GEMINI_API_KEY` | Sim | Chave da API do Google Gemini |
| `VITE_BASE` | Não | Caminho base do app (padrão: `/`) |

O arquivo `.env` não deve ser commitado. Use o `.env.example` como modelo.

## Scripts

| Comando | O que faz |
| --- | --- |
| `yarn dev` | Servidor de desenvolvimento |
| `yarn build` | Checagem de tipos e build de produção |
| `yarn preview` | Serve o build localmente |
| `yarn lint` | Roda o ESLint |
| `yarn typecheck` | Checa os tipos sem gerar arquivos |
| `yarn test` | Roda os testes com Vitest |

## Arquitetura

```
src/
├── app/
│   ├── router.tsx                 # definição das rotas
│   ├── providers.tsx              # estado global das conversas
│   └── conversations-context.ts   # contexto e hook useConversations
├── pages/
│   ├── HomePage.tsx
│   ├── ChatPage.tsx
│   └── NotFoundPage.tsx
├── components/
│   ├── layout/                    # AppLayout, Sidebar, Header
│   └── chat/                      # MessageList, MessageBubble, ChatInput, TypingIndicator
├── hooks/
│   └── useChat.ts                 # mensagens, streaming, erros e persistência
├── services/
│   └── gemini.ts                  # única camada que fala com a API
├── lib/
│   └── storage.ts                 # leitura e escrita no localStorage
├── types/
│   └── chat.ts                    # Message, Conversation, contratos
├── index.css
└── main.tsx
```

Decisões principais:

- **Componentes não conhecem a API.** Eles usam o hook `useChat`, que chama `services/gemini.ts`. Trocar o Gemini por outro provedor (ou por um backend próprio) exige mexer só nesse arquivo, mantendo o contrato `ChatStreamFn`.
- **Streaming com `AsyncGenerator`.** O serviço devolve os trechos conforme chegam e aceita um `AbortSignal` para cancelar.
- **Persistência por resposta.** O histórico é gravado ao fim de cada resposta, e não a cada trecho, evitando serializar tudo a cada token.
- **Estado global só do que é compartilhado.** A lista de conversas fica no contexto, e o estado de uma conversa em andamento fica no `useChat`.

## Rotas

| Caminho | Página |
| --- | --- |
| `/` | Página inicial |
| `/chat` | Nova conversa |
| `/chat/:conversationId` | Conversa existente |
| `*` | Página não encontrada |

## CI/CD

Dois workflows em `.github/workflows/`:

**CI** (`ci.yml`): roda em pull requests e em pushes na `main`.
`install --immutable` → lint → typecheck → testes → build.

**CD** (`cd.yml`): roda depois que o CI passa na `main` e publica em produção na **Vercel**. Também pode ser disparado manualmente em *Actions → CD → Run workflow*.

### Configuração do deploy

1. Rode `npx vercel link` uma vez localmente e leia o `.vercel/project.json`.
2. Em **Settings → Secrets and variables → Actions** do GitHub, crie:

| Secret | Origem |
| --- | --- |
| `VERCEL_TOKEN` | <https://vercel.com/account/tokens> |
| `VERCEL_ORG_ID` | `orgId` do `.vercel/project.json` |
| `VERCEL_PROJECT_ID` | `projectId` do `.vercel/project.json` |

3. Na Vercel, em **Settings → Environment Variables**, cadastre `VITE_GEMINI_API_KEY` no ambiente *Production*.
4. Desative o deploy automático pelo Git na Vercel para evitar dois deploys por push.
5. Mantenha um `vercel.json` na raiz para as rotas do React Router:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

## Segurança da chave da API

Variáveis `VITE_*` são embutidas no bundle e ficam **visíveis no navegador**. Isso é aceitável para estudo e demonstrações, mas para uso real:

- Restrinja a chave por domínio (HTTP referrer) no Google Cloud, **ou**
- Mova a chamada ao Gemini para um backend (por exemplo, um proxy em Spring Boot) e deixe a chave apenas no servidor. Basta reimplementar `streamChat` em `services/gemini.ts`, mantendo a mesma assinatura.

Se a chave vazar, revogue e gere outra no AI Studio.


## Licença

Mit.