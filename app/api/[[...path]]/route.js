import { NextResponse } from 'next/server';
import { 
  findOne, 
  findMany, 
  insertOne, 
  updateOne, 
  deleteOne, 
  countDocuments,
  aggregate,
  getCollection
} from '@/lib/db';
import { hashPassword, comparePassword, generateToken, authenticateRequest, checkPermission } from '@/lib/auth';

// Helper para transformar _id em id recursivamente
function transformId(doc) {
  if (!doc || typeof doc !== 'object') return doc;
  
  if (Array.isArray(doc)) {
    return doc.map(item => transformId(item));
  }
  
  // Se for Date ou outros objetos especiais, retornar como está
  if (doc instanceof Date || doc.constructor !== Object) {
    return doc;
  }
  
  const transformed = {};
  for (const [key, value] of Object.entries(doc)) {
    if (key === '_id') {
      transformed.id = value;
    } else if (Array.isArray(value)) {
      transformed[key] = value.map(item => transformId(item));
    } else if (value && typeof value === 'object' && !(value instanceof Date)) {
      transformed[key] = transformId(value);
    } else {
      transformed[key] = value;
    }
  }
  
  return transformed;
}

// Helper para respostas
function jsonResponse(data, status = 200) {
  // Transformar _id para id recursivamente
  const transformedData = transformId(data);
  
  return NextResponse.json(transformedData, { 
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

    const user = await findOne('usuarios', { email });

    if (!user) {
      return errorResponse('Credenciais inválidas', 401);
    }

    const validPassword = await comparePassword(senha, user.senha_hash);

    if (!validPassword) {
      return errorResponse('Credenciais inválidas', 401);
    }

    const token = generateToken(user);

    return jsonResponse({
      token,
      user: {
        id: user._id,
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
    const existingUser = await findOne('usuarios', { email });

    if (existingUser) {
      return errorResponse('Este email já está cadastrado', 400);
    }

    // Criar hash da senha
    const senha_hash = await hashPassword(senha);

    // Criar novo usuário
    const newUser = await insertOne('usuarios', {
      nome,
      email,
      senha_hash,
      nivel_permissao: nivelFinal
    });

    const token = generateToken(newUser);

    return jsonResponse({
      token,
      user: {
        id: newUser._id,
        nome: newUser.nome,
        email: newUser.email,
        nivel_permissao: newUser.nivel_permissao,
      },
    }, 201);
  } catch (error) {
    console.error('Register error:', error);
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
    const produtos = await findMany('produtos', {}, { sort: { created_at: -1 } });
    return jsonResponse({ produtos });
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

    const produto = await insertOne('produtos', {
      nome,
      categoria,
      preco: parseFloat(preco),
      quantidade: parseInt(quantidade),
      validade: validade ? new Date(validade) : null,
      valor_limite: parseInt(valor_limite) || 10,
      foto_url: foto_url || null,
      fornecedor_ids: []
    });

    return jsonResponse({ produto }, 201);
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
    const data = await request.json();
    const updateData = {};

    if (data.nome) updateData.nome = data.nome;
    if (data.categoria) updateData.categoria = data.categoria;
    if (data.preco !== undefined) updateData.preco = parseFloat(data.preco);
    if (data.quantidade !== undefined) updateData.quantidade = parseInt(data.quantidade);
    if (data.validade !== undefined) updateData.validade = data.validade ? new Date(data.validade) : null;
    if (data.valor_limite !== undefined) updateData.valor_limite = parseInt(data.valor_limite);
    if (data.foto_url !== undefined) updateData.foto_url = data.foto_url;

    const produto = await updateOne('produtos', { _id: id }, updateData);

    if (!produto) {
      return errorResponse('Produto não encontrado', 404);
    }

    return jsonResponse({ produto });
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
    const produto = await deleteOne('produtos', { _id: id });

    if (!produto) {
      return errorResponse('Produto não encontrado', 404);
    }

    // Deletar movimentações relacionadas
    const collection = await getCollection('movimentacoes');
    await collection.deleteMany({ produto_id: id });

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
    const collection = await getCollection('produtos');
    const alertas = await collection.find({
      $expr: { $lte: ['$quantidade', '$valor_limite'] }
    }).sort({ quantidade: 1 }).toArray();

    return jsonResponse({ alertas });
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
    const fornecedores = await findMany('fornecedores', {}, { sort: { created_at: -1 } });
    return jsonResponse({ fornecedores });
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

    const fornecedor = await insertOne('fornecedores', {
      nome,
      imagem: imagem || null,
      email,
      contato,
      politica_devolucao: politica_devolucao || null,
      produto_ids: []
    });

    return jsonResponse({ fornecedor }, 201);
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
    const data = await request.json();
    const updateData = {};

    if (data.nome) updateData.nome = data.nome;
    if (data.imagem !== undefined) updateData.imagem = data.imagem;
    if (data.email) updateData.email = data.email;
    if (data.contato) updateData.contato = data.contato;
    if (data.politica_devolucao !== undefined) updateData.politica_devolucao = data.politica_devolucao;

    const fornecedor = await updateOne('fornecedores', { _id: id }, updateData);

    if (!fornecedor) {
      return errorResponse('Fornecedor não encontrado', 404);
    }

    return jsonResponse({ fornecedor });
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
    const fornecedor = await deleteOne('fornecedores', { _id: id });

    if (!fornecedor) {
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
    const clientes = await findMany('clientes', {}, { sort: { created_at: -1 } });
    return jsonResponse({ clientes });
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

    const cliente = await insertOne('clientes', {
      nome,
      email,
      contato,
      cpf: cpf || null,
      cnpj: cnpj || null
    });

    return jsonResponse({ cliente }, 201);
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
    const data = await request.json();
    const updateData = {};

    if (data.nome) updateData.nome = data.nome;
    if (data.email) updateData.email = data.email;
    if (data.contato) updateData.contato = data.contato;
    if (data.cpf !== undefined) updateData.cpf = data.cpf;
    if (data.cnpj !== undefined) updateData.cnpj = data.cnpj;

    const cliente = await updateOne('clientes', { _id: id }, updateData);

    if (!cliente) {
      return errorResponse('Cliente não encontrado', 404);
    }

    return jsonResponse({ cliente });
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
    const cliente = await deleteOne('clientes', { _id: id });

    if (!cliente) {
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
    const movimentacoes = await aggregate('movimentacoes', [
      {
        $lookup: {
          from: 'produtos',
          localField: 'produto_id',
          foreignField: '_id',
          as: 'produto'
        }
      },
      {
        $lookup: {
          from: 'usuarios',
          localField: 'usuario_id',
          foreignField: '_id',
          as: 'usuario'
        }
      },
      {
        $lookup: {
          from: 'clientes',
          localField: 'cliente_id',
          foreignField: '_id',
          as: 'cliente'
        }
      },
      {
        $addFields: {
          produto_nome: { $arrayElemAt: ['$produto.nome', 0] },
          usuario_nome: { $arrayElemAt: ['$usuario.nome', 0] },
          cliente_nome: { $arrayElemAt: ['$cliente.nome', 0] }
        }
      },
      {
        $project: {
          produto: 0,
          usuario: 0,
          cliente: 0
        }
      },
      {
        $sort: { data: -1 }
      }
    ]);

    return jsonResponse({ movimentacoes });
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

    // Validar tipo de movimentação
    const tiposValidos = ['compra', 'venda', 'perda', 'ajuste', 'devolucao'];
    if (!tiposValidos.includes(tipo)) {
      return errorResponse('Tipo de movimentação inválido');
    }

    // Buscar produto
    const produto = await findOne('produtos', { _id: produto_id });
    if (!produto) {
      return errorResponse('Produto não encontrado', 404);
    }

    let novaQuantidade = produto.quantidade;
    const qtd = parseInt(quantidade);

    // Ajustar quantidade baseado no tipo
    if (tipo === 'compra' || tipo === 'ajuste' || tipo === 'devolucao') {
      novaQuantidade += qtd;
    } else if (tipo === 'venda' || tipo === 'perda') {
      novaQuantidade -= qtd;
      if (novaQuantidade < 0) {
        return errorResponse('Quantidade insuficiente em estoque', 400);
      }
    }

    // Atualizar quantidade do produto
    await updateOne('produtos', { _id: produto_id }, { quantidade: novaQuantidade });

    // Criar movimentação
    const movimentacao = await insertOne('movimentacoes', {
      produto_id,
      usuario_id: user.id,
      cliente_id: cliente_id || null,
      quantidade: qtd,
      tipo,
      observacao: observacao || null,
      data: new Date()
    });

    return jsonResponse({ movimentacao }, 201);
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
    const usuarios = await findMany('usuarios', {}, { 
      projection: { senha_hash: 0 },
      sort: { created_at: -1 }
    });
    return jsonResponse({ usuarios });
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

    // Verificar se email já existe
    const existingUser = await findOne('usuarios', { email });
    if (existingUser) {
      return errorResponse('Email já cadastrado', 400);
    }

    const senha_hash = await hashPassword(senha);

    const novoUsuario = await insertOne('usuarios', {
      nome,
      email,
      senha_hash,
      nivel_permissao
    });

    // Remover senha_hash da resposta
    const { senha_hash: _, ...usuarioSemSenha } = novoUsuario;

    return jsonResponse({ usuario: usuarioSemSenha }, 201);
  } catch (error) {
    console.error('Create usuario error:', error);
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
    const data = await request.json();
    const updateData = {};

    if (data.nome) updateData.nome = data.nome;
    if (data.email) updateData.email = data.email;
    if (data.nivel_permissao) updateData.nivel_permissao = data.nivel_permissao;
    if (data.senha) {
      updateData.senha_hash = await hashPassword(data.senha);
    }

    const usuario = await updateOne('usuarios', { _id: id }, updateData);

    if (!usuario) {
      return errorResponse('Usuário não encontrado', 404);
    }

    // Remover senha_hash da resposta
    const { senha_hash: _, ...usuarioSemSenha } = usuario;

    return jsonResponse({ usuario: usuarioSemSenha });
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
    const usuario = await deleteOne('usuarios', { _id: id });

    if (!usuario) {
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
      const movimentacoes = await aggregate('movimentacoes', [
        {
          $lookup: {
            from: 'produtos',
            localField: 'produto_id',
            foreignField: '_id',
            as: 'produto'
          }
        },
        {
          $lookup: {
            from: 'usuarios',
            localField: 'usuario_id',
            foreignField: '_id',
            as: 'usuario'
          }
        },
        {
          $lookup: {
            from: 'clientes',
            localField: 'cliente_id',
            foreignField: '_id',
            as: 'cliente'
          }
        },
        {
          $addFields: {
            produto_nome: { $arrayElemAt: ['$produto.nome', 0] },
            usuario_nome: { $arrayElemAt: ['$usuario.nome', 0] },
            cliente_nome: { $arrayElemAt: ['$cliente.nome', 0] }
          }
        },
        {
          $sort: { data: -1 }
        }
      ]);
      data = movimentacoes;
      headers = ['ID', 'Produto', 'Tipo', 'Quantidade', 'Usuário', 'Cliente', 'Data', 'Observação'];
    } else if (tipo === 'produtos') {
      data = await findMany('produtos', {}, { sort: { nome: 1 } });
      headers = ['ID', 'Nome', 'Categoria', 'Preço', 'Quantidade', 'Valor Limite', 'Validade'];
    } else if (tipo === 'alertas') {
      const collection = await getCollection('produtos');
      data = await collection.find({
        $expr: { $lte: ['$quantidade', '$valor_limite'] }
      }).sort({ quantidade: 1 }).toArray();
      headers = ['ID', 'Nome', 'Categoria', 'Quantidade', 'Valor Limite'];
    }

    if (formato === 'csv') {
      let csv = headers.join(',') + '\n';
      
      data.forEach(row => {
        if (tipo === 'movimentacoes') {
          csv += `${row._id},"${row.produto_nome}",${row.tipo},${row.quantidade},"${row.usuario_nome}","${row.cliente_nome || ''}",${row.data},"${row.observacao || ''}"\n`;
        } else if (tipo === 'produtos') {
          csv += `${row._id},"${row.nome}","${row.categoria}",${row.preco},${row.quantidade},${row.valor_limite},${row.validade || ''}\n`;
        } else if (tipo === 'alertas') {
          csv += `${row._id},"${row.nome}","${row.categoria}",${row.quantidade},${row.valor_limite}\n`;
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
    const produtosCount = await countDocuments('produtos');
    const fornecedoresCount = await countDocuments('fornecedores');
    const clientesCount = await countDocuments('clientes');
    
    const collection = await getCollection('produtos');
    const alertasCount = await collection.countDocuments({
      $expr: { $lte: ['$quantidade', '$valor_limite'] }
    });
    
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const movimentacoesCount = await countDocuments('movimentacoes', {
      data: { $gte: thirtyDaysAgo }
    });
    
    const valorEstoqueResult = await aggregate('produtos', [
      {
        $group: {
          _id: null,
          total: {
            $sum: { $multiply: ['$preco', '$quantidade'] }
          }
        }
      }
    ]);

    const valor_estoque = valorEstoqueResult.length > 0 ? valorEstoqueResult[0].total : 0;

    return jsonResponse({
      stats: {
        produtos: produtosCount,
        fornecedores: fornecedoresCount,
        clientes: clientesCount,
        alertas: alertasCount,
        movimentacoes_mes: movimentacoesCount,
        valor_estoque: valor_estoque,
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
