/**
 * Script para inicializar o banco de dados MongoDB
 * Cria o usuário administrador padrão
 * 
 * Execute com: node scripts/init-db.js
 */

import { MongoClient } from 'mongodb';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'estoque_db';

async function initializeDatabase() {
  let client;
  
  try {
    console.log('🔄 Conectando ao MongoDB...');
    client = new MongoClient(MONGO_URL);
    await client.connect();
    console.log('✅ Conectado ao MongoDB!');

    const db = client.db(DB_NAME);

    // Criar collections se não existirem
    console.log('\n📦 Criando collections...');
    const collections = ['usuarios', 'produtos', 'fornecedores', 'clientes', 'movimentacoes'];
    
    for (const collectionName of collections) {
      const exists = await db.listCollections({ name: collectionName }).hasNext();
      if (!exists) {
        await db.createCollection(collectionName);
        console.log(`  ✅ Collection '${collectionName}' criada`);
      } else {
        console.log(`  ⏭️  Collection '${collectionName}' já existe`);
      }
    }

    // Criar índices
    console.log('\n🔍 Criando índices...');
    
    await db.collection('usuarios').createIndex({ email: 1 }, { unique: true });
    console.log('  ✅ Índice único em usuarios.email criado');
    
    await db.collection('produtos').createIndex({ categoria: 1 });
    await db.collection('produtos').createIndex({ quantidade: 1 });
    await db.collection('produtos').createIndex({ nome: 1 });
    console.log('  ✅ Índices em produtos criados');
    
    await db.collection('movimentacoes').createIndex({ produto_id: 1 });
    await db.collection('movimentacoes').createIndex({ usuario_id: 1 });
    await db.collection('movimentacoes').createIndex({ data: -1 });
    console.log('  ✅ Índices em movimentacoes criados');
    
    await db.collection('fornecedores').createIndex({ email: 1 });
    console.log('  ✅ Índices em fornecedores criados');
    
    await db.collection('clientes').createIndex({ email: 1 });
    await db.collection('clientes').createIndex({ cpf: 1 }, { sparse: true });
    await db.collection('clientes').createIndex({ cnpj: 1 }, { sparse: true });
    console.log('  ✅ Índices em clientes criados');

    // Criar usuário administrador padrão
    console.log('\n👤 Criando usuário administrador...');
    const adminEmail = 'admin@estoque.com';
    const existingAdmin = await db.collection('usuarios').findOne({ email: adminEmail });
    
    if (!existingAdmin) {
      const senha_hash = await bcrypt.hash('admin123', 10);
      const adminUser = {
        _id: uuidv4(),
        nome: 'Administrador',
        email: adminEmail,
        senha_hash,
        nivel_permissao: 'administrador',
        created_at: new Date(),
        updated_at: new Date()
      };
      
      await db.collection('usuarios').insertOne(adminUser);
      console.log('  ✅ Usuário administrador criado com sucesso!');
      console.log('  📧 Email: admin@estoque.com');
      console.log('  🔑 Senha: admin123');
    } else {
      console.log('  ⏭️  Usuário administrador já existe');
    }

    console.log('\n✅ Banco de dados inicializado com sucesso!');
    console.log('\n📊 Informações do banco:');
    console.log(`  - URL: ${MONGO_URL}`);
    console.log(`  - Database: ${DB_NAME}`);
    console.log(`  - Collections: ${collections.join(', ')}`);

  } catch (error) {
    console.error('\n❌ Erro ao inicializar banco de dados:', error);
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
      console.log('\n🔌 Conexão fechada');
    }
  }
}

// Executar inicialização
initializeDatabase();
