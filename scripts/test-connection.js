/**
 * Script rápido para testar conexão MongoDB
 * Execute com: node scripts/test-connection.js
 */

import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'estoque_db';

async function testConnection() {
  console.log('🔍 Testando conexão MongoDB...\n');
  console.log(`📍 URL: ${MONGO_URL}`);
  console.log(`📁 Database: ${DB_NAME}\n`);

  let client;
  
  try {
    console.log('⏳ Conectando...');
    client = new MongoClient(MONGO_URL, {
      serverSelectionTimeoutMS: 5000,
    });
    
    await client.connect();
    console.log('✅ Conectado com sucesso!\n');

    const db = client.db(DB_NAME);
    
    // Listar collections
    console.log('📦 Collections encontradas:');
    const collections = await db.listCollections().toArray();
    
    if (collections.length === 0) {
      console.log('  ⚠️  Nenhuma collection encontrada');
      console.log('  💡 Execute: yarn init-db\n');
    } else {
      for (const collection of collections) {
        const count = await db.collection(collection.name).countDocuments();
        console.log(`  ✅ ${collection.name} (${count} documentos)`);
      }
    }

    // Verificar usuário admin
    console.log('\n👤 Verificando usuário administrador:');
    const admin = await db.collection('usuarios').findOne({ 
      email: 'admin@estoque.com' 
    });
    
    if (admin) {
      console.log('  ✅ Usuário administrador encontrado');
      console.log('  📧 Email: admin@estoque.com');
      console.log('  🔑 Senha: admin123');
    } else {
      console.log('  ⚠️  Usuário administrador não encontrado');
      console.log('  💡 Execute: yarn init-db');
    }

    // Verificar índices
    console.log('\n🔍 Verificando índices:');
    const indexes = await db.collection('usuarios').indexes();
    console.log(`  ✅ ${indexes.length} índices encontrados em 'usuarios'`);

    console.log('\n✨ Teste concluído com sucesso!');
    console.log('🚀 Você pode executar: yarn dev\n');

  } catch (error) {
    console.error('\n❌ Erro ao conectar:\n');
    
    if (error.message.includes('ECONNREFUSED')) {
      console.error('  ❌ Conexão recusada!');
      console.error('  💡 Verifique se o MongoDB está rodando');
      console.error('  💡 Ou configure MongoDB Atlas no .env\n');
    } else if (error.message.includes('Authentication failed')) {
      console.error('  ❌ Autenticação falhou!');
      console.error('  💡 Verifique usuário e senha na MONGO_URL\n');
    } else {
      console.error(`  ${error.message}\n`);
    }
    
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
      console.log('🔌 Conexão fechada\n');
    }
  }
}

testConnection();
