# Book Library App

Aplicação web de biblioteca de livros feita com **Vue 3** e **Quasar**. Pesquisa livros através da **API do Google Books**, mostra os detalhes de cada livro e permite guardar favoritos. Tem uma área de utilizador e uma área de administração.

## Funcionalidades

- **Pesquisa de livros** na API do Google Books, com paginação ("Load More Books")
- **Página de detalhes** de cada livro (capa, autor, descrição)
- **Favoritos:** adicionar, remover e limpar, guardados numa API REST local (json-server)
- **Área do utilizador** com os seus favoritos
- **Área de administração:** painel e gestão de livros locais (adicionar, editar e eliminar)
- Entrada como utilizador ou como administrador (login simulado, sem autenticação real)

## Tecnologias

- **Vue 3** + **Quasar Framework** (Vite)
- **Pinia** (gestão de estado)
- **Vue Router** (rotas e layouts separados para utilizador, admin e login)
- **Axios** (chamadas HTTP)
- **json-server** (API REST simulada em `db.json`)
- ESLint + Prettier

## Estrutura

```
src/
├── pages/       # Início, detalhes do livro, dashboard, login e admin
├── layouts/     # MainLayout, AdminLayout, AuthLayout
├── stores/      # Pinia (favoritos)
├── services/    # API local (json-server)
├── utils/       # Cliente da API do Google Books
└── router/      # Rotas
```

## Como executar

Requisitos: **Node.js 20** ou superior.

```bash
git clone https://github.com/Silva511/Book-Library-App.git
cd Book-Library-App
npm install

# Terminal 1: API local de favoritos (porta 3001)
npm run server

# Terminal 2: aplicação
npm run dev
```

## Autor

**Evandro Rocha** — [GitHub](https://github.com/Silva511) · [LinkedIn](https://www.linkedin.com/in/evandro-rocha-2559bb34b)
