'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { 
  Package, Users, TrendingUp, AlertTriangle, 
  LogOut, User, ShoppingCart, FileText, 
  Plus, Edit, Trash2, Download, Search,
  BarChart3, UserCog, Truck
} from 'lucide-react';

export default function App() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showRegister, setShowRegister] = useState(false);

  // Estados para dados
  const [stats, setStats] = useState({});
  const [produtos, setProdutos] = useState([]);
  const [fornecedores, setFornecedores] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [movimentacoes, setMovimentacoes] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [alertas, setAlertas] = useState([]);

  // Estados para formulários
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Form states
  const [loginForm, setLoginForm] = useState({ email: '', senha: '' });
  const [registerForm, setRegisterForm] = useState({ nome: '', email: '', senha: '', confirmarSenha: '', nivel_permissao: 'operador' });
  const [produtoForm, setProdutoForm] = useState({
    nome: '', categoria: '', preco: '', quantidade: '', validade: '', valor_limite: '10', foto_url: ''
  });
  const [fornecedorForm, setFornecedorForm] = useState({
    nome: '', email: '', contato: '', politica_devolucao: '', imagem: ''
  });
  const [clienteForm, setClienteForm] = useState({
    nome: '', email: '', contato: '', cpf: '', cnpj: ''
  });
  const [movimentacaoForm, setMovimentacaoForm] = useState({
    produto_id: '', quantidade: '', tipo: '', cliente_id: '', observacao: ''
  });
  const [usuarioForm, setUsuarioForm] = useState({
    nome: '', email: '', senha: '', nivel_permissao: 'operador'
  });

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated, activeTab]);

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        setIsAuthenticated(true);
      } else {
        localStorage.removeItem('token');
      }
    } catch (error) {
      console.error('Auth check error:', error);
      localStorage.removeItem('token');
    }
    setLoading(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        setUser(data.user);
        setIsAuthenticated(true);
        toast.success('Login realizado com sucesso!');
      } else {
        toast.error(data.error || 'Erro ao fazer login');
      }
    } catch (error) {
      toast.error('Erro ao conectar com o servidor');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    
    if (registerForm.senha !== registerForm.confirmarSenha) {
      toast.error('As senhas não coincidem');
      return;
    }

    if (registerForm.senha.length < 6) {
      toast.error('A senha deve ter no mínimo 6 caracteres');
      return;
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: registerForm.nome,
          email: registerForm.email,
          senha: registerForm.senha,
          nivel_permissao: registerForm.nivel_permissao
        })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        setUser(data.user);
        setIsAuthenticated(true);
        toast.success('Conta criada com sucesso!');
      } else {
        toast.error(data.error || 'Erro ao criar conta');
      }
    } catch (error) {
      toast.error('Erro ao conectar com o servidor');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setUser(null);
    setShowRegister(false);
    toast.success('Logout realizado com sucesso');
  };

  const apiCall = async (url, options = {}) => {
    const token = localStorage.getItem('token');
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers
      }
    });

    if (response.status === 401) {
      handleLogout();
      throw new Error('Não autenticado');
    }

    return response;
  };

  const loadData = async () => {
    try {
      if (activeTab === 'dashboard') {
        const [statsRes, alertasRes] = await Promise.all([
          apiCall('/api/stats'),
          apiCall('/api/alertas')
        ]);
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData.stats);
        }
        if (alertasRes.ok) {
          const alertasData = await alertasRes.json();
          setAlertas(alertasData.alertas);
        }
      } else if (activeTab === 'produtos') {
        const res = await apiCall('/api/produtos');
        if (res.ok) {
          const data = await res.json();
          setProdutos(data.produtos);
        }
      } else if (activeTab === 'fornecedores') {
        const res = await apiCall('/api/fornecedores');
        if (res.ok) {
          const data = await res.json();
          setFornecedores(data.fornecedores);
        }
      } else if (activeTab === 'clientes') {
        const res = await apiCall('/api/clientes');
        if (res.ok) {
          const data = await res.json();
          setClientes(data.clientes);
        }
      } else if (activeTab === 'movimentacoes') {
        const [movRes, prodRes, cliRes] = await Promise.all([
          apiCall('/api/movimentacoes'),
          apiCall('/api/produtos'),
          apiCall('/api/clientes')
        ]);
        if (movRes.ok) {
          const data = await movRes.json();
          setMovimentacoes(data.movimentacoes);
        }
        if (prodRes.ok) {
          const data = await prodRes.json();
          setProdutos(data.produtos);
        }
        if (cliRes.ok) {
          const data = await cliRes.json();
          setClientes(data.clientes);
        }
      } else if (activeTab === 'usuarios') {
        const res = await apiCall('/api/usuarios');
        if (res.ok) {
          const data = await res.json();
          setUsuarios(data.usuarios);
        }
      }
    } catch (error) {
      console.error('Load data error:', error);
    }
  };

  const handleCreateProduto = async (e) => {
    e.preventDefault();
    try {
      const res = await apiCall('/api/produtos', {
        method: 'POST',
        body: JSON.stringify(produtoForm)
      });

      if (res.ok) {
        const data = await res.json();
        toast.success('Produto criado com sucesso!');
        // Atualizar estado local imediatamente
        if (data.produto) {
          setProdutos(prev => [data.produto, ...prev]);
        }
        setIsDialogOpen(false);
        resetForms();
        // Recarregar stats se estiver no dashboard
        if (activeTab === 'dashboard') {
          loadData();
        }
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erro ao criar produto');
      }
    } catch (error) {
      toast.error('Erro ao criar produto');
    }
  };

  const handleUpdateProduto = async (e) => {
    e.preventDefault();
    try {
      const res = await apiCall(`/api/produtos/${editingItem}`, {
        method: 'PUT',
        body: JSON.stringify(produtoForm)
      });

      if (res.ok) {
        const data = await res.json();
        toast.success('Produto atualizado com sucesso!');
        // Atualizar estado local imediatamente
        if (data.produto) {
          setProdutos(prev => prev.map(p => p.id === editingItem ? { ...data.produto, id: data.produto.id || editingItem } : p));
        }
        setIsDialogOpen(false);
        setEditingItem(null);
        resetForms();
        // Recarregar dados para atualizar stats se necessário
        if (activeTab === 'dashboard') {
          loadData();
        }
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erro ao atualizar produto');
      }
    } catch (error) {
      toast.error('Erro ao atualizar produto');
    }
  };

  const handleDeleteProduto = async (id) => {
    if (!confirm('Tem certeza que deseja deletar este produto?')) return;
    
    try {
      const res = await apiCall(`/api/produtos/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Produto deletado com sucesso!');
        // Atualizar estado local imediatamente
        setProdutos(prev => prev.filter(p => p.id !== id));
        // Recarregar dados para atualizar stats
        if (activeTab === 'dashboard') {
          loadData();
        }
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erro ao deletar produto');
      }
    } catch (error) {
      toast.error('Erro ao deletar produto');
    }
  };

  const handleCreateFornecedor = async (e) => {
    e.preventDefault();
    try {
      const res = await apiCall('/api/fornecedores', {
        method: 'POST',
        body: JSON.stringify(fornecedorForm)
      });

      if (res.ok) {
        const data = await res.json();
        toast.success('Fornecedor criado com sucesso!');
        // Atualizar estado local imediatamente
        if (data.fornecedor) {
          setFornecedores(prev => [data.fornecedor, ...prev]);
        }
        setIsDialogOpen(false);
        resetForms();
        // Recarregar stats se estiver no dashboard
        if (activeTab === 'dashboard') {
          loadData();
        }
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erro ao criar fornecedor');
      }
    } catch (error) {
      toast.error('Erro ao criar fornecedor');
    }
  };

  const handleUpdateFornecedor = async (e) => {
    e.preventDefault();
    try {
      const res = await apiCall(`/api/fornecedores/${editingItem}`, {
        method: 'PUT',
        body: JSON.stringify(fornecedorForm)
      });

      if (res.ok) {
        const data = await res.json();
        toast.success('Fornecedor atualizado com sucesso!');
        // Atualizar estado local imediatamente
        if (data.fornecedor) {
          setFornecedores(prev => prev.map(f => f.id === editingItem ? { ...data.fornecedor, id: data.fornecedor.id || editingItem } : f));
        }
        setIsDialogOpen(false);
        setEditingItem(null);
        resetForms();
        // Recarregar dados para atualizar stats se necessário
        if (activeTab === 'dashboard') {
          loadData();
        }
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erro ao atualizar fornecedor');
      }
    } catch (error) {
      toast.error('Erro ao atualizar fornecedor');
    }
  };

  const handleDeleteFornecedor = async (id) => {
    if (!confirm('Tem certeza que deseja deletar este fornecedor?')) return;
    
    try {
      const res = await apiCall(`/api/fornecedores/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Fornecedor deletado com sucesso!');
        // Atualizar estado local imediatamente
        setFornecedores(prev => prev.filter(f => f.id !== id));
        // Recarregar dados para atualizar stats
        if (activeTab === 'dashboard') {
          loadData();
        }
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erro ao deletar fornecedor');
      }
    } catch (error) {
      toast.error('Erro ao deletar fornecedor');
    }
  };

  const handleCreateCliente = async (e) => {
    e.preventDefault();
    try {
      const res = await apiCall('/api/clientes', {
        method: 'POST',
        body: JSON.stringify(clienteForm)
      });

      if (res.ok) {
        const data = await res.json();
        toast.success('Cliente criado com sucesso!');
        // Atualizar estado local imediatamente
        if (data.cliente) {
          setClientes(prev => [data.cliente, ...prev]);
        }
        setIsDialogOpen(false);
        resetForms();
        // Recarregar stats se estiver no dashboard
        if (activeTab === 'dashboard') {
          loadData();
        }
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erro ao criar cliente');
      }
    } catch (error) {
      toast.error('Erro ao criar cliente');
    }
  };

  const handleUpdateCliente = async (e) => {
    e.preventDefault();
    try {
      const res = await apiCall(`/api/clientes/${editingItem}`, {
        method: 'PUT',
        body: JSON.stringify(clienteForm)
      });

      if (res.ok) {
        const data = await res.json();
        toast.success('Cliente atualizado com sucesso!');
        // Atualizar estado local imediatamente
        if (data.cliente) {
          setClientes(prev => prev.map(c => c.id === editingItem ? { ...data.cliente, id: data.cliente.id || editingItem } : c));
        }
        setIsDialogOpen(false);
        setEditingItem(null);
        resetForms();
        // Recarregar dados para atualizar stats se necessário
        if (activeTab === 'dashboard') {
          loadData();
        }
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erro ao atualizar cliente');
      }
    } catch (error) {
      toast.error('Erro ao atualizar cliente');
    }
  };

  const handleDeleteCliente = async (id) => {
    if (!confirm('Tem certeza que deseja deletar este cliente?')) return;
    
    try {
      const res = await apiCall(`/api/clientes/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Cliente deletado com sucesso!');
        // Atualizar estado local imediatamente
        setClientes(prev => prev.filter(c => c.id !== id));
        // Recarregar dados para atualizar stats
        if (activeTab === 'dashboard') {
          loadData();
        }
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erro ao deletar cliente');
      }
    } catch (error) {
      toast.error('Erro ao deletar cliente');
    }
  };

  const handleCreateMovimentacao = async (e) => {
    e.preventDefault();
    try {
      const res = await apiCall('/api/movimentacoes', {
        method: 'POST',
        body: JSON.stringify(movimentacaoForm)
      });

      if (res.ok) {
        const data = await res.json();
        toast.success('Movimentação criada com sucesso!');
        setIsDialogOpen(false);
        resetForms();
        // Recarregar movimentações, produtos (para atualizar quantidade) e stats
        await Promise.all([
          apiCall('/api/movimentacoes').then(r => r.ok && r.json().then(d => setMovimentacoes(d.movimentacoes || []))),
          apiCall('/api/produtos').then(r => r.ok && r.json().then(d => setProdutos(d.produtos || []))),
          activeTab === 'dashboard' ? apiCall('/api/stats').then(r => r.ok && r.json().then(d => setStats(d.stats || {}))) : Promise.resolve()
        ]);
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erro ao criar movimentação');
      }
    } catch (error) {
      toast.error('Erro ao criar movimentação');
    }
  };

  const handleCreateUsuario = async (e) => {
    e.preventDefault();
    try {
      const res = await apiCall('/api/usuarios', {
        method: 'POST',
        body: JSON.stringify(usuarioForm)
      });

      if (res.ok) {
        const data = await res.json();
        toast.success('Usuário criado com sucesso!');
        // Atualizar estado local imediatamente
        if (data.usuario) {
          setUsuarios(prev => [data.usuario, ...prev]);
        }
        setIsDialogOpen(false);
        resetForms();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erro ao criar usuário');
      }
    } catch (error) {
      toast.error('Erro ao criar usuário');
    }
  };

  const handleUpdateUsuario = async (e) => {
    e.preventDefault();
    try {
      const res = await apiCall(`/api/usuarios/${editingItem}`, {
        method: 'PUT',
        body: JSON.stringify(usuarioForm)
      });

      if (res.ok) {
        const data = await res.json();
        toast.success('Usuário atualizado com sucesso!');
        // Atualizar estado local imediatamente
        if (data.usuario) {
          setUsuarios(prev => prev.map(u => u.id === editingItem ? { ...data.usuario, id: data.usuario.id || editingItem } : u));
        }
        setIsDialogOpen(false);
        setEditingItem(null);
        resetForms();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erro ao atualizar usuário');
      }
    } catch (error) {
      toast.error('Erro ao atualizar usuário');
    }
  };

  const handleDeleteUsuario = async (id) => {
    if (!confirm('Tem certeza que deseja deletar este usuário?')) return;
    
    try {
      const res = await apiCall(`/api/usuarios/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Usuário deletado com sucesso!');
        // Atualizar estado local imediatamente
        setUsuarios(prev => prev.filter(u => u.id !== id));
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erro ao deletar usuário');
      }
    } catch (error) {
      toast.error('Erro ao deletar usuário');
    }
  };

  const handleExportCSV = async (tipo) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/relatorios?tipo=${tipo}&formato=csv`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `relatorio_${tipo}_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        toast.success('Relatório exportado com sucesso!');
      } else {
        toast.error('Erro ao exportar relatório');
      }
    } catch (error) {
      toast.error('Erro ao exportar relatório');
    }
  };

  const resetForms = () => {
    setProdutoForm({ nome: '', categoria: '', preco: '', quantidade: '', validade: '', valor_limite: '10', foto_url: '' });
    setFornecedorForm({ nome: '', email: '', contato: '', politica_devolucao: '', imagem: '' });
    setClienteForm({ nome: '', email: '', contato: '', cpf: '', cnpj: '' });
    setMovimentacaoForm({ produto_id: '', quantidade: '', tipo: '', cliente_id: '', observacao: '' });
    setUsuarioForm({ nome: '', email: '', senha: '', nivel_permissao: 'operador' });
  };

  const openEditDialog = (item, type) => {
    setEditingItem(item.id);
    if (type === 'produto') {
      setProdutoForm({
        nome: item.nome,
        categoria: item.categoria,
        preco: item.preco,
        quantidade: item.quantidade,
        validade: item.validade ? item.validade.split('T')[0] : '',
        valor_limite: item.valor_limite,
        foto_url: item.foto_url || ''
      });
    } else if (type === 'fornecedor') {
      setFornecedorForm({
        nome: item.nome,
        email: item.email,
        contato: item.contato,
        politica_devolucao: item.politica_devolucao || '',
        imagem: item.imagem || ''
      });
    } else if (type === 'cliente') {
      setClienteForm({
        nome: item.nome,
        email: item.email,
        contato: item.contato,
        cpf: item.cpf || '',
        cnpj: item.cnpj || ''
      });
    } else if (type === 'usuario') {
      setUsuarioForm({
        nome: item.nome,
        email: item.email,
        senha: '',
        nivel_permissao: item.nivel_permissao
      });
    }
    setIsDialogOpen(true);
  };

  const filterItems = (items, searchFields) => {
    if (!searchTerm) return items;
    return items.filter(item => 
      searchFields.some(field => 
        item[field]?.toString().toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1">
            <div className="flex items-center justify-center mb-4">
              <Package className="h-12 w-12 text-primary" />
            </div>
            <CardTitle className="text-2xl text-center">Sistema de Estoque</CardTitle>
            <CardDescription className="text-center">
              {showRegister ? 'Crie sua conta para começar' : 'Entre com suas credenciais para acessar o sistema'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!showRegister ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="senha">Senha</Label>
                  <Input
                    id="senha"
                    type="password"
                    placeholder="••••••••"
                    value={loginForm.senha}
                    onChange={(e) => setLoginForm({ ...loginForm, senha: e.target.value })}
                    required
                  />
                </div>
                <Button type="submit" className="w-full">Entrar</Button>
                <div className="text-center mt-4">
                  <Button 
                    type="button" 
                    variant="link" 
                    className="text-sm"
                    onClick={() => setShowRegister(true)}
                  >
                    Não tem uma conta? Cadastre-se
                  </Button>
                </div>
                <div className="text-sm text-center text-muted-foreground mt-4 pt-4 border-t">
                  <p className="text-xs">Credenciais de teste (Admin):</p>
                  <p className="font-mono text-xs">admin@estoque.com / admin123</p>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="register-nome">Nome Completo</Label>
                  <Input
                    id="register-nome"
                    type="text"
                    placeholder="Seu nome completo"
                    value={registerForm.nome}
                    onChange={(e) => setRegisterForm({ ...registerForm, nome: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="register-email">Email</Label>
                  <Input
                    id="register-email"
                    type="email"
                    placeholder="seu@email.com"
                    value={registerForm.email}
                    onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="register-senha">Senha</Label>
                  <Input
                    id="register-senha"
                    type="password"
                    placeholder="Mínimo 6 caracteres"
                    value={registerForm.senha}
                    onChange={(e) => setRegisterForm({ ...registerForm, senha: e.target.value })}
                    required
                    minLength={6}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="register-confirmar">Confirmar Senha</Label>
                  <Input
                    id="register-confirmar"
                    type="password"
                    placeholder="Digite a senha novamente"
                    value={registerForm.confirmarSenha}
                    onChange={(e) => setRegisterForm({ ...registerForm, confirmarSenha: e.target.value })}
                    required
                    minLength={6}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="register-nivel">Nível de Permissão</Label>
                  <Select 
                    value={registerForm.nivel_permissao} 
                    onValueChange={(value) => setRegisterForm({ ...registerForm, nivel_permissao: value })}
                  >
                    <SelectTrigger id="register-nivel">
                      <SelectValue placeholder="Selecione o nível" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="operador">Operador</SelectItem>
                      <SelectItem value="gestor">Gestor</SelectItem>
                      <SelectItem value="administrador">Administrador</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">
                    {registerForm.nivel_permissao === 'operador' && 'Pode visualizar dados e registrar movimentações'}
                    {registerForm.nivel_permissao === 'gestor' && 'Pode criar/editar produtos e fornecedores'}
                    {registerForm.nivel_permissao === 'administrador' && 'Acesso completo ao sistema'}
                  </p>
                </div>
                <Button type="submit" className="w-full">Criar Conta</Button>
                <div className="text-center mt-4">
                  <Button 
                    type="button" 
                    variant="link" 
                    className="text-sm"
                    onClick={() => {
                      setShowRegister(false);
                      setRegisterForm({ nome: '', email: '', senha: '', confirmarSenha: '', nivel_permissao: 'operador' });
                    }}
                  >
                    Já tem uma conta? Faça login
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Package className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-2xl font-bold">Sistema de Estoque</h1>
              <p className="text-sm text-muted-foreground">Gerenciamento Completo</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <User className="h-4 w-4" />
              <div className="text-sm">
                <p className="font-medium">{user?.nome}</p>
                <p className="text-xs text-muted-foreground capitalize">{user?.nivel_permissao}</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-7">
            <TabsTrigger value="dashboard">
              <BarChart3 className="h-4 w-4 mr-2" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="produtos">
              <Package className="h-4 w-4 mr-2" />
              Produtos
            </TabsTrigger>
            <TabsTrigger value="fornecedores">
              <Truck className="h-4 w-4 mr-2" />
              Fornecedores
            </TabsTrigger>
            <TabsTrigger value="clientes">
              <Users className="h-4 w-4 mr-2" />
              Clientes
            </TabsTrigger>
            <TabsTrigger value="movimentacoes">
              <TrendingUp className="h-4 w-4 mr-2" />
              Movimentações
            </TabsTrigger>
            <TabsTrigger value="relatorios">
              <FileText className="h-4 w-4 mr-2" />
              Relatórios
            </TabsTrigger>
            {user?.nivel_permissao === 'administrador' && (
              <TabsTrigger value="usuarios">
                <UserCog className="h-4 w-4 mr-2" />
                Usuários
              </TabsTrigger>
            )}
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total de Produtos</CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.produtos || 0}</div>
                  <p className="text-xs text-muted-foreground">Cadastrados no sistema</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Valor do Estoque</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">R$ {(stats.valor_estoque || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                  <p className="text-xs text-muted-foreground">Valor total em estoque</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Alertas de Estoque</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-destructive">{stats.alertas || 0}</div>
                  <p className="text-xs text-muted-foreground">Produtos abaixo do limite</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Fornecedores</CardTitle>
                  <Truck className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.fornecedores || 0}</div>
                  <p className="text-xs text-muted-foreground">Fornecedores ativos</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Clientes</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.clientes || 0}</div>
                  <p className="text-xs text-muted-foreground">Clientes cadastrados</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Movimentações (30d)</CardTitle>
                  <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.movimentacoes_mes || 0}</div>
                  <p className="text-xs text-muted-foreground">Últimos 30 dias</p>
                </CardContent>
              </Card>
            </div>

            {/* Alertas */}
            {alertas.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <AlertTriangle className="h-5 w-5 text-destructive mr-2" />
                    Produtos com Estoque Baixo
                  </CardTitle>
                  <CardDescription>Produtos que atingiram ou estão abaixo do valor limite</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-2">
                      {alertas.map(produto => (
                        <div key={produto.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium">{produto.nome}</p>
                            <p className="text-sm text-muted-foreground">{produto.categoria}</p>
                          </div>
                          <div className="text-right">
                            <Badge variant="destructive">{produto.quantidade} un.</Badge>
                            <p className="text-xs text-muted-foreground mt-1">Limite: {produto.valor_limite}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Produtos Tab */}
          <TabsContent value="produtos" className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 flex-1 max-w-md">
                <Search className="h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar produtos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              {(user?.nivel_permissao === 'administrador' || user?.nivel_permissao === 'gestor') && (
                <Dialog open={isDialogOpen && !editingItem} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForms(); }}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Novo Produto
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Novo Produto</DialogTitle>
                      <DialogDescription>Preencha os dados do produto</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateProduto} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="nome">Nome *</Label>
                        <Input id="nome" value={produtoForm.nome} onChange={(e) => setProdutoForm({...produtoForm, nome: e.target.value})} required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="categoria">Categoria *</Label>
                        <Input id="categoria" value={produtoForm.categoria} onChange={(e) => setProdutoForm({...produtoForm, categoria: e.target.value})} required />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="preco">Preço *</Label>
                          <Input id="preco" type="number" step="0.01" value={produtoForm.preco} onChange={(e) => setProdutoForm({...produtoForm, preco: e.target.value})} required />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="quantidade">Quantidade *</Label>
                          <Input id="quantidade" type="number" value={produtoForm.quantidade} onChange={(e) => setProdutoForm({...produtoForm, quantidade: e.target.value})} required />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="valor_limite">Valor Limite *</Label>
                          <Input id="valor_limite" type="number" value={produtoForm.valor_limite} onChange={(e) => setProdutoForm({...produtoForm, valor_limite: e.target.value})} required />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="validade">Validade</Label>
                          <Input id="validade" type="date" value={produtoForm.validade} onChange={(e) => setProdutoForm({...produtoForm, validade: e.target.value})} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="foto_url">URL da Foto</Label>
                        <Input id="foto_url" type="url" value={produtoForm.foto_url} onChange={(e) => setProdutoForm({...produtoForm, foto_url: e.target.value})} />
                      </div>
                      <div className="flex justify-end space-x-2">
                        <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); resetForms(); }}>Cancelar</Button>
                        <Button type="submit">Criar</Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              )}
            </div>

            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Categoria</TableHead>
                      <TableHead>Preço</TableHead>
                      <TableHead>Quantidade</TableHead>
                      <TableHead>Limite</TableHead>
                      <TableHead>Validade</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filterItems(produtos, ['nome', 'categoria']).map(produto => (
                      <TableRow key={produto.id}>
                        <TableCell className="font-medium">{produto.nome}</TableCell>
                        <TableCell>{produto.categoria}</TableCell>
                        <TableCell>R$ {parseFloat(produto.preco).toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge variant={produto.quantidade <= produto.valor_limite ? "destructive" : "default"}>
                            {produto.quantidade}
                          </Badge>
                        </TableCell>
                        <TableCell>{produto.valor_limite}</TableCell>
                        <TableCell>{produto.validade ? new Date(produto.validade).toLocaleDateString('pt-BR') : '-'}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            {(user?.nivel_permissao === 'administrador' || user?.nivel_permissao === 'gestor') && (
                              <>
                                <Dialog open={isDialogOpen && editingItem === produto.id} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) { setEditingItem(null); resetForms(); } }}>
                                  <DialogTrigger asChild>
                                    <Button variant="outline" size="icon" onClick={() => openEditDialog(produto, 'produto')}>
                                      <Edit className="h-4 w-4" />
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent className="max-w-md">
                                    <DialogHeader>
                                      <DialogTitle>Editar Produto</DialogTitle>
                                    </DialogHeader>
                                    <form onSubmit={handleUpdateProduto} className="space-y-4">
                                      <div className="space-y-2">
                                        <Label htmlFor="edit-nome">Nome *</Label>
                                        <Input id="edit-nome" value={produtoForm.nome} onChange={(e) => setProdutoForm({...produtoForm, nome: e.target.value})} required />
                                      </div>
                                      <div className="space-y-2">
                                        <Label htmlFor="edit-categoria">Categoria *</Label>
                                        <Input id="edit-categoria" value={produtoForm.categoria} onChange={(e) => setProdutoForm({...produtoForm, categoria: e.target.value})} required />
                                      </div>
                                      <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                          <Label htmlFor="edit-preco">Preço *</Label>
                                          <Input id="edit-preco" type="number" step="0.01" value={produtoForm.preco} onChange={(e) => setProdutoForm({...produtoForm, preco: e.target.value})} required />
                                        </div>
                                        <div className="space-y-2">
                                          <Label htmlFor="edit-quantidade">Quantidade *</Label>
                                          <Input id="edit-quantidade" type="number" value={produtoForm.quantidade} onChange={(e) => setProdutoForm({...produtoForm, quantidade: e.target.value})} required />
                                        </div>
                                      </div>
                                      <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                          <Label htmlFor="edit-valor_limite">Valor Limite *</Label>
                                          <Input id="edit-valor_limite" type="number" value={produtoForm.valor_limite} onChange={(e) => setProdutoForm({...produtoForm, valor_limite: e.target.value})} required />
                                        </div>
                                        <div className="space-y-2">
                                          <Label htmlFor="edit-validade">Validade</Label>
                                          <Input id="edit-validade" type="date" value={produtoForm.validade} onChange={(e) => setProdutoForm({...produtoForm, validade: e.target.value})} />
                                        </div>
                                      </div>
                                      <div className="flex justify-end space-x-2">
                                        <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); setEditingItem(null); resetForms(); }}>Cancelar</Button>
                                        <Button type="submit">Salvar</Button>
                                      </div>
                                    </form>
                                  </DialogContent>
                                </Dialog>
                                {user?.nivel_permissao === 'administrador' && (
                                  <Button variant="outline" size="icon" onClick={() => handleDeleteProduto(produto.id)}>
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                  </Button>
                                )}
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Fornecedores Tab */}
          <TabsContent value="fornecedores" className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 flex-1 max-w-md">
                <Search className="h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar fornecedores..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              {(user?.nivel_permissao === 'administrador' || user?.nivel_permissao === 'gestor') && (
                <Dialog open={isDialogOpen && !editingItem} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForms(); }}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Novo Fornecedor
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Novo Fornecedor</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleCreateFornecedor} className="space-y-4">
                      <div className="space-y-2">
                        <Label>Nome *</Label>
                        <Input value={fornecedorForm.nome} onChange={(e) => setFornecedorForm({...fornecedorForm, nome: e.target.value})} required />
                      </div>
                      <div className="space-y-2">
                        <Label>Email *</Label>
                        <Input type="email" value={fornecedorForm.email} onChange={(e) => setFornecedorForm({...fornecedorForm, email: e.target.value})} required />
                      </div>
                      <div className="space-y-2">
                        <Label>Contato *</Label>
                        <Input value={fornecedorForm.contato} onChange={(e) => setFornecedorForm({...fornecedorForm, contato: e.target.value})} required />
                      </div>
                      <div className="space-y-2">
                        <Label>Política de Devolução</Label>
                        <Input value={fornecedorForm.politica_devolucao} onChange={(e) => setFornecedorForm({...fornecedorForm, politica_devolucao: e.target.value})} />
                      </div>
                      <div className="flex justify-end space-x-2">
                        <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); resetForms(); }}>Cancelar</Button>
                        <Button type="submit">Criar</Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filterItems(fornecedores, ['nome', 'email']).map(fornecedor => (
                <Card key={fornecedor.id}>
                  <CardHeader>
                    <CardTitle className="text-lg">{fornecedor.nome}</CardTitle>
                    <CardDescription>{fornecedor.email}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="text-sm">
                      <p className="text-muted-foreground">Contato:</p>
                      <p className="font-medium">{fornecedor.contato}</p>
                    </div>
                    {fornecedor.politica_devolucao && (
                      <div className="text-sm">
                        <p className="text-muted-foreground">Política:</p>
                        <p className="font-medium">{fornecedor.politica_devolucao}</p>
                      </div>
                    )}
                    {(user?.nivel_permissao === 'administrador' || user?.nivel_permissao === 'gestor') && (
                      <div className="flex justify-end space-x-2 pt-4">
                        <Dialog open={isDialogOpen && editingItem === fornecedor.id} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) { setEditingItem(null); resetForms(); } }}>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" onClick={() => openEditDialog(fornecedor, 'fornecedor')}>
                              <Edit className="h-3 w-3 mr-1" /> Editar
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Editar Fornecedor</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleUpdateFornecedor} className="space-y-4">
                              <div className="space-y-2">
                                <Label>Nome *</Label>
                                <Input value={fornecedorForm.nome} onChange={(e) => setFornecedorForm({...fornecedorForm, nome: e.target.value})} required />
                              </div>
                              <div className="space-y-2">
                                <Label>Email *</Label>
                                <Input type="email" value={fornecedorForm.email} onChange={(e) => setFornecedorForm({...fornecedorForm, email: e.target.value})} required />
                              </div>
                              <div className="space-y-2">
                                <Label>Contato *</Label>
                                <Input value={fornecedorForm.contato} onChange={(e) => setFornecedorForm({...fornecedorForm, contato: e.target.value})} required />
                              </div>
                              <div className="space-y-2">
                                <Label>Política de Devolução</Label>
                                <Input value={fornecedorForm.politica_devolucao} onChange={(e) => setFornecedorForm({...fornecedorForm, politica_devolucao: e.target.value})} />
                              </div>
                              <div className="flex justify-end space-x-2">
                                <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); setEditingItem(null); resetForms(); }}>Cancelar</Button>
                                <Button type="submit">Salvar</Button>
                              </div>
                            </form>
                          </DialogContent>
                        </Dialog>
                        {user?.nivel_permissao === 'administrador' && (
                          <Button variant="outline" size="sm" onClick={() => handleDeleteFornecedor(fornecedor.id)}>
                            <Trash2 className="h-3 w-3 mr-1 text-destructive" /> Deletar
                          </Button>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Clientes Tab */}
          <TabsContent value="clientes" className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 flex-1 max-w-md">
                <Search className="h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar clientes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Dialog open={isDialogOpen && !editingItem} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForms(); }}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Novo Cliente
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Novo Cliente</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleCreateCliente} className="space-y-4">
                    <div className="space-y-2">
                      <Label>Nome *</Label>
                      <Input value={clienteForm.nome} onChange={(e) => setClienteForm({...clienteForm, nome: e.target.value})} required />
                    </div>
                    <div className="space-y-2">
                      <Label>Email *</Label>
                      <Input type="email" value={clienteForm.email} onChange={(e) => setClienteForm({...clienteForm, email: e.target.value})} required />
                    </div>
                    <div className="space-y-2">
                      <Label>Contato *</Label>
                      <Input value={clienteForm.contato} onChange={(e) => setClienteForm({...clienteForm, contato: e.target.value})} required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>CPF</Label>
                        <Input value={clienteForm.cpf} onChange={(e) => setClienteForm({...clienteForm, cpf: e.target.value, cnpj: ''})} />
                      </div>
                      <div className="space-y-2">
                        <Label>CNPJ</Label>
                        <Input value={clienteForm.cnpj} onChange={(e) => setClienteForm({...clienteForm, cnpj: e.target.value, cpf: ''})} />
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); resetForms(); }}>Cancelar</Button>
                      <Button type="submit">Criar</Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Contato</TableHead>
                      <TableHead>CPF/CNPJ</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filterItems(clientes, ['nome', 'email']).map(cliente => (
                      <TableRow key={cliente.id}>
                        <TableCell className="font-medium">{cliente.nome}</TableCell>
                        <TableCell>{cliente.email}</TableCell>
                        <TableCell>{cliente.contato}</TableCell>
                        <TableCell>{cliente.cpf || cliente.cnpj || '-'}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            <Dialog open={isDialogOpen && editingItem === cliente.id} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) { setEditingItem(null); resetForms(); } }}>
                              <DialogTrigger asChild>
                                <Button variant="outline" size="icon" onClick={() => openEditDialog(cliente, 'cliente')}>
                                  <Edit className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Editar Cliente</DialogTitle>
                                </DialogHeader>
                                <form onSubmit={handleUpdateCliente} className="space-y-4">
                                  <div className="space-y-2">
                                    <Label>Nome *</Label>
                                    <Input value={clienteForm.nome} onChange={(e) => setClienteForm({...clienteForm, nome: e.target.value})} required />
                                  </div>
                                  <div className="space-y-2">
                                    <Label>Email *</Label>
                                    <Input type="email" value={clienteForm.email} onChange={(e) => setClienteForm({...clienteForm, email: e.target.value})} required />
                                  </div>
                                  <div className="space-y-2">
                                    <Label>Contato *</Label>
                                    <Input value={clienteForm.contato} onChange={(e) => setClienteForm({...clienteForm, contato: e.target.value})} required />
                                  </div>
                                  <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                      <Label>CPF</Label>
                                      <Input value={clienteForm.cpf} onChange={(e) => setClienteForm({...clienteForm, cpf: e.target.value})} />
                                    </div>
                                    <div className="space-y-2">
                                      <Label>CNPJ</Label>
                                      <Input value={clienteForm.cnpj} onChange={(e) => setClienteForm({...clienteForm, cnpj: e.target.value})} />
                                    </div>
                                  </div>
                                  <div className="flex justify-end space-x-2">
                                    <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); setEditingItem(null); resetForms(); }}>Cancelar</Button>
                                    <Button type="submit">Salvar</Button>
                                  </div>
                                </form>
                              </DialogContent>
                            </Dialog>
                            {(user?.nivel_permissao === 'administrador' || user?.nivel_permissao === 'gestor') && (
                              <Button variant="outline" size="icon" onClick={() => handleDeleteCliente(cliente.id)}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Movimentações Tab */}
          <TabsContent value="movimentacoes" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Movimentações de Estoque</h2>
              <Dialog open={isDialogOpen && !editingItem} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForms(); }}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Nova Movimentação
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Nova Movimentação</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleCreateMovimentacao} className="space-y-4">
                    <div className="space-y-2">
                      <Label>Produto *</Label>
                      <Select value={movimentacaoForm.produto_id} onValueChange={(value) => setMovimentacaoForm({...movimentacaoForm, produto_id: value})} required>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o produto" />
                        </SelectTrigger>
                        <SelectContent>
                          {produtos.map(produto => (
                            <SelectItem key={produto.id} value={produto.id}>
                              {produto.nome} - {produto.categoria}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Tipo *</Label>
                      <Select value={movimentacaoForm.tipo} onValueChange={(value) => setMovimentacaoForm({...movimentacaoForm, tipo: value})} required>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="compra">Compra</SelectItem>
                          <SelectItem value="venda">Venda</SelectItem>
                          <SelectItem value="perda">Perda</SelectItem>
                          <SelectItem value="ajuste">Ajuste</SelectItem>
                          <SelectItem value="devolucao">Devolução</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Quantidade *</Label>
                      <Input type="number" value={movimentacaoForm.quantidade} onChange={(e) => setMovimentacaoForm({...movimentacaoForm, quantidade: e.target.value})} required />
                    </div>
                    <div className="space-y-2">
                      <Label>Cliente (Opcional)</Label>
                      <Select 
                        value={movimentacaoForm.cliente_id || "none"} 
                        onValueChange={(value) => setMovimentacaoForm({...movimentacaoForm, cliente_id: value === "none" ? "" : value})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o cliente" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Nenhum</SelectItem>
                          {clientes.map(cliente => (
                            <SelectItem key={cliente.id} value={cliente.id}>
                              {cliente.nome}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Observação</Label>
                      <Input value={movimentacaoForm.observacao} onChange={(e) => setMovimentacaoForm({...movimentacaoForm, observacao: e.target.value})} />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); resetForms(); }}>Cancelar</Button>
                      <Button type="submit">Registrar</Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <CardContent className="p-0">
                <ScrollArea className="h-[600px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Data</TableHead>
                        <TableHead>Produto</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Quantidade</TableHead>
                        <TableHead>Usuário</TableHead>
                        <TableHead>Cliente</TableHead>
                        <TableHead>Observação</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {movimentacoes.map(mov => (
                        <TableRow key={mov.id}>
                          <TableCell>{new Date(mov.data).toLocaleString('pt-BR')}</TableCell>
                          <TableCell className="font-medium">{mov.produto_nome}</TableCell>
                          <TableCell>
                            <Badge variant={
                              mov.tipo === 'compra' ? 'default' :
                              mov.tipo === 'venda' ? 'secondary' :
                              mov.tipo === 'perda' ? 'destructive' : 'outline'
                            }>
                              {mov.tipo}
                            </Badge>
                          </TableCell>
                          <TableCell>{mov.quantidade}</TableCell>
                          <TableCell>{mov.usuario_nome}</TableCell>
                          <TableCell>{mov.cliente_nome || '-'}</TableCell>
                          <TableCell className="max-w-xs truncate">{mov.observacao || '-'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Relatórios Tab */}
          <TabsContent value="relatorios" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Exportar Relatórios</CardTitle>
                <CardDescription>Baixe relatórios em formato CSV</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <Button onClick={() => handleExportCSV('produtos')} className="h-24 flex-col">
                    <Package className="h-8 w-8 mb-2" />
                    <span>Relatório de Produtos</span>
                  </Button>
                  <Button onClick={() => handleExportCSV('movimentacoes')} className="h-24 flex-col">
                    <TrendingUp className="h-8 w-8 mb-2" />
                    <span>Relatório de Movimentações</span>
                  </Button>
                  <Button onClick={() => handleExportCSV('alertas')} className="h-24 flex-col" variant="destructive">
                    <AlertTriangle className="h-8 w-8 mb-2" />
                    <span>Relatório de Alertas</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Usuários Tab */}
          {user?.nivel_permissao === 'administrador' && (
            <TabsContent value="usuarios" className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Gerenciar Usuários</h2>
                <Dialog open={isDialogOpen && !editingItem} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForms(); }}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Novo Usuário
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Novo Usuário</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleCreateUsuario} className="space-y-4">
                      <div className="space-y-2">
                        <Label>Nome *</Label>
                        <Input value={usuarioForm.nome} onChange={(e) => setUsuarioForm({...usuarioForm, nome: e.target.value})} required />
                      </div>
                      <div className="space-y-2">
                        <Label>Email *</Label>
                        <Input type="email" value={usuarioForm.email} onChange={(e) => setUsuarioForm({...usuarioForm, email: e.target.value})} required />
                      </div>
                      <div className="space-y-2">
                        <Label>Senha *</Label>
                        <Input type="password" value={usuarioForm.senha} onChange={(e) => setUsuarioForm({...usuarioForm, senha: e.target.value})} required />
                      </div>
                      <div className="space-y-2">
                        <Label>Nível de Permissão *</Label>
                        <Select value={usuarioForm.nivel_permissao} onValueChange={(value) => setUsuarioForm({...usuarioForm, nivel_permissao: value})} required>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="operador">Operador</SelectItem>
                            <SelectItem value="gestor">Gestor</SelectItem>
                            <SelectItem value="administrador">Administrador</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex justify-end space-x-2">
                        <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); resetForms(); }}>Cancelar</Button>
                        <Button type="submit">Criar</Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nome</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Nível de Permissão</TableHead>
                        <TableHead>Data de Cadastro</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {usuarios.map(usuario => (
                        <TableRow key={usuario.id}>
                          <TableCell className="font-medium">{usuario.nome}</TableCell>
                          <TableCell>{usuario.email}</TableCell>
                          <TableCell>
                            <Badge variant={
                              usuario.nivel_permissao === 'administrador' ? 'default' :
                              usuario.nivel_permissao === 'gestor' ? 'secondary' : 'outline'
                            }>
                              {usuario.nivel_permissao}
                            </Badge>
                          </TableCell>
                          <TableCell>{new Date(usuario.created_at).toLocaleDateString('pt-BR')}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end space-x-2">
                              <Dialog open={isDialogOpen && editingItem === usuario.id} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) { setEditingItem(null); resetForms(); } }}>
                                <DialogTrigger asChild>
                                  <Button variant="outline" size="icon" onClick={() => openEditDialog(usuario, 'usuario')}>
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Editar Usuário</DialogTitle>
                                  </DialogHeader>
                                  <form onSubmit={handleUpdateUsuario} className="space-y-4">
                                    <div className="space-y-2">
                                      <Label>Nome *</Label>
                                      <Input value={usuarioForm.nome} onChange={(e) => setUsuarioForm({...usuarioForm, nome: e.target.value})} required />
                                    </div>
                                    <div className="space-y-2">
                                      <Label>Email *</Label>
                                      <Input type="email" value={usuarioForm.email} onChange={(e) => setUsuarioForm({...usuarioForm, email: e.target.value})} required />
                                    </div>
                                    <div className="space-y-2">
                                      <Label>Nova Senha (deixe vazio para não alterar)</Label>
                                      <Input type="password" value={usuarioForm.senha} onChange={(e) => setUsuarioForm({...usuarioForm, senha: e.target.value})} />
                                    </div>
                                    <div className="space-y-2">
                                      <Label>Nível de Permissão *</Label>
                                      <Select value={usuarioForm.nivel_permissao} onValueChange={(value) => setUsuarioForm({...usuarioForm, nivel_permissao: value})} required>
                                        <SelectTrigger>
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="operador">Operador</SelectItem>
                                          <SelectItem value="gestor">Gestor</SelectItem>
                                          <SelectItem value="administrador">Administrador</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <div className="flex justify-end space-x-2">
                                      <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); setEditingItem(null); resetForms(); }}>Cancelar</Button>
                                      <Button type="submit">Salvar</Button>
                                    </div>
                                  </form>
                                </DialogContent>
                              </Dialog>
                              {usuario.id !== user?.id && (
                                <Button variant="outline" size="icon" onClick={() => handleDeleteUsuario(usuario.id)}>
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
}
