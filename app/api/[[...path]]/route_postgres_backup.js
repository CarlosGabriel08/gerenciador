import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { hashPassword, comparePassword, generateToken, authenticateRequest, checkPermission } from '@/lib/auth';

// Helper para respostas
function jsonResponse(data, status = 200) {
  return NextResponse.json(data, { 
    status,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}

function errorResponse(message, status = 400) {
  return jsonResponse({ error: message }, status);
}

// OPTIONS para CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}

// ============= AUTH ROUTES =============

async function handleLogin(request) {
  try {
    const { email, senha } = await request.json();

    if (!email || !senha) {
      return errorResponse('Email e senha são obrigatórios');
    }

    const result = await query(
      'SELECT * FROM usuarios WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return errorResponse('Credenciais inválidas', 401);
    }

    const user = result.rows[0];
    const validPassword = await comparePassword(senha, user.senha_hash);

    if (!validPassword) {
      return errorResponse('Credenciais inválidas', 401);
    }

    const token = generateToken(user);

    return jsonResponse({
      token,
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        nivel_permissao: user.nivel_permissao,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return errorResponse('Erro ao fazer login', 500);
  }
}

async function handleRegister(request) {
  try {
    const { nome, email, senha, nivel_permissao } = await request.json();

    if (!nome || !email || !senha) {
      return errorResponse('Nome, email e senha são obrigatórios');
    }

    // Validar senha mínima
    if (senha.length < 6) {
      return errorResponse('A senha deve ter no mínimo 6 caracteres');
    }

    // Validar nível de permissão
    const niveisValidos = ['operador', 'gestor', 'administrador'];
    const nivelFinal = nivel_permissao && niveisValidos.includes(nivel_permissao) 
      ? nivel_permissao 
      : 'operador';

    // Verificar se o email já existe
    const existingUser = await query(
      'SELECT id FROM usuarios WHERE email = $1',
      [email]
    );

    if (existingUser.rows.length > 0) {
      return errorResponse('Este email já está cadastrado', 400);
    }

    // Criar hash da senha
    const senha_hash = await hashPassword(senha);

    // Criar novo usuário com nível de permissão escolhido
    const result = await query(
      `INSERT INTO usuarios (nome, email, senha_hash, nivel_permissao) 
       VALUES ($1, $2, $3, $4) RETURNING id, nome, email, nivel_permissao`,
      [nome, email, senha_hash, nivelFinal]
    );

    const newUser = result.rows[0];
    const token = generateToken(newUser);

    return jsonResponse({
      token,
      user: {
        id: newUser.id,
        nome: newUser.nome,
        email: newUser.email,
        nivel_permissao: newUser.nivel_permissao,
      },
    }, 201);
  } catch (error) {
    console.error('Register error:', error);
    if (error.code === '23505') {
      return errorResponse('Este email já está cadastrado', 400);
    }
    return errorResponse('Erro ao criar conta', 500);
  }
}

async function handleGetCurrentUser(request) {
  const user = await authenticateRequest(request);
  if (!user) {
    return errorResponse('Não autenticado', 401);
  }
  return jsonResponse({ user });
}

// ============= PRODUTOS ROUTES =============

async function handleGetProdutos(request) {
  const user = await authenticateRequest(request);
  if (!user) {
    return errorResponse('Não autenticado', 401);
  }

  try {
    const result = await query(
      'SELECT * FROM produtos ORDER BY created_at DESC'
    );
    return jsonResponse({ produtos: result.rows });
  } catch (error) {
    console.error('Get produtos error:', error);
    return errorResponse('Erro ao buscar produtos', 500);
  }
}

async function handleCreateProduto(request) {
  const user = await authenticateRequest(request);
  if (!user) {
    return errorResponse('Não autenticado', 401);
  }

  if (!checkPermission(user, 'gestor')) {
    return errorResponse('Sem permissão', 403);
  }

  try {
    const { nome, categoria, preco, quantidade, validade, valor_limite, foto_url } = await request.json();

    if (!nome || !categoria || preco === undefined || quantidade === undefined) {
      return errorResponse('Campos obrigatórios faltando');
    }

    const result = await query(
      `INSERT INTO produtos (nome, categoria, preco, quantidade, validade, valor_limite, foto_url) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [nome, categoria, preco, quantidade, validade || null, valor_limite || 10, foto_url || null]
    );

    return jsonResponse({ produto: result.rows[0] }, 201);
  } catch (error) {
    console.error('Create produto error:', error);
    return errorResponse('Erro ao criar produto', 500);
  }
}

async function handleUpdateProduto(request, id) {
  const user = await authenticateRequest(request);
  if (!user) {
    return errorResponse('Não autenticado', 401);
  }

  if (!checkPermission(user, 'gestor')) {
    return errorResponse('Sem permissão', 403);
  }

  try {
    const { nome, categoria, preco, quantidade, validade, valor_limite, foto_url } = await request.json();

    const result = await query(
      `UPDATE produtos 
       SET nome = COALESCE($1, nome),
           categoria = COALESCE($2, categoria),
           preco = COALESCE($3, preco),
           quantidade = COALESCE($4, quantidade),
           validade = COALESCE($5, validade),
           valor_limite = COALESCE($6, valor_limite),
           foto_url = COALESCE($7, foto_url)
       WHERE id = $8 RETURNING *`,
      [nome, categoria, preco, quantidade, validade, valor_limite, foto_url, id]
    );

    if (result.rows.length === 0) {
      return errorResponse('Produto não encontrado', 404);
    }

    return jsonResponse({ produto: result.rows[0] });
  } catch (error) {
    console.error('Update produto error:', error);
    return errorResponse('Erro ao atualizar produto', 500);
  }
}

async function handleDeleteProduto(request, id) {
  const user = await authenticateRequest(request);
  if (!user) {
    return errorResponse('Não autenticado', 401);
  }

  if (!checkPermission(user, 'administrador')) {
    return errorResponse('Sem permissão', 403);
  }

  try {
    const result = await query('DELETE FROM produtos WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return errorResponse('Produto não encontrado', 404);
    }

    return jsonResponse({ message: 'Produto deletado com sucesso' });
  } catch (error) {
    console.error('Delete produto error:', error);
    return errorResponse('Erro ao deletar produto', 500);
  }
}

// ============= ALERTAS ROUTE =============

async function handleGetAlertas(request) {
  const user = await authenticateRequest(request);
  if (!user) {
    return errorResponse('Não autenticado', 401);
  }

  try {
    const result = await query(
      'SELECT * FROM produtos WHERE quantidade <= valor_limite ORDER BY quantidade ASC'
    );
    return jsonResponse({ alertas: result.rows });
  } catch (error) {
    console.error('Get alertas error:', error);
    return errorResponse('Erro ao buscar alertas', 500);
  }
}

// ============= FORNECEDORES ROUTES =============

async function handleGetFornecedores(request) {
  const user = await authenticateRequest(request);
  if (!user) {
    return errorResponse('Não autenticado', 401);
  }

  try {
    const result = await query('SELECT * FROM fornecedores ORDER BY created_at DESC');
    return jsonResponse({ fornecedores: result.rows });
  } catch (error) {
    console.error('Get fornecedores error:', error);
    return errorResponse('Erro ao buscar fornecedores', 500);
  }
}

async function handleCreateFornecedor(request) {
  const user = await authenticateRequest(request);
  if (!user) {
    return errorResponse('Não autenticado', 401);
  }

  if (!checkPermission(user, 'gestor')) {
    return errorResponse('Sem permissão', 403);
  }

  try {
    const { nome, imagem, email, contato, politica_devolucao } = await request.json();

    if (!nome || !email || !contato) {
      return errorResponse('Campos obrigatórios faltando');
    }

    const result = await query(
      `INSERT INTO fornecedores (nome, imagem, email, contato, politica_devolucao) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [nome, imagem || null, email, contato, politica_devolucao || null]
    );

    return jsonResponse({ fornecedor: result.rows[0] }, 201);
  } catch (error) {
    console.error('Create fornecedor error:', error);
    return errorResponse('Erro ao criar fornecedor', 500);
  }
}

async function handleUpdateFornecedor(request, id) {
  const user = await authenticateRequest(request);
  if (!user) {
    return errorResponse('Não autenticado', 401);
  }

  if (!checkPermission(user, 'gestor')) {
    return errorResponse('Sem permissão', 403);
  }

  try {
    const { nome, imagem, email, contato, politica_devolucao } = await request.json();

    const result = await query(
      `UPDATE fornecedores 
       SET nome = COALESCE($1, nome),
           imagem = COALESCE($2, imagem),
           email = COALESCE($3, email),
           contato = COALESCE($4, contato),
           politica_devolucao = COALESCE($5, politica_devolucao)
       WHERE id = $6 RETURNING *`,
      [nome, imagem, email, contato, politica_devolucao, id]
    );

    if (result.rows.length === 0) {
      return errorResponse('Fornecedor não encontrado', 404);
    }

    return jsonResponse({ fornecedor: result.rows[0] });
  } catch (error) {
    console.error('Update fornecedor error:', error);
    return errorResponse('Erro ao atualizar fornecedor', 500);
  }
}

async function handleDeleteFornecedor(request, id) {
  const user = await authenticateRequest(request);
  if (!user) {
    return errorResponse('Não autenticado', 401);
  }

  if (!checkPermission(user, 'administrador')) {
    return errorResponse('Sem permissão', 403);
  }

  try {
    const result = await query('DELETE FROM fornecedores WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return errorResponse('Fornecedor não encontrado', 404);
    }

    return jsonResponse({ message: 'Fornecedor deletado com sucesso' });
  } catch (error) {
    console.error('Delete fornecedor error:', error);
    return errorResponse('Erro ao deletar fornecedor', 500);
  }
}

// ============= CLIENTES ROUTES =============

async function handleGetClientes(request) {
  const user = await authenticateRequest(request);
  if (!user) {
    return errorResponse('Não autenticado', 401);
  }

  try {
    const result = await query('SELECT * FROM clientes ORDER BY created_at DESC');
    return jsonResponse({ clientes: result.rows });
  } catch (error) {
    console.error('Get clientes error:', error);
    return errorResponse('Erro ao buscar clientes', 500);
  }
}

async function handleCreateCliente(request) {
  const user = await authenticateRequest(request);
  if (!user) {
    return errorResponse('Não autenticado', 401);
  }

  try {
    const { nome, email, contato, cpf, cnpj } = await request.json();

    if (!nome || !email || !contato) {
      return errorResponse('Campos obrigatórios faltando');
    }

    const result = await query(
      `INSERT INTO clientes (nome, email, contato, cpf, cnpj) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [nome, email, contato, cpf || null, cnpj || null]
    );

    return jsonResponse({ cliente: result.rows[0] }, 201);
  } catch (error) {
    console.error('Create cliente error:', error);
    return errorResponse('Erro ao criar cliente', 500);
  }
}

async function handleUpdateCliente(request, id) {
  const user = await authenticateRequest(request);
  if (!user) {
    return errorResponse('Não autenticado', 401);
  }

  try {
    const { nome, email, contato, cpf, cnpj } = await request.json();

    const result = await query(
      `UPDATE clientes 
       SET nome = COALESCE($1, nome),
           email = COALESCE($2, email),
           contato = COALESCE($3, contato),
           cpf = COALESCE($4, cpf),
           cnpj = COALESCE($5, cnpj)
       WHERE id = $6 RETURNING *`,
      [nome, email, contato, cpf, cnpj, id]
    );

    if (result.rows.length === 0) {
      return errorResponse('Cliente não encontrado', 404);
    }

    return jsonResponse({ cliente: result.rows[0] });
  } catch (error) {
    console.error('Update cliente error:', error);
    return errorResponse('Erro ao atualizar cliente', 500);
  }
}

async function handleDeleteCliente(request, id) {
  const user = await authenticateRequest(request);
  if (!user) {
    return errorResponse('Não autenticado', 401);
  }

  if (!checkPermission(user, 'gestor')) {
    return errorResponse('Sem permissão', 403);
  }

  try {
    const result = await query('DELETE FROM clientes WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return errorResponse('Cliente não encontrado', 404);
    }

    return jsonResponse({ message: 'Cliente deletado com sucesso' });
  } catch (error) {
    console.error('Delete cliente error:', error);
    return errorResponse('Erro ao deletar cliente', 500);
  }
}

// ============= MOVIMENTAÇÕES ROUTES =============

async function handleGetMovimentacoes(request) {
  const user = await authenticateRequest(request);
  if (!user) {
    return errorResponse('Não autenticado', 401);
  }

  try {
    const result = await query(
      `SELECT m.*, p.nome as produto_nome, u.nome as usuario_nome, c.nome as cliente_nome
       FROM movimentacoes m
       JOIN produtos p ON m.produto_id = p.id
       JOIN usuarios u ON m.usuario_id = u.id
       LEFT JOIN clientes c ON m.cliente_id = c.id
       ORDER BY m.data DESC`
    );
    return jsonResponse({ movimentacoes: result.rows });
  } catch (error) {
    console.error('Get movimentacoes error:', error);
    return errorResponse('Erro ao buscar movimentações', 500);
  }
}

async function handleCreateMovimentacao(request) {
  const user = await authenticateRequest(request);
  if (!user) {
    return errorResponse('Não autenticado', 401);
  }

  try {
    const { produto_id, quantidade, tipo, cliente_id, observacao } = await request.json();

    if (!produto_id || !quantidade || !tipo) {
      return errorResponse('Campos obrigatórios faltando');
    }

    // Iniciar transação
    await query('BEGIN');

    try {
      // Buscar produto atual
      const produtoResult = await query(
        'SELECT * FROM produtos WHERE id = $1 FOR UPDATE',
        [produto_id]
      );

      if (produtoResult.rows.length === 0) {
        throw new Error('Produto não encontrado');
      }

      const produto = produtoResult.rows[0];
      let novaQuantidade = produto.quantidade;

      // Ajustar quantidade baseado no tipo de movimentação
      if (tipo === 'compra' || tipo === 'ajuste' || tipo === 'devolucao') {
        novaQuantidade += parseInt(quantidade);
      } else if (tipo === 'venda' || tipo === 'perda') {
        novaQuantidade -= parseInt(quantidade);
        if (novaQuantidade < 0) {
          throw new Error('Quantidade insuficiente em estoque');
        }
      }

      // Atualizar quantidade do produto
      await query(
        'UPDATE produtos SET quantidade = $1 WHERE id = $2',
        [novaQuantidade, produto_id]
      );

      // Criar movimentação
      const movResult = await query(
        `INSERT INTO movimentacoes (produto_id, usuario_id, cliente_id, quantidade, tipo, observacao) 
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [produto_id, user.id, cliente_id || null, quantidade, tipo, observacao || null]
      );

      await query('COMMIT');

      return jsonResponse({ movimentacao: movResult.rows[0] }, 201);
    } catch (error) {
      await query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    console.error('Create movimentacao error:', error);
    return errorResponse(error.message || 'Erro ao criar movimentação', 500);
  }
}

// ============= USUÁRIOS ROUTES =============

async function handleGetUsuarios(request) {
  const user = await authenticateRequest(request);
  if (!user) {
    return errorResponse('Não autenticado', 401);
  }

  if (!checkPermission(user, 'administrador')) {
    return errorResponse('Sem permissão', 403);
  }

  try {
    const result = await query(
      'SELECT id, nome, email, nivel_permissao, created_at FROM usuarios ORDER BY created_at DESC'
    );
    return jsonResponse({ usuarios: result.rows });
  } catch (error) {
    console.error('Get usuarios error:', error);
    return errorResponse('Erro ao buscar usuários', 500);
  }
}

async function handleCreateUsuario(request) {
  const user = await authenticateRequest(request);
  if (!user) {
    return errorResponse('Não autenticado', 401);
  }

  if (!checkPermission(user, 'administrador')) {
    return errorResponse('Sem permissão', 403);
  }

  try {
    const { nome, email, senha, nivel_permissao } = await request.json();

    if (!nome || !email || !senha || !nivel_permissao) {
      return errorResponse('Campos obrigatórios faltando');
    }

    const senha_hash = await hashPassword(senha);

    const result = await query(
      `INSERT INTO usuarios (nome, email, senha_hash, nivel_permissao) 
       VALUES ($1, $2, $3, $4) RETURNING id, nome, email, nivel_permissao`,
      [nome, email, senha_hash, nivel_permissao]
    );

    return jsonResponse({ usuario: result.rows[0] }, 201);
  } catch (error) {
    console.error('Create usuario error:', error);
    if (error.code === '23505') {
      return errorResponse('Email já cadastrado', 400);
    }
    return errorResponse('Erro ao criar usuário', 500);
  }
}

async function handleUpdateUsuario(request, id) {
  const user = await authenticateRequest(request);
  if (!user) {
    return errorResponse('Não autenticado', 401);
  }

  if (!checkPermission(user, 'administrador')) {
    return errorResponse('Sem permissão', 403);
  }

  try {
    const { nome, email, senha, nivel_permissao } = await request.json();

    let senha_hash;
    if (senha) {
      senha_hash = await hashPassword(senha);
    }

    const result = await query(
      `UPDATE usuarios 
       SET nome = COALESCE($1, nome),
           email = COALESCE($2, email),
           senha_hash = COALESCE($3, senha_hash),
           nivel_permissao = COALESCE($4, nivel_permissao)
       WHERE id = $5 RETURNING id, nome, email, nivel_permissao`,
      [nome, email, senha_hash, nivel_permissao, id]
    );

    if (result.rows.length === 0) {
      return errorResponse('Usuário não encontrado', 404);
    }

    return jsonResponse({ usuario: result.rows[0] });
  } catch (error) {
    console.error('Update usuario error:', error);
    return errorResponse('Erro ao atualizar usuário', 500);
  }
}

async function handleDeleteUsuario(request, id) {
  const user = await authenticateRequest(request);
  if (!user) {
    return errorResponse('Não autenticado', 401);
  }

  if (!checkPermission(user, 'administrador')) {
    return errorResponse('Sem permissão', 403);
  }

  if (user.id === id) {
    return errorResponse('Não é possível deletar seu próprio usuário', 400);
  }

  try {
    const result = await query(
      'DELETE FROM usuarios WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return errorResponse('Usuário não encontrado', 404);
    }

    return jsonResponse({ message: 'Usuário deletado com sucesso' });
  } catch (error) {
    console.error('Delete usuario error:', error);
    return errorResponse('Erro ao deletar usuário', 500);
  }
}

// ============= RELATÓRIOS ROUTES =============

async function handleGetRelatorios(request) {
  const user = await authenticateRequest(request);
  if (!user) {
    return errorResponse('Não autenticado', 401);
  }

  try {
    const url = new URL(request.url);
    const tipo = url.searchParams.get('tipo') || 'movimentacoes';
    const formato = url.searchParams.get('formato') || 'json';

    let data = [];
    let headers = [];

    if (tipo === 'movimentacoes') {
      const result = await query(
        `SELECT m.*, p.nome as produto_nome, u.nome as usuario_nome, c.nome as cliente_nome
         FROM movimentacoes m
         JOIN produtos p ON m.produto_id = p.id
         JOIN usuarios u ON m.usuario_id = u.id
         LEFT JOIN clientes c ON m.cliente_id = c.id
         ORDER BY m.data DESC`
      );
      data = result.rows;
      headers = ['ID', 'Produto', 'Tipo', 'Quantidade', 'Usuário', 'Cliente', 'Data', 'Observação'];
    } else if (tipo === 'produtos') {
      const result = await query('SELECT * FROM produtos ORDER BY nome');
      data = result.rows;
      headers = ['ID', 'Nome', 'Categoria', 'Preço', 'Quantidade', 'Valor Limite', 'Validade'];
    } else if (tipo === 'alertas') {
      const result = await query(
        'SELECT * FROM produtos WHERE quantidade <= valor_limite ORDER BY quantidade ASC'
      );
      data = result.rows;
      headers = ['ID', 'Nome', 'Categoria', 'Quantidade', 'Valor Limite'];
    }

    if (formato === 'csv') {
      let csv = headers.join(',') + '\n';
      
      data.forEach(row => {
        if (tipo === 'movimentacoes') {
          csv += `${row.id},"${row.produto_nome}",${row.tipo},${row.quantidade},"${row.usuario_nome}","${row.cliente_nome || ''}",${row.data},"${row.observacao || ''}"\n`;
        } else if (tipo === 'produtos') {
          csv += `${row.id},"${row.nome}","${row.categoria}",${row.preco},${row.quantidade},${row.valor_limite},${row.validade || ''}\n`;
        } else if (tipo === 'alertas') {
          csv += `${row.id},"${row.nome}","${row.categoria}",${row.quantidade},${row.valor_limite}\n`;
        }
      });

      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="relatorio_${tipo}_${new Date().toISOString().split('T')[0]}.csv"`,
        },
      });
    }

    return jsonResponse({ data, tipo });
  } catch (error) {
    console.error('Get relatorios error:', error);
    return errorResponse('Erro ao gerar relatório', 500);
  }
}

// ============= DASHBOARD STATS ROUTE =============

async function handleGetStats(request) {
  const user = await authenticateRequest(request);
  if (!user) {
    return errorResponse('Não autenticado', 401);
  }

  try {
    const produtosCount = await query('SELECT COUNT(*) FROM produtos');
    const fornecedoresCount = await query('SELECT COUNT(*) FROM fornecedores');
    const clientesCount = await query('SELECT COUNT(*) FROM clientes');
    const alertasCount = await query('SELECT COUNT(*) FROM produtos WHERE quantidade <= valor_limite');
    const movimentacoesCount = await query('SELECT COUNT(*) FROM movimentacoes WHERE data >= NOW() - INTERVAL \'30 days\'');
    
    const valorEstoque = await query('SELECT SUM(preco * quantidade) as total FROM produtos');

    return jsonResponse({
      stats: {
        produtos: parseInt(produtosCount.rows[0].count),
        fornecedores: parseInt(fornecedoresCount.rows[0].count),
        clientes: parseInt(clientesCount.rows[0].count),
        alertas: parseInt(alertasCount.rows[0].count),
        movimentacoes_mes: parseInt(movimentacoesCount.rows[0].count),
        valor_estoque: parseFloat(valorEstoque.rows[0].total || 0),
      },
    });
  } catch (error) {
    console.error('Get stats error:', error);
    return errorResponse('Erro ao buscar estatísticas', 500);
  }
}

// ============= MAIN HANDLER =============

export async function GET(request, { params }) {
  const path = params?.path || [];
  const route = '/' + path.join('/');

  try {
    if (route === '/auth/me') return handleGetCurrentUser(request);
    if (route === '/produtos') return handleGetProdutos(request);
    if (route === '/alertas') return handleGetAlertas(request);
    if (route === '/fornecedores') return handleGetFornecedores(request);
    if (route === '/clientes') return handleGetClientes(request);
    if (route === '/movimentacoes') return handleGetMovimentacoes(request);
    if (route === '/usuarios') return handleGetUsuarios(request);
    if (route === '/relatorios') return handleGetRelatorios(request);
    if (route === '/stats') return handleGetStats(request);

    return errorResponse('Rota não encontrada', 404);
  } catch (error) {
    console.error('GET error:', error);
    return errorResponse('Erro interno do servidor', 500);
  }
}

export async function POST(request, { params }) {
  const path = params?.path || [];
  const route = '/' + path.join('/');

  try {
    if (route === '/auth/login') return handleLogin(request);
    if (route === '/auth/register') return handleRegister(request);
    if (route === '/produtos') return handleCreateProduto(request);
    if (route === '/fornecedores') return handleCreateFornecedor(request);
    if (route === '/clientes') return handleCreateCliente(request);
    if (route === '/movimentacoes') return handleCreateMovimentacao(request);
    if (route === '/usuarios') return handleCreateUsuario(request);

    return errorResponse('Rota não encontrada', 404);
  } catch (error) {
    console.error('POST error:', error);
    return errorResponse('Erro interno do servidor', 500);
  }
}

export async function PUT(request, { params }) {
  const path = params?.path || [];
  const route = '/' + path.join('/');

  try {
    if (route.startsWith('/produtos/')) {
      const id = path[1];
      return handleUpdateProduto(request, id);
    }
    if (route.startsWith('/fornecedores/')) {
      const id = path[1];
      return handleUpdateFornecedor(request, id);
    }
    if (route.startsWith('/clientes/')) {
      const id = path[1];
      return handleUpdateCliente(request, id);
    }
    if (route.startsWith('/usuarios/')) {
      const id = path[1];
      return handleUpdateUsuario(request, id);
    }

    return errorResponse('Rota não encontrada', 404);
  } catch (error) {
    console.error('PUT error:', error);
    return errorResponse('Erro interno do servidor', 500);
  }
}

export async function DELETE(request, { params }) {
  const path = params?.path || [];
  const route = '/' + path.join('/');

  try {
    if (route.startsWith('/produtos/')) {
      const id = path[1];
      return handleDeleteProduto(request, id);
    }
    if (route.startsWith('/fornecedores/')) {
      const id = path[1];
      return handleDeleteFornecedor(request, id);
    }
    if (route.startsWith('/clientes/')) {
      const id = path[1];
      return handleDeleteCliente(request, id);
    }
    if (route.startsWith('/usuarios/')) {
      const id = path[1];
      return handleDeleteUsuario(request, id);
    }

    return errorResponse('Rota não encontrada', 404);
  } catch (error) {
    console.error('DELETE error:', error);
    return errorResponse('Erro interno do servidor', 500);
  }
}
