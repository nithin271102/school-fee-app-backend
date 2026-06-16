const express = require('express');
const router = express.Router();

const admin =
require('../config/firebase');

const db =
require('../config/db');

/*
====================================
FIREBASE PUSH NOTIFICATION
====================================
*/

router.post(
  '/send-notification',
  async (req, res) => {

    try {

      const {
        token,
        title,
        body
      } = req.body;

      const message = {

        token,

        notification: {
          title,
          body
        }

      };

      const response =
        await admin
          .messaging()
          .send(message);

      res.json({
        success: true,
        message:
          'Notification Sent Successfully',
        response
      });

    } catch (error) {

      console.log(error);

      res.status(500).json({
        success: false,
        error: error.message
      });

    }

  }
);

/*
====================================
FEE REMINDER
====================================
*/

router.post(
  '/send-fee-reminder',
  (req, res) => {

    const {
      parent_id,
      student_name,
      pending_fee
    } = req.body;

    const sql = `
      INSERT INTO notifications
      (
        parent_id,
        title,
        message
      )
      VALUES
      (
        ?,
        ?,
        ?
      )
    `;

    db.query(
      sql,
      [
        parent_id,
        'Fee Reminder',
        `${student_name} has pending fee of ₹${pending_fee}`
      ],
      (err) => {

        if (err) {

          console.log(err);

          return res.status(500).json({
            success: false,
            message: 'Database Error'
          });

        }

        res.json({
          success: true,
          message:
            'Fee Reminder Sent Successfully'
        });

      }
    );

  }
);

module.exports = router;