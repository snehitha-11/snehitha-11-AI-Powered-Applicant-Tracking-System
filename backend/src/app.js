/**
 * Express Application Setup
 * Configures middleware, routes, and error handling
 */
const express = require('express');
const cors = require('cors');
const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

// ─── CORS Configuration ───
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
}));

// ─── Body Parsing ───
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Static Files (uploaded resumes) ───
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// ─── Swagger API Documentation ───
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Resume Intelligence Platform API',
      version: '1.0.0',
      description: 'AI-powered Resume Intelligence & Job Matching Platform API',
    },
    servers: [{ url: 'http://localhost:5000' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ─── Health Check ───
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Welcome Route ───
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to the Resume Intelligence Platform API',
    status: 'Running',
    docs: '/api-docs',
    health: '/api/health'
  });
});

// ─── API Routes ───
app.use('/api/auth', require('./routes/auth'));
app.use('/api/jobs', require('./routes/jobs'));
app.use('/api/resumes', require('./routes/resumes'));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/admin', require('./routes/admin'));

// ─── 404 Handler ───
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ─── Global Error Handler ───
app.use(errorHandler);

module.exports = app;
