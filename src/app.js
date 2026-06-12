const express = require('express');
const config = require('./config');
const morgan = require('morgan')
const userRoutes = require('./modules/users/routes');
const { handleError } = require('./middleware/errorHandler');
const authRoutes = require('./modules/auth/routes');
const auditRoutes = require('./modules/audit/routes');

const app = express();

//middleware
app.use(morgan('dev'))

//body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


//settings
app.set('port', config.app.port);

//routes
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/audit", auditRoutes);
app.use(handleError);
module.exports = app;
