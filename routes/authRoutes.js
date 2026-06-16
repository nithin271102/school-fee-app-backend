require('dotenv').config();

const express = require('express');
const router = express.Router();
const twilio = require('twilio');

const db = require('../config/db');

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

/*
====================================
SEND OTP
====================================
*/

router.post('/send-otp', async (req, res) => {

  try {

    const { mobile } = req.body;

    if (!mobile) {
      return res.status(400).json({
        success: false,
        message: 'Mobile Number Required'
      });
    }

    console.log('Sending OTP To:', mobile);
    console.log('VERIFY SID:', process.env.TWILIO_VERIFY_SERVICE_SID);

    const verification = await client.verify.v2
      .services(process.env.TWILIO_VERIFY_SERVICE_SID)
      .verifications.create({
        to: `+91${mobile}`,
        channel: 'sms'
      });

    console.log('OTP SENT:', verification.sid);

    return res.json({
      success: true,
      message: 'OTP Sent Successfully'
    });

  } catch (err) {

    console.log('SEND OTP ERROR');
    console.log(err);

    return res.status(500).json({
      success: false,
      message: err.message
    });

  }

});

/*
====================================
VERIFY OTP
====================================
*/

router.post('/verify-otp', async (req, res) => {

  try {

    const { mobile, otp } = req.body;

    console.log('VERIFYING OTP');
    console.log('Mobile:', mobile);
    console.log('OTP:', otp);
    console.log('VERIFY SID:', process.env.TWILIO_VERIFY_SERVICE_SID);

    const verificationCheck = await client.verify.v2
      .services(process.env.TWILIO_VERIFY_SERVICE_SID)
      .verificationChecks.create({
        to: `+91${mobile}`,
        code: otp
      });

    console.log('VERIFY STATUS:', verificationCheck.status);

    if (verificationCheck.status === 'approved') {

      return res.json({
        success: true,
        message: 'Login Successful'
      });

    }

    return res.json({
      success: false,
      message: 'Invalid OTP'
    });

  } catch (err) {

    console.log('VERIFY ERROR');
    console.log(err);

    return res.status(500).json({
      success: false,
      message: err.message
    });

  }

});

/*
====================================
ADMIN LOGIN
====================================
*/

router.post('/admin-login', (req, res) => {

  const { username, password } = req.body;

  const sql = `
    SELECT *
    FROM admins
    WHERE username = ?
    AND password = ?
  `;

  db.query(
    sql,
    [username, password],
    (err, result) => {

      if (err) {

        console.log(err);

        return res.status(500).json({
          success: false,
          message: 'Database Error'
        });

      }

      if (result.length === 0) {

        return res.json({
          success: false,
          message: 'Invalid Credentials'
        });

      }

      return res.json({
        success: true,
        message: 'Login Successful'
      });

    }
  );

});

module.exports = router;