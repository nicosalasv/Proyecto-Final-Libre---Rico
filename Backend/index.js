require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@apollo/server/express4');
const { ApolloServerPluginDrainHttpServer } = require('@apollo/server/plugin/drainHttpServer');
const connectDB = require('./config/db');

// Importar esquema y resolvers
const typeDefs = require('./graphql/typeDefs');
const resolvers = require('./graphql/resolvers');

const app = express();
const httpServer = http.createServer(app);

// Conectar a la Base de Datos
connectDB();

const startServer = async () => {
  // Configurar Apollo Server
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
    // (Aquí es donde manejarías el 'context' para la autenticación)
    // context: ({ req }) => {
    //   const token = req.headers.authorization || '';
    //   // ... lógica para verificar el token y obtener el
    //   return { userId, role };
    // }
  });

  await server.start();

  // Aplicar middleware de Apollo (y otros)
  app.use(
    '/graphql', // La ruta donde vivirá tu API
    cors(),
    express.json(),
    expressMiddleware(server, {
      context: async ({ req }) => ({ token: req.headers.token }),
    }),
  );

  const PORT = process.env.PORT || 4000;
  await new Promise((resolve) => httpServer.listen({ port: PORT }, resolve));
  console.log(`🚀 Servidor listo en http://localhost:${PORT}/graphql`);
};

startServer();