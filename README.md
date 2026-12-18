# TaskTrack — Gerenciador de tarefas fullstack

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react) ![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?style=for-the-badge&logo=postgresql) ![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite) ![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker)

Aplicação fullstack de gerenciamento de tarefas com API REST, filtros, prioridades e interface React com dark mode.

**Demonstração online:** https://task-track-client.vercel.app

![TaskTrack — tela de tarefas](docs/images/tasktrack.png)

## ✨ Funcionalidades

- **CRUD completo** — criar, listar, buscar, editar e excluir tarefas
- **Filtros de listagem** — filtrar por status, buscar por texto e ordenar resultados
- **Prioridade urgente** — tarefas podem receber destaque visual sem poluir a interface
- **Status da tarefa** — marcar como concluída ou voltar para pendente
- **Persistência real** — dados armazenados em banco PostgreSQL
- **Contas privadas** — cadastro e login com tarefas isoladas por usuário
- **Sessão segura** — cookie HttpOnly assinado, proteção contra tentativas repetidas e logout
- **Demonstração pública** — consulta somente leitura de tarefas sem proprietário
- **API REST** — endpoints organizados para consumo pelo frontend
- **Interface React** — tela para listar, criar, editar, concluir e excluir tarefas
- **Validação de dados** — campos obrigatórios, limites de tamanho, status permitido e filtros válidos

> **Demonstração pública:** visitantes podem consultar tarefas de exemplo, mas não podem alterá-las. Cada conta mantém suas próprias tarefas privadas.

## 🛠️ Tecnologias

| Frontend | Backend | Banco/DevOps |
|---|---|---|
| React 19 | Node.js | PostgreSQL 17 |
| Vite 7 | Express 5 | Docker Compose |
| CSS | CORS | pg |
| Lucide React | dotenv | Git |

## 🖥️ Demonstração

A aplicação possui uma tela principal com formulário de criação, lista de tarefas e ações rápidas para concluir, editar e excluir.

Fluxo principal:

1. Criar uma tarefa pelo formulário.
2. Visualizar a tarefa na lista.
3. Marcar como concluída ou pendente.
4. Editar título e descrição.
5. Excluir tarefa.

## 🚀 Como rodar

### Pré-requisitos

- Node.js >= 20
- npm
- PostgreSQL instalado localmente ou Docker
### Instalação

### 1. Clone o repositório

```bash
git clone https://github.com/LuizGSN/TaskTrack.git
cd TaskTrack
```

Se você já está com a pasta do projeto aberta, apenas siga para o próximo passo.

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure o backend

Crie o arquivo `.env` a partir do exemplo:

```bash
copy server\.env.example server\.env
```

Configure a conexão com o PostgreSQL:

```env
DATABASE_URL=postgres://postgres:sua_senha@localhost:5432/todo_desafio
PORT=3333
JWT_SECRET=gere-um-segredo-aleatorio-com-pelo-menos-32-bytes
ALLOWED_ORIGINS=http://localhost:5173,https://task-track-client.vercel.app
```

Gere um segredo para `JWT_SECRET` e cole-o em `server/.env`:

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

### 4. Configure o banco de dados

Com PostgreSQL local:

```sql
CREATE DATABASE todo_desafio;
```

Ou use Docker:

```bash
docker compose up -d
```

### 5. Execute a migration

```bash
npm run db:migrate
```

### 6. Rode a aplicação

```bash
npm run dev
```

A aplicação estará disponível em:

- Frontend: `http://localhost:5173`
- API (via proxy): `http://localhost:5173/api`
- Health check direto do backend: `http://localhost:3333/health`

### Verificações

```bash
npm test
npm run lint
npm run build
```

### Carregar dados fictícios da demonstração

Após configurar o banco e executar a migration, você pode adicionar tarefas de exemplo:

```bash
npm run db:seed:demo
```

O comando não remove tarefas existentes; pode ser executado novamente para repor exemplos que tenham sido excluídos.
### Rodar com Docker

O projeto inclui um `docker-compose.yml` para subir o PostgreSQL com as credenciais padrão do `.env.example`.

```bash
docker compose up -d
npm run db:migrate
npm run dev
```
## 📁 Estrutura do projeto

```text
todo-list-api/
├── .gitignore
├── docker-compose.yml
├── package.json
├── README.md
│
├── client/
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── api.js          # Funções para consumir a API
│       ├── main.jsx        # Aplicação React
│       └── styles.css      # Estilos da interface
│
└── server/
    ├── .env.example        # Variáveis de ambiente modelo
    ├── package.json
    ├── db/
    │   ├── migrate.js      # Script de migration
    │   └── schema.sql      # Criação da tabela tasks
    └── src/
        ├── db.js           # Pool PostgreSQL
        ├── server.js       # Entry point + rotas da API
        ├── tasksRepository.js
        └── validation.js   # Validações de entrada
```

## 🔌 API

URL base local através do proxy Vite:

```text
http://localhost:5173/api
```

### Autenticação

O cadastro exige um e-mail válido e uma senha de pelo menos 12 caracteres. A sessão é mantida em cookie HttpOnly, SameSite=Lax e com validade de sete dias. Os endpoints de autenticação são limitados a 10 tentativas por IP a cada 15 minutos.

| Método | Path | Descrição |
|---|---|---|
| `POST` | `/api/auth/register` | Criar conta e iniciar sessão |
| `POST` | `/api/auth/login` | Iniciar sessão |
| `GET` | `/api/auth/me` | Consultar conta da sessão atual |
| `POST` | `/api/auth/logout` | Encerrar a sessão |

O cookie não pode ser lido pelo JavaScript da página. Em produção, o cliente usa o proxy same-origin definido em `client/vercel.json`; não configure `VITE_API_URL` apontando diretamente para o Render.

### Health Check

| Método | Path | Descrição |
|---|---|---|
| `GET` | `/api/health` | Verifica se a API está online |

Resposta:

```json
{
  "status": "ok"
}
```

### Tarefas

| Método | Path | Descrição |
|---|---|---|
| `GET` | `/api/tasks` | Listar tarefas da conta autenticada |
| `GET` | `/api/tasks/:id` | Buscar uma tarefa da conta autenticada |
| `POST` | `/api/tasks` | Criar uma tarefa na conta autenticada |
| `PUT` | `/api/tasks/:id` | Atualizar uma tarefa da conta autenticada |
| `PATCH` | `/api/tasks/:id` | Atualizar parcialmente uma tarefa da conta autenticada |
| `DELETE` | `/api/tasks/:id` | Excluir uma tarefa da conta autenticada |
| `GET` | `/api/demo/tasks` | Listar tarefas compartilhadas sem autenticação (somente leitura) |

Todas as rotas `/api/tasks` exigem uma sessão válida e restringem consultas, edições e exclusões ao proprietário autenticado. Tarefas preexistentes, sem `user_id`, são preservadas e aparecem apenas em `/api/demo/tasks`.

### Filtros de Listagem

O endpoint `GET /api/tasks` aceita filtros via query params:

| Parâmetro | Valores | Descrição |
|---|---|---|
| `status` | `pending`, `completed` | Filtra tarefas por status |
| `priority` | `normal`, `urgent` | Filtra tarefas por prioridade |
| `search` | texto com até 80 caracteres | Busca no título e na descrição |
| `sort` | `createdAt`, `updatedAt`, `title`, `status`, `priority` | Campo usado na ordenação |
| `order` | `asc`, `desc` | Direção da ordenação |

Exemplo:

```text
/api/tasks?status=pending&priority=urgent&search=readme&sort=title&order=asc
```

### Modelo de Tarefa

```json
{
  "id": 1,
  "title": "Estudar Express",
  "description": "Criar endpoints REST",
  "status": "pending",
  "priority": "urgent",
  "createdAt": "2026-05-13T19:13:14.140Z",
  "updatedAt": "2026-05-13T19:13:14.140Z"
}
```

Status aceitos:

- `pending` — tarefa pendente
- `completed` — tarefa concluída

Prioridades aceitas:

- `normal` — tarefa comum
- `urgent` — tarefa urgente com destaque visual

### ✅ Validações

### Corpo das requisições

| Campo | Regra |
|---|---|
| `title` | Obrigatório, texto e no máximo 120 caracteres |
| `description` | Opcional, texto e no máximo 500 caracteres |
| `status` | Opcional, apenas `pending` ou `completed` |
| `priority` | Opcional, apenas `normal` ou `urgent` |

Campos não previstos no corpo da requisição são rejeitados.

### Parâmetros de rota e filtros

- `id` deve ser um número inteiro positivo.
- `status` deve ser `pending` ou `completed`.
- `priority` deve ser `normal` ou `urgent`.
- `search` deve ter no máximo 80 caracteres.
- `sort` deve ser `createdAt`, `updatedAt`, `title`, `status` ou `priority`.
- `order` deve ser `asc` ou `desc`.

### 🧪 Exemplos de uso

Registre uma conta e salve a sessão em um cookie jar:

```bash
curl -c cookies.txt -X POST http://localhost:5173/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"luiz@example.com\",\"password\":\"senha-forte-com-12\"}"
```

### Criar tarefa

```bash
curl -b cookies.txt -X POST http://localhost:5173/api/tasks \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Estudar Express\",\"description\":\"Criar endpoints REST\",\"status\":\"pending\",\"priority\":\"urgent\"}"
```

Resposta:

```json
{
  "id": 1,
  "title": "Estudar Express",
  "description": "Criar endpoints REST",
  "status": "pending",
  "priority": "urgent",
  "createdAt": "2026-05-13T19:13:14.140Z",
  "updatedAt": "2026-05-13T19:13:14.140Z"
}
```

### Listar tarefas

```bash
curl -b cookies.txt http://localhost:5173/api/tasks
```

Com filtros:

```bash
curl -b cookies.txt "http://localhost:5173/api/tasks?status=completed&priority=urgent&sort=updatedAt&order=desc"
```

Resposta:

```json
[
  {
    "id": 1,
    "title": "Estudar Express",
    "description": "Criar endpoints REST",
    "status": "pending",
    "priority": "urgent",
    "createdAt": "2026-05-13T19:13:14.140Z",
    "updatedAt": "2026-05-13T19:13:14.140Z"
  }
]
```

### Buscar tarefa por ID

```bash
curl -b cookies.txt http://localhost:5173/api/tasks/1
```

### Atualizar tarefa completa

```bash
curl -b cookies.txt -X PUT http://localhost:5173/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Estudar React\",\"description\":\"Consumir a API no frontend\",\"status\":\"completed\",\"priority\":\"normal\"}"
```

### Marcar tarefa como concluída

```bash
curl -b cookies.txt -X PATCH http://localhost:5173/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d "{\"status\":\"completed\"}"
```

### Marcar tarefa como urgente

```bash
curl -b cookies.txt -X PATCH http://localhost:5173/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d "{\"priority\":\"urgent\"}"
```

### Excluir tarefa

```bash
curl -b cookies.txt -X DELETE http://localhost:5173/api/tasks/1
```

Resposta:

```http
204 No Content
```

### ⚠️ Tratamento de erros

Formato padrão:

```json
{
  "errors": ["Mensagem do erro."]
}
```

| Código | Quando acontece |
|---|---|
| `400 Bad Request` | Dados inválidos, ID inválido, status inválido ou prioridade inválida |
| `401 Unauthorized` | Sessão ausente, inválida ou expirada |
| `409 Conflict` | E-mail já cadastrado |
| `429 Too Many Requests` | Limite de tentativas de autenticação excedido |
| `404 Not Found` | Tarefa não encontrada |
| `500 Internal Server Error` | Erro inesperado no servidor |

Exemplo:

```json
{
  "errors": ["O título é obrigatório."]
}
```

## 🧪 Testes

```bash
npm test
npm run lint
npm run build
```

## 🌐 Deploy

Sugestão de deploy:

### Backend — Render ou Railway

1. Crie um serviço web apontando para a pasta `server/`.
2. Configure a variável `DATABASE_URL` com a string de conexão do PostgreSQL.
3. Configure `JWT_SECRET` com um segredo aleatório de pelo menos 32 bytes, `NODE_ENV=production` e `ALLOWED_ORIGINS` com o domínio do frontend.
4. Rode `npm run db:migrate` no ambiente de produção antes de iniciar a nova versão.

### Frontend — Vercel ou Netlify

1. No Vercel, configure o diretório raiz para `client/`; `client/vercel.json` encaminha `/api/*` ao backend.
2. Atualize o destino do proxy em `client/vercel.json` se a URL do serviço Render mudar.
3. Não defina `VITE_API_URL` para o domínio Render: o proxy mantém a sessão no mesmo site e permite usar o cookie HttpOnly.

O fluxo não inclui verificação de e-mail nem recuperação de senha. Para uso sensível em produção, esses recursos e uma política de retenção de dados devem ser adicionados antes de abrir o cadastro ao público.

## 📝 Licença

Este projeto foi desenvolvido para fins de desafio técnico.

---

Desenvolvido por [Luiz Gonzaga](https://github.com/LuizGSN) — Estudante de Análise e Desenvolvimento de Sistemas

## 👨‍💻 Autor

Desenvolvido por **LuizGSN** — Suporte Técnico & Desenvolvimento Full Stack.

[Portfólio](https://portfolio-luizgsn.vercel.app) · [GitHub](https://github.com/LuizGSN) · [LinkedIn](https://www.linkedin.com/in/luizgsn/)
