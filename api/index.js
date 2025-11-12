// Vercel Serverless Function Entry Point
require('dotenv').config();
const app = require('../backend/src/server');

module.exports = app;
