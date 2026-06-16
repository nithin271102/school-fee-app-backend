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

  res.sendFile(
    path.join(
      __dirname,
      '../admin-panel/build',
      'index.html'
    )
  );

});

/*
====================================
REACT BUILD
====================================
*/

const buildPath = path.join(
  __dirname,
  '../admin-panel/build'
);

app.use(express.static(buildPath));

/*
====================================
REACT FALLBACK
====================================
*/

app.use((req, res) => {

  res.sendFile(
    path.join(
      buildPath,
      'index.html'
    )
  );

});

/*
====================================
SERVER START
====================================
*/

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {

  console.log('================================');
  console.log(`Server Running On Port ${PORT}`);
  console.log('================================');

});