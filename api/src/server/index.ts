import 'reflect-metadata';
import express from 'express';
import { ApolloServer } from 'apollo-server-express';
import { buildSchema } from 'type-graphql';
import { connect } from 'mongoose';
import dotenv from 'dotenv';

import { UserResolver } from '../resolvers/user.resolver';
import { AuthResolver } from '../resolvers/auth.resolver';
import { PaymentResolver } from '../resolvers/payment.resolver';
import { Context } from '../types/context';
import { authChecker } from '../middleware/authChecker';
import { verifyJWT } from '../utils/jwt';
import { handleStripeWebhook } from '../handlers/stripe-webhook.handler';

dotenv.config();

const main = async () => {
  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mongapp';
    await connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    // Create Express app
    const app = express();

    // Stripe webhook endpoint (before body parsing middleware)
    app.post('/webhook/stripe', express.raw({ type: 'application/json' }), handleStripeWebhook);

    // Build GraphQL schema
    const schema = await buildSchema({
      resolvers: [UserResolver, AuthResolver, PaymentResolver],
      authChecker,
      validate: { forbidUnknownValues: false },
    });

    // Create Apollo Server
    const server = new ApolloServer({
      schema,
      context: ({ req, res }): Context => {
        const token = req.headers.authorization?.replace('Bearer ', '');
        let user = null;
        
        if (token) {
          try {
            user = verifyJWT(token);
          } catch (error) {
            // Invalid token, user remains null
          }
        }

        return {
          req,
          res,
          user,
        };
      },
    });

    await server.start();
    server.applyMiddleware({ app: app as any, cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true,
    }});

    const PORT = process.env.PORT || 4000;
    
    app.listen(PORT, () => {
      console.log(`🚀 Server ready at http://localhost:${PORT}${server.graphqlPath}`);
    });
  } catch (error) {
    console.error('❌ Error starting server:', error);
    process.exit(1);
  }
};

main();