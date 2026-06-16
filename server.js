require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

/*
====================================
ROUTES
====================================
*/

const studentRoutes = require('./routes/studentRoutes');
const authRoutes = require('./routes/authRoutes');
const parentRoutes = require('./routes/parentRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const smsRoutes = require('./routes/smsRoutes');
const notificationRoutes =
require('./routes/notificationRoutes');

const app = express();

/*
====================================
MIDDLEWARE
====================================
*/

app.use(cors());

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true
  })
);

/*
====================================
API ROUTES
====================================
*/

app.use('/api', studentRoutes);

app.use('/api', authRoutes);

app.use('/api', parentRoutes);

app.use('/api', attendanceRoutes);

app.use('/api', smsRoutes);

app.use('/api', notificationRoutes);

/*
====================================
TEST ROUTES
====================================
*/

app.get('/api/debug', (req, res) => {

  res.json({
    success: true,
    message: 'API Working'
  });

});

app.get('/hello', (req, res) => {

  res.send('Hello Working');

});

/*
====================================
ROOT
====================================
*/

app.get('/', (req, res) => {

  res.json({
    success: true,
    message: 'School ERP Backend Running'
  });

});

/*
====================================
SERVER START
====================================
*/