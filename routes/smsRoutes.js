const express = require('express');
const router = express.Router();
const twilio = require('twilio');
const db = require('../config/db');

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

router.post('/send-absent-sms', async (req, res) => {

  const today = new Date()
    .toISOString()
    .split('T')[0];

  const sql = `
    SELECT
      s.student_name,
      p.mobile
    FROM attendance a
    JOIN students s
      ON a.student_id = s.id
    JOIN parents p
      ON s.parent_id = p.id
    WHERE a.attendance_date = ?
    AND a.status='Absent'
  `;

  db.query(sql, [today], async (err, result) => {

    if (err) {
      return res.status(500).json({
        success:false
      });
    }

    try {

      for (const row of result) {

        await client.messages.create({
          body:
            `${row.student_name} was absent today from Kalyan School.`,
          from:
            process.env.TWILIO_PHONE_NUMBER,
          to:
            `+91${row.mobile}`
        });

      }

      res.json({
        success:true,
        count: result.length
      });

    } catch(error) {

      console.log(error);

      res.status(500).json({
        success:false
      });

    }

  });

});

router.post('/send-fee-reminder', async (req, res) => {

  const {
    parent_id,
    student_name,
    pending_fee,
    due_date
  } = req.body;

  const sql =
    `SELECT mobile
     FROM parents
     WHERE id = ?`;

  db.query(sql, [parent_id], async (err, result) => {

    if (err) {
      return res.status(500).json({
        success: false
      });
    }

    if (result.length === 0) {

      return res.status(404).json({
        success: false,
        message: 'Parent not found'
      });

    }

    const mobile =
      result[0].mobile;

    try {

      await client.messages.create({

        body:
`Dear Parent,

Student: ${student_name}

Pending Fee: ₹${pending_fee}

Due Date: ${due_date}

Please clear the fee before the due date.

Regards,
Kalyan School`,

        from:
          process.env.TWILIO_PHONE_NUMBER,

        to:
          `+91${mobile}`

      });

      res.json({

        success: true,

        message:
          'Fee Reminder Sent Successfully'

      });

    } catch(error) {

      console.log(error);

      res.status(500).json({

        success: false,

        message:
          'SMS Sending Failed'

      });

    }

  });

});

module.exports = router;