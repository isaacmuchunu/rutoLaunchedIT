const swaggerJsdoc = require('swagger-jsdoc');
const config = require('./index');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Promise Tracker API',
      version: '1.0.0',
      description: 'API for tracking political promises',
      contact: {
        name: 'API Support',
        email: 'support@rutolaunchedit.com',
      },
    },
    servers: [
      {
        url: `http://localhost:${config.PORT}/api`,
        description: 'Development server',
      },
      {
        url: `${config.FRONTEND_URL}/api`,
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'token',
        },
        csrfAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'x-csrf-token',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            username: { type: 'string' },
            email: { type: 'string', format: 'email' },
            role: { type: 'string', enum: ['visitor', 'admin'] },
            profile: {
              type: 'object',
              properties: {
                firstName: { type: 'string' },
                lastName: { type: 'string' },
                bio: { type: 'string' },
              },
            },
            reputation: { type: 'number' },
            verified: { type: 'boolean' },
            isActive: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Promise: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            title: { type: 'string' },
            description: { type: 'string' },
            category: {
              type: 'string',
              enum: ['economy', 'health', 'education', 'security', 'infrastructure', 'environment', 'social', 'international'],
            },
            status: {
              type: 'string',
              enum: ['pending', 'in-progress', 'fulfilled', 'partially-fulfilled', 'broken', 'cancelled'],
            },
            priority: { type: 'string', enum: ['high', 'medium', 'low'] },
            dateMade: { type: 'string', format: 'date' },
            deadline: { type: 'string', format: 'date' },
            verificationScore: { type: 'number', minimum: 0, maximum: 100 },
            verificationStatus: { type: 'string', enum: ['unverified', 'verified', 'disputed'] },
            createdBy: { $ref: '#/components/schemas/User' },
            votes: {
              type: 'object',
              properties: {
                fulfilled: { type: 'number' },
                broken: { type: 'number' },
                uncertain: { type: 'number' },
              },
            },
            evidence: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: { type: 'string', enum: ['document', 'image', 'video', 'link'] },
                  url: { type: 'string', format: 'uri' },
                  description: { type: 'string' },
                  date: { type: 'string', format: 'date-time' },
                },
              },
            },
            viewCount: { type: 'number' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: { type: 'string' },
            details: {
              type: 'array',
              items: { type: 'object' },
            },
          },
        },
        Success: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: { type: 'object' },
          },
        },
      },
    },
    security: [
      { bearerAuth: [] },
      { cookieAuth: [] },
      { csrfAuth: [] },
    ],
  },
  apis: ['./routes/*.js', './controllers/*.js'], // Paths to files containing OpenAPI definitions
};

const specs = swaggerJsdoc(options);

module.exports = specs;