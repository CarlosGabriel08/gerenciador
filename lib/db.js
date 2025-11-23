import { MongoClient } from 'mongodb';
import { v4 as uuidv4 } from 'uuid';

let client;
let db;

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'estoque_db';

export async function connectDB() {
  if (db) {
    return db;
  }

  try {
    client = new MongoClient(MONGO_URL, {
      maxPoolSize: 20,
      minPoolSize: 5,
      serverSelectionTimeoutMS: 5000,
    });

    await client.connect();
    db = client.db(DB_NAME);
    
    console.log('✅ Conectado ao MongoDB com sucesso!');
    
    // Criar índices
    await createIndexes();
    
    return db;
  } catch (error) {
    console.error('❌ Erro ao conectar ao MongoDB:', error);
    throw error;
  }
}

async function createIndexes() {
  try {
    const db = await connectDB();
    
    // Índices para usuarios
    await db.collection('usuarios').createIndex({ email: 1 }, { unique: true });
    
    // Índices para produtos
    await db.collection('produtos').createIndex({ categoria: 1 });
    await db.collection('produtos').createIndex({ quantidade: 1 });
    await db.collection('produtos').createIndex({ nome: 1 });
    
    // Índices para movimentacoes
    await db.collection('movimentacoes').createIndex({ produto_id: 1 });
    await db.collection('movimentacoes').createIndex({ usuario_id: 1 });
    await db.collection('movimentacoes').createIndex({ data: -1 });
    
    // Índices para fornecedores
    await db.collection('fornecedores').createIndex({ email: 1 });
    
    // Índices para clientes
    await db.collection('clientes').createIndex({ email: 1 });
    await db.collection('clientes').createIndex({ cpf: 1 }, { sparse: true });
    await db.collection('clientes').createIndex({ cnpj: 1 }, { sparse: true });
    
    console.log('✅ Índices criados com sucesso!');
  } catch (error) {
    console.error('⚠️ Erro ao criar índices:', error.message);
  }
}

// Helper para gerar UUID
export function generateId() {
  return uuidv4();
}

// Helper para pegar a collection
export async function getCollection(collectionName) {
  const database = await connectDB();
  return database.collection(collectionName);
}

// Helper para inserir um documento
export async function insertOne(collectionName, document) {
  const collection = await getCollection(collectionName);
  const doc = {
    _id: generateId(),
    ...document,
    created_at: new Date(),
    updated_at: new Date()
  };
  await collection.insertOne(doc);
  return doc;
}

// Helper para encontrar um documento
export async function findOne(collectionName, filter) {
  const collection = await getCollection(collectionName);
  return await collection.findOne(filter);
}

// Helper para encontrar múltiplos documentos
export async function findMany(collectionName, filter = {}, options = {}) {
  const collection = await getCollection(collectionName);
  return await collection.find(filter, options).toArray();
}

// Helper para atualizar um documento
export async function updateOne(collectionName, filter, update) {
  const collection = await getCollection(collectionName);
  const result = await collection.findOneAndUpdate(
    filter,
    { 
      $set: { 
        ...update, 
        updated_at: new Date() 
      } 
    },
    { returnDocument: 'after' }
  );
  return result.value;
}

// Helper para deletar um documento
export async function deleteOne(collectionName, filter) {
  const collection = await getCollection(collectionName);
  const result = await collection.findOneAndDelete(filter);
  return result.value;
}

// Helper para contar documentos
export async function countDocuments(collectionName, filter = {}) {
  const collection = await getCollection(collectionName);
  return await collection.countDocuments(filter);
}

// Helper para agregação
export async function aggregate(collectionName, pipeline) {
  const collection = await getCollection(collectionName);
  return await collection.aggregate(pipeline).toArray();
}

// Fechar conexão (para cleanup)
export async function closeConnection() {
  if (client) {
    await client.close();
    client = null;
    db = null;
    console.log('✅ Conexão MongoDB fechada');
  }
}
