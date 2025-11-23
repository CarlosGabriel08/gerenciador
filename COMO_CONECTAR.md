# 🚀 Como Conectar ao MongoDB

## Guia Rápido em 3 Passos

### 1️⃣ Configure a String de Conexão

Abra o arquivo `.env` e atualize a variável `MONGO_URL`:

```env
# MongoDB Local
MONGO_URL=mongodb://localhost:27017

# OU MongoDB Atlas (Cloud)
MONGO_URL=mongodb+srv://seu-usuario:sua-senha@seu-cluster.mongodb.net/?retryWrites=true&w=majority

# OU MongoDB com Autenticação
MONGO_URL=mongodb://usuario:senha@host:porta/database?authSource=admin
```

### 2️⃣ Inicialize o Banco de Dados

Execute o comando para criar as collections e o usuário admin:

```bash
yarn init-db
```

ou

```bash
node scripts/init-db.js
```

Você verá uma saída como:

```
🔄 Conectando ao MongoDB...
✅ Conectado ao MongoDB!

📦 Criando collections...
  ✅ Collection 'usuarios' criada
  ✅ Collection 'produtos' criada
  ✅ Collection 'fornecedores' criada
  ✅ Collection 'clientes' criada
  ✅ Collection 'movimentacoes' criada

🔍 Criando índices...
  ✅ Índice único em usuarios.email criado
  ✅ Índices em produtos criados
  ✅ Índices em movimentacoes criados
  ✅ Índices em fornecedores criados
  ✅ Índices em clientes criados

👤 Criando usuário administrador...
  ✅ Usuário administrador criado com sucesso!
  📧 Email: admin@estoque.com
  🔑 Senha: admin123

✅ Banco de dados inicializado com sucesso!
```

### 3️⃣ Inicie a Aplicação

```bash
yarn dev
```

Acesse: `http://localhost:3000`

Login:
- **Email**: admin@estoque.com
- **Senha**: admin123

---

## 📚 Opções de Conexão

### Opção A: MongoDB Local

Se você tem MongoDB instalado localmente:

```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=estoque_db
```

### Opção B: MongoDB Atlas (Recomendado)

1. Crie uma conta em [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Crie um cluster gratuito (M0)
3. Vá em "Database Access" e crie um usuário
4. Vá em "Network Access" e adicione seu IP (ou 0.0.0.0/0 para qualquer IP)
5. Clique em "Connect" → "Connect your application"
6. Copie a connection string
7. Cole no `.env`:

```env
MONGO_URL=mongodb+srv://usuario:senha@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
DB_NAME=estoque_db
```

**Importante**: Substitua `<password>` pela senha real do usuário!

### Opção C: MongoDB Docker

Se você usa Docker:

```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

Depois use:
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=estoque_db
```

---

## ❓ Problemas Comuns

### Erro: "MongoServerSelectionError: connect ECONNREFUSED"

**Causa**: MongoDB não está rodando ou URL está incorreta

**Solução**:
- Verifique se o MongoDB está rodando localmente
- Ou use MongoDB Atlas se não quiser instalar localmente
- Verifique se a porta 27017 não está bloqueada

### Erro: "MongoServerError: bad auth: Authentication failed"

**Causa**: Usuário ou senha incorretos

**Solução**:
- Verifique o usuário e senha na MONGO_URL
- No Atlas, verifique se o usuário tem permissões de leitura/escrita

### Erro: "Cannot find module"

**Causa**: Dependências não instaladas

**Solução**:
```bash
yarn install
```

---

## 🔍 Testar Conexão

Para testar se a conexão está funcionando:

```bash
yarn init-db
```

Se aparecer "✅ Conectado ao MongoDB!", está tudo certo!

---

## 📞 Suporte

Se precisar de ajuda:
1. Verifique o arquivo `README_MONGODB.md` para documentação completa
2. Verifique se o `.env` está configurado corretamente
3. Execute `yarn init-db` para verificar a conexão
4. Veja os logs do terminal para erros específicos

---

**Pronto! Seu sistema de estoque está configurado e pronto para uso! 🎉**
