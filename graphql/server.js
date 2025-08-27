const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@apollo/server/express4');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const typeDefs = require('./schema');
const resolvers = require('./resolvers');

// Authentication middleware for GraphQL
const authenticateGraphQL = async (req) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return null;
        }

        const token = authHeader.split(' ')[1];
        if (!token) {
            return null;
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRETE_TOKEN);
        const user = await User.findById(decoded.userId);
        
        return user;
    } catch (error) {
        console.error('GraphQL authentication error:', error);
        return null;
    }
};

// Create Apollo Server
const createApolloServer = () => {
    return new ApolloServer({
        typeDefs,
        resolvers,
        formatError: (error) => {
            console.error('GraphQL Error:', error);
            
            // Return user-friendly error messages
            if (error.message.includes('Authentication required')) {
                return {
                    message: 'Authentication required. Please login.',
                    code: 'UNAUTHENTICATED'
                };
            }
            
            if (error.message.includes('Admin access required')) {
                return {
                    message: 'Admin access required. Insufficient permissions.',
                    code: 'FORBIDDEN'
                };
            }
            
            if (error.message.includes('not found')) {
                return {
                    message: error.message,
                    code: 'NOT_FOUND'
                };
            }
            
            return {
                message: error.message,
                code: 'INTERNAL_SERVER_ERROR'
            };
        },
        context: async ({ req }) => {
            const user = await authenticateGraphQL(req);
            return { user };
        },
        introspection: true, // Enable GraphQL Playground
        plugins: [
            // Basic logging plugin
            {
                requestDidStart: async () => ({
                    willSendResponse: async ({ response }) => {
                        console.log(`GraphQL Query: ${response.body.singleResult?.data ? 'SUCCESS' : 'ERROR'}`);
                    }
                })
            }
        ]
    });
};

// Setup GraphQL middleware
const setupGraphQL = async (app) => {
    const server = createApolloServer();
    
    await server.start();
    
    app.use('/graphql', 
        expressMiddleware(server, {
            context: async ({ req }) => {
                const user = await authenticateGraphQL(req);
                return { user };
            }
        })
    );
    
    console.log('🚀 GraphQL server ready at /graphql');
    return server;
};

module.exports = { setupGraphQL };
