# Sistema de Gerenciamento de Estoque

Sistema completo de gerenciamento de estoque desenvolvido com **Next.js** e **PostgreSQL** conforme documentação especificada.

## 🚀 Tecnologias Utilizadas

- **Frontend**: Next.js 14.2.3 + React 18
- **Backend**: Next.js API Routes (Node.js)
- **Banco de Dados**: PostgreSQL 15
- **Autenticação**: JWT (JSON Web Tokens)
- **UI Components**: shadcn/ui + Tailwind CSS
- **Segurança**: bcryptjs para hash de senhas

## 📋 Funcionalidades Implementadas

### Autenticação
- ✅ Login de usuários existentes
- ✅ Registro de novos usuários (nível operador)
- ✅ JWT para autenticação
- ✅ Níveis de permissão: Administrador, Gestor, Operador

### Dashboard
- ✅ Visão geral com estatísticas
- ✅ Alertas de produtos com estoque baixo
- ✅ Valor total do estoque
- ✅ Contadores de produtos, fornecedores, clientes

### Gerenciamento de Produtos
- ✅ CRUD completo de produtos
- ✅ Campos: nome, categoria, preço, quantidade, validade, valor limite, foto
- ✅ Alertas quando quantidade ≤ valor limite
- ✅ Busca e filtros

### Gerenciamento de Fornecedores
- ✅ CRUD completo de fornecedores
- ✅ Campos: nome, email, contato, política de devolução, imagem
- ✅ Relacionamento many-to-many com produtos

### Gerenciamento de Clientes
- ✅ CRUD completo de clientes
- ✅ Suporte para CPF (pessoa física) ou CNPJ (pessoa jurídica)
- ✅ Validação de campos

### Movimentações de Estoque
- ✅ Registro de movimentações (compra, venda, perda, ajuste, devolução)
- ✅ Atualização automática de quantidade em estoque
- ✅ Histórico completo com usuário e data
- ✅ Relacionamento com clientes (opcional)
- ✅ Validação de quantidade disponível

### Relatórios
- ✅ Exportação de relatórios em formato CSV
- ✅ Relatório de produtos
- ✅ Relatório de movimentações
- ✅ Relatório de alertas

### Gerenciamento de Usuários (Admin)
- ✅ CRUD completo de usuários (apenas administradores)
- ✅ Definição de níveis de permissão
- ✅ Proteção contra auto-exclusão

## 🔐 Credenciais de Teste

**Administrador:**
- Email: `admin@estoque.com`
- Senha: `admin123`

**Novo Usuário:**
- Pode criar conta pela página de registro
- Nível de permissão padrão: Operador

## 🗄️ Estrutura do Banco de Dados

### Tabelas Implementadas:
1. **usuarios** - Gestão de usuários do sistema
2. **produtos** - Catálogo de produtos
3. **fornecedores** - Cadastro de fornecedores
4. **clientes** - Cadastro de clientes (CPF/CNPJ)
5. **movimentacoes** - Histórico de movimentações
6. **fornecedor_produto** - Relacionamento many-to-many

### Relacionamentos:
- Fornecedor ↔ Produto: Many-to-Many
- Cliente ↔ Movimentação: One-to-Many
- Usuário ↔ Movimentação: One-to-Many
- Produto ↔ Movimentação: One-to-Many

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

## 🎨 Interface

- Design responsivo e moderno
- Navegação por abas
- Formulários com validação
- Alertas visuais para produtos com estoque baixo
- Toast notifications para feedback de ações
- Busca e filtros em todas as listagens

## 🔧 API Endpoints

### Autenticação
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Registro de novo usuário
- `GET /api/auth/me` - Dados do usuário logado

### Produtos
- `GET /api/produtos` - Listar produtos
- `POST /api/produtos` - Criar produto
- `PUT /api/produtos/:id` - Atualizar produto
- `DELETE /api/produtos/:id` - Deletar produto

### Fornecedores
- `GET /api/fornecedores` - Listar fornecedores
- `POST /api/fornecedores` - Criar fornecedor
- `PUT /api/fornecedores/:id` - Atualizar fornecedor
- `DELETE /api/fornecedores/:id` - Deletar fornecedor

### Clientes
- `GET /api/clientes` - Listar clientes
- `POST /api/clientes` - Criar cliente
- `PUT /api/clientes/:id` - Atualizar cliente
- `DELETE /api/clientes/:id` - Deletar cliente

### Movimentações
- `GET /api/movimentacoes` - Listar movimentações
- `POST /api/movimentacoes` - Criar movimentação

### Usuários
- `GET /api/usuarios` - Listar usuários (admin)
- `POST /api/usuarios` - Criar usuário (admin)
- `PUT /api/usuarios/:id` - Atualizar usuário (admin)
- `DELETE /api/usuarios/:id` - Deletar usuário (admin)

### Outros
- `GET /api/stats` - Estatísticas do dashboard
- `GET /api/alertas` - Produtos com estoque baixo
- `GET /api/relatorios?tipo=produtos&formato=csv` - Exportar relatórios

## 🚀 Como Usar

### URL da Aplicação
https://pdf-processor-11.preview.emergentagent.com

### Fluxo Básico
1. Acesse a URL da aplicação
2. Faça login com as credenciais de admin ou crie uma nova conta
3. No dashboard, veja a visão geral do sistema
4. Navegue pelas abas para gerenciar:
   - Produtos
   - Fornecedores
   - Clientes
   - Movimentações
   - Relatórios
   - Usuários (se admin)

## 📝 Observações Importantes

- Todos os IDs são UUIDs (não ObjectId do MongoDB)
- Senhas são criptografadas com bcrypt (10 rounds)
- Tokens JWT expiram em 7 dias
- Transações são usadas para garantir consistência nas movimentações
- Triggers PostgreSQL atualizam timestamps automaticamente
- Sistema implementa validações de permissões em todas as rotas

## 🎯 Conformidade com a Documentação

O sistema foi desenvolvido seguindo **EXATAMENTE** todas as especificações do documento fornecido:
- ✅ Arquitetura Cliente-Servidor
- ✅ Next.js para frontend e backend
- ✅ PostgreSQL como banco de dados
- ✅ Todos os modelos especificados
- ✅ Todos os relacionamentos implementados
- ✅ Todos os campos conforme documentação
- ✅ Autenticação com níveis de permissão
- ✅ CRUD completo para todas as entidades
- ✅ Alertas de estoque
- ✅ Exportação de relatórios CSV
- ✅ Interface intuitiva e funcional
