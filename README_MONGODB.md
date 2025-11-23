# Sistema de Gerenciamento de Estoque - MongoDB

Sistema completo de gerenciamento de estoque desenvolvido com **Next.js** e **MongoDB**.

## 🔄 Migração PostgreSQL → MongoDB

Este projeto foi **refatorado** para usar MongoDB em vez de PostgreSQL, mantendo 100% das funcionalidades originais.

## 🚀 Tecnologias Utilizadas

- **Frontend**: Next.js 14.2.3 + React 18
- **Backend**: Next.js API Routes (Node.js)
- **Banco de Dados**: **MongoDB** (migrado de PostgreSQL)
- **Autenticação**: JWT (JSON Web Tokens)
- **UI Components**: shadcn/ui + Tailwind CSS
- **Segurança**: bcryptjs para hash de senhas

## 📋 Funcionalidades

### ✅ Todas as funcionalidades mantidas:

- **Autenticação**: Login, registro, JWT, níveis de permissão
- **Dashboard**: Estatísticas, alertas de estoque, valor total
- **Produtos**: CRUD completo, alertas de estoque baixo
- **Fornecedores**: CRUD completo, relacionamento com produtos
- **Clientes**: CRUD completo, suporte CPF/CNPJ
- **Movimentações**: Registro de compras, vendas, perdas, ajustes
- **Relatórios**: Exportação CSV
- **Usuários**: Gerenciamento completo (admin)

## 🗄️ Estrutura do Banco MongoDB

### Collections:

1. **usuarios** - Gestão de usuários do sistema
2. **produtos** - Catálogo de produtos
3. **fornecedores** - Cadastro de fornecedores
4. **clientes** - Cadastro de clientes (CPF/CNPJ)
5. **movimentacoes** - Histórico de movimentações

### Schema das Collections:

#### usuarios
```javascript
{
  _id: "uuid",
  nome: String,
  email: String (unique),
  senha_hash: String,
  nivel_permissao: "operador" | "gestor" | "administrador",
  created_at: Date,
  updated_at: Date
}
```

#### produtos
```javascript
{
  _id: "uuid",
  nome: String,
  categoria: String,
  preco: Number,
  quantidade: Number,
  validade: Date,
  valor_limite: Number,
  foto_url: String,
  fornecedor_ids: [String],
  created_at: Date,
  updated_at: Date
}
```

#### fornecedores
```javascript
{
  _id: "uuid",
  nome: String,
  imagem: String,
  email: String,
  contato: String,
  politica_devolucao: String,
  produto_ids: [String],
  created_at: Date,
  updated_at: Date
}
```

#### clientes
```javascript
{
  _id: "uuid",
  nome: String,
  email: String,
  contato: String,
  cpf: String,
  cnpj: String,
  created_at: Date,
  updated_at: Date
}
```

#### movimentacoes
```javascript
{
  _id: "uuid",
  produto_id: String,
  usuario_id: String,
  cliente_id: String,
  quantidade: Number,
  tipo: "compra" | "venda" | "perda" | "ajuste" | "devolucao",
  observacao: String,
  data: Date
}
```

## ⚙️ Configuração

### 1. Variáveis de Ambiente (.env)

```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=estoque_db
JWT_SECRET=estoque_jwt_secret_key_2024_secure
NEXT_PUBLIC_BASE_URL=https://seu-dominio.com
CORS_ORIGINS=*
```

### 2. Opções de Conexão MongoDB

#### Opção A: MongoDB Local
```env
MONGO_URL=mongodb://localhost:27017
```

#### Opção B: MongoDB Atlas (Cloud)
```env
MONGO_URL=mongodb+srv://usuario:senha@cluster.mongodb.net/?retryWrites=true&w=majority
```

#### Opção C: MongoDB com Autenticação
```env
MONGO_URL=mongodb://usuario:senha@localhost:27017/estoque_db?authSource=admin
```

### 3. Instalação de Dependências

```bash
cd Gerenciador-principal-main
yarn install
```

### 4. Inicializar Banco de Dados

Execute o script de inicialização para criar as collections, índices e usuário administrador:

```bash
node scripts/init-db.js
```

Este script irá:
- ✅ Criar todas as collections necessárias
- ✅ Criar índices para melhor performance
- ✅ Criar usuário administrador padrão

### 5. Executar o Projeto

```bash
yarn dev
```

A aplicação estará disponível em: `http://localhost:3000`

## 🔐 Credenciais Padrão

**Administrador:**
- Email: `admin@estoque.com`
- Senha: `admin123`

⚠️ **IMPORTANTE**: Altere essas credenciais após o primeiro acesso!

## 📊 Níveis de Permissão

### Operador
- Visualizar todos os dados
- Criar/editar clientes
- Registrar movimentações

### Gestor
- Todas as permissões de Operador
- Criar/editar produtos e fornecedores
- Deletar clientes

### Administrador
- Todas as permissões de Gestor
- Deletar produtos e fornecedores
- Gerenciar usuários do sistema

## 🔧 API Endpoints

Todos os endpoints permanecem os mesmos da versão PostgreSQL:

### Autenticação
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Registro
- `GET /api/auth/me` - Usuário atual

### Produtos
- `GET /api/produtos` - Listar
- `POST /api/produtos` - Criar
- `PUT /api/produtos/:id` - Atualizar
- `DELETE /api/produtos/:id` - Deletar

### Fornecedores
- `GET /api/fornecedores` - Listar
- `POST /api/fornecedores` - Criar
- `PUT /api/fornecedores/:id` - Atualizar
- `DELETE /api/fornecedores/:id` - Deletar

### Clientes
- `GET /api/clientes` - Listar
- `POST /api/clientes` - Criar
- `PUT /api/clientes/:id` - Atualizar
- `DELETE /api/clientes/:id` - Deletar

### Movimentações
- `GET /api/movimentacoes` - Listar
- `POST /api/movimentacoes` - Criar

### Usuários (Admin)
- `GET /api/usuarios` - Listar
- `POST /api/usuarios` - Criar
- `PUT /api/usuarios/:id` - Atualizar
- `DELETE /api/usuarios/:id` - Deletar

### Outros
- `GET /api/stats` - Estatísticas
- `GET /api/alertas` - Alertas de estoque
- `GET /api/relatorios?tipo=produtos&formato=csv` - Relatórios

## 🚀 Deploy

### MongoDB Atlas (Recomendado para produção)

1. Crie uma conta em [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Crie um cluster gratuito
3. Configure Network Access (adicione seu IP ou 0.0.0.0/0 para qualquer IP)
4. Crie um usuário de banco de dados
5. Copie a string de conexão
6. Atualize o `.env` com sua string de conexão

### Variáveis de Ambiente em Produção

Certifique-se de configurar todas as variáveis no seu provedor de hosting:

```env
MONGO_URL=sua_connection_string_mongodb
DB_NAME=estoque_db
JWT_SECRET=seu_jwt_secret_seguro
NEXT_PUBLIC_BASE_URL=https://seu-dominio.com
```

## 🔍 Troubleshooting

### Erro de Conexão MongoDB

Se você ver o erro: `MongoServerError: Authentication failed`

**Solução:**
1. Verifique se o usuário e senha estão corretos na MONGO_URL
2. Verifique se o IP está permitido no MongoDB Atlas (Network Access)
3. Teste a conexão com: `node scripts/init-db.js`

### Erro: "Collection not found"

**Solução:**
Execute o script de inicialização:
```bash
node scripts/init-db.js
```

### Frontend não se conecta ao backend

**Solução:**
Verifique se `NEXT_PUBLIC_BASE_URL` está configurado corretamente no `.env`

## 📝 Diferenças da Versão PostgreSQL

### Mudanças Principais:

1. **IDs**: Mantidos como UUIDs (não ObjectId nativo do MongoDB)
2. **Relacionamentos**: Usando arrays de IDs para many-to-many
3. **Queries**: Substituídas por operações MongoDB (find, aggregate, etc.)
4. **Transações**: Movimentações atualizam produtos diretamente
5. **Índices**: Criados automaticamente na inicialização

### Vantagens da Versão MongoDB:

- ✅ Esquema flexível
- ✅ Melhor performance em reads
- ✅ Escalabilidade horizontal
- ✅ JSON nativo
- ✅ Aggregation pipeline poderoso
- ✅ Facilidade de deploy (MongoDB Atlas)

## 📚 Estrutura de Arquivos

```
Gerenciador-principal-main/
├── app/
│   ├── api/
│   │   └── [[...path]]/
│   │       ├── route.js              # Rotas MongoDB (novo)
│   │       └── route_postgres_backup.js  # Backup PostgreSQL
│   ├── globals.css
│   ├── layout.js
│   └── page.js
├── lib/
│   ├── db.js                         # Conexão MongoDB (modificado)
│   ├── auth.js                       # Autenticação (modificado)
│   └── utils.js
├── scripts/
│   └── init-db.js                    # Script de inicialização (novo)
├── components/
├── hooks/
├── .env                              # Configuração (modificado)
├── package.json
├── README_SISTEMA.md                 # README original
└── README_MONGODB.md                 # Este arquivo (novo)
```

## 🎯 Próximos Passos

1. Configure sua connection string do MongoDB no `.env`
2. Execute `node scripts/init-db.js` para inicializar
3. Execute `yarn dev` para rodar a aplicação
4. Acesse com: admin@estoque.com / admin123
5. Comece a usar o sistema!

## 💡 Suporte

Se tiver problemas:
1. Verifique se o MongoDB está rodando
2. Verifique as variáveis de ambiente
3. Execute o script de inicialização
4. Verifique os logs do console

## 📄 Licença

Este projeto foi desenvolvido como parte de um sistema de gerenciamento de estoque empresarial.

---

**Desenvolvido com ❤️ usando Next.js e MongoDB**
