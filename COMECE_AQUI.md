# 🎯 COMECE AQUI

## Sistema de Gerenciamento de Estoque - MongoDB

### ⚡ Início Rápido (3 comandos)

```bash
# 1. Configure o MongoDB no .env
nano .env  # ou use seu editor favorito

# 2. Inicialize o banco de dados
yarn init-db

# 3. Inicie a aplicação
yarn dev
```

**Pronto! Acesse:** `http://localhost:3000`

**Login:**
- 📧 Email: `admin@estoque.com`
- 🔑 Senha: `admin123`

---

## 📋 Passo a Passo Detalhado

### 1️⃣ Configure a Conexão MongoDB

Edite o arquivo `.env` e configure sua connection string:

**Opção A: MongoDB Local**
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=estoque_db
```

**Opção B: MongoDB Atlas (Cloud - Gratuito)**
```env
MONGO_URL=mongodb+srv://usuario:senha@cluster.mongodb.net/
DB_NAME=estoque_db
```

### 2️⃣ Teste a Conexão

```bash
yarn test-connection
```

Você verá:
```
✅ Conectado com sucesso!
📦 Collections encontradas:
  ⚠️  Nenhuma collection encontrada
  💡 Execute: yarn init-db
```

### 3️⃣ Inicialize o Banco

```bash
yarn init-db
```

Isso vai:
- ✅ Criar collections (usuarios, produtos, fornecedores, clientes, movimentacoes)
- ✅ Criar índices para melhor performance
- ✅ Criar usuário administrador padrão

### 4️⃣ Rode a Aplicação

```bash
yarn dev
```

Acesse: `http://localhost:3000`

---

## 🗂️ Estrutura de Arquivos

```
Gerenciador-principal-main/
├── 📄 COMECE_AQUI.md          ← Você está aqui!
├── 📄 COMO_CONECTAR.md         ← Guia de conexão
├── 📄 README_MONGODB.md        ← Documentação completa
├── 📄 RESUMO_MIGRACAO.md       ← Detalhes técnicos da migração
│
├── 📁 app/
│   └── api/[[...path]]/
│       └── route.js            ← API MongoDB (novo)
│
├── 📁 lib/
│   ├── db.js                   ← Conexão MongoDB (modificado)
│   └── auth.js                 ← Autenticação (modificado)
│
├── 📁 scripts/
│   ├── init-db.js              ← Inicializar banco
│   └── test-connection.js      ← Testar conexão
│
└── .env                        ← Configuração (IMPORTANTE!)
```

---

## 🎨 O que você pode fazer

### Dashboard
- 📊 Ver estatísticas gerais
- ⚠️ Alertas de estoque baixo
- 💰 Valor total do estoque

### Produtos
- ➕ Adicionar produtos
- ✏️ Editar informações
- 🗑️ Deletar produtos
- 📸 Adicionar fotos
- 📅 Definir validade
- 🔔 Alertas automáticos

### Fornecedores
- ➕ Cadastrar fornecedores
- 🔗 Vincular produtos
- 📋 Política de devolução

### Clientes
- ➕ Cadastrar clientes
- 👤 Pessoa Física (CPF)
- 🏢 Pessoa Jurídica (CNPJ)

### Movimentações
- 📦 Compras
- 💰 Vendas
- ❌ Perdas
- 🔧 Ajustes
- ↩️ Devoluções
- 📝 Histórico completo

### Relatórios
- 📥 Exportar CSV
- 📊 Relatório de produtos
- 📈 Relatório de movimentações
- ⚠️ Relatório de alertas

### Usuários (Admin)
- 👥 Gerenciar usuários
- 🔐 Definir permissões
- 🛡️ 3 níveis: Operador, Gestor, Administrador

---

## 🔧 Comandos Úteis

```bash
# Testar conexão MongoDB
yarn test-connection

# Inicializar/Resetar banco de dados
yarn init-db

# Rodar em desenvolvimento
yarn dev

# Build para produção
yarn build

# Rodar em produção
yarn start
```

---

## 🆘 Problemas Comuns

### ❌ "Cannot connect to MongoDB"

**Solução:**
1. Verifique se MongoDB está rodando (local)
2. Ou use MongoDB Atlas (cloud)
3. Execute: `yarn test-connection`

### ❌ "Authentication failed"

**Solução:**
1. Verifique usuário e senha na MONGO_URL
2. No Atlas, verifique permissões do usuário

### ❌ "Collection not found"

**Solução:**
```bash
yarn init-db
```

### ❌ "Cannot find module"

**Solução:**
```bash
yarn install
```

---

## 📚 Documentação

- **🚀 Início Rápido**: Este arquivo (COMECE_AQUI.md)
- **🔌 Conexão**: COMO_CONECTAR.md
- **📖 Completa**: README_MONGODB.md
- **🔧 Técnica**: RESUMO_MIGRACAO.md

---

## 🎯 Níveis de Permissão

### Operador 👤
- Visualizar dados
- Criar/editar clientes
- Registrar movimentações

### Gestor 👔
- Tudo do Operador +
- Criar/editar produtos
- Criar/editar fornecedores
- Deletar clientes

### Administrador 👑
- Tudo do Gestor +
- Deletar produtos
- Deletar fornecedores
- Gerenciar usuários

---

## 🌐 Opções de Deploy

### MongoDB Atlas (Recomendado)
1. Crie conta em [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Crie cluster gratuito (M0)
3. Configure Network Access
4. Copie connection string
5. Atualize .env

### Vercel + MongoDB Atlas
1. Deploy no Vercel: `vercel`
2. Configure env vars no dashboard
3. Conecte ao MongoDB Atlas

### Docker
```bash
# MongoDB
docker run -d -p 27017:27017 mongo

# App
docker build -t estoque-app .
docker run -p 3000:3000 estoque-app
```

---

## ✨ Recursos Principais

- ⚡ **Rápido**: Next.js com React 18
- 🎨 **Moderno**: Tailwind CSS + shadcn/ui
- 🔐 **Seguro**: JWT + bcrypt
- 📱 **Responsivo**: Mobile-friendly
- 🗄️ **Escalável**: MongoDB
- 📊 **Completo**: Gestão total de estoque

---

## 🎉 Você está pronto!

Agora você pode:
1. ✅ Configurar seu MongoDB
2. ✅ Inicializar o banco
3. ✅ Começar a usar o sistema

**Divirta-se gerenciando seu estoque! 🚀**

---

## 📞 Ajuda

- 📖 Leia: `README_MONGODB.md`
- 🔌 Conexão: `COMO_CONECTAR.md`
- 🐛 Problemas: Verifique os logs do terminal
- 🧪 Teste: `yarn test-connection`

---

**Sistema pronto para uso! 💚**

*Última atualização: 18/11/2024*
