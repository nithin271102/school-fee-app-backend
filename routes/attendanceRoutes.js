const express = require('express');
const router = express.Router();

const db = require('../config/db');

/*
====================================
GET STUDENTS BY CLASS & SECTION
====================================
*/

router.get(
  '/attendance/:class_name/:section_name',
  (req, res) => {

    const { class_name, section_name } = req.params;

    const sql = `
      SELECT
        id,
        student_name,
        class_name,
        section_name,
        parent_id
      FROM students
      WHERE class_name = ?
      AND section_name = ?
      ORDER BY student_name
    `;

    db.query(
      sql,
      [class_name, section_name],
      (err, result) => {

        if (err) {

          console.log(err);

          return res.status(500).json({
            success: false,
            message: 'Database Error'
          });

        }

        res.json(result);

      }
    );

  }
);

/*
====================================
SAVE ATTENDANCE
====================================
*/

router.post('/attendance', (req, res) => {

  const attendanceData = req.body;

  if (!attendanceData || attendanceData.length === 0) {

    return res.status(400).json({
      success: false,
      message: 'No Attendance Data'
    });

  }

  const values = attendanceData.map(
    item => [
      item.student_id,
      item.attendance_date,
      item.status
    ]
  );

  const insertSql = `
    INSERT INTO attendance
    (
      student_id,
      attendance_date,
      status
    )
    VALUES ?
  `;

  db.query(
    insertSql,
    [values],
    (insertErr) => {

      if (insertErr) {

        console.log(insertErr);

        return res.status(500).json({
          success: false,
          message: 'Database Error'
        });

      }

      attendanceData.forEach((item) => {

        if (item.status === 'Absent') {

          const studentSql = `
            SELECT
              s.student_name,
              p.id AS parent_id
            FROM students s
            JOIN parents p
              ON s.parent_id = p.id
            WHERE s.id = ?
          `;

          db.query(
            studentSql,
            [item.student_id],
            (err, result) => {

              if (err) {

                console.log(err);
                return;

              }

              if (result.length === 0) {
                return;
              }

              const parentId =
                result[0].parent_id;

              const studentName =
                result[0].student_name;

              const notificationSql = `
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
                notificationSql,
                [
                  parentId,
                  'Attendance Alert',
                  `${studentName} was absent today`
                ],
                (notificationErr) => {

                  if (notificationErr) {
                    console.log(notificationErr);
                  }

                }
              );

            }
          );

        }

      });

      return res.json({
        success: true,
        message:
          'Attendance Saved Successfully'
      });

    }
  );

});

/*
====================================
VIEW ATTENDANCE
====================================
*/

router.get('/attendance', (req, res) => {

  const sql = `
    SELECT
      a.id,
      a.student_id,
      s.student_name,
      s.class_name,
      s.section_name,
      a.attendance_date,
      a.status
    FROM attendance a
    JOIN students s
      ON a.student_id = s.id
    ORDER BY
      a.attendance_date DESC,
      s.student_name ASC
  `;

  db.query(
    sql,
    (err, result) => {

      if (err) {

        console.log(err);

        return res.status(500).json({
          success: false,
          message: 'Database Error'
        });

      }

      res.json(result);

    }
  );

});

/*
====================================
ABSENT STUDENTS BY DATE
====================================
*/

router.get(
  '/absent-students/:date',
  (req, res) => {

    const { date } = req.params;

    const sql = `
      SELECT
        a.student_id,
        s.student_name,
        s.class_name,
        s.section_name,
        p.parent_name,
        p.mobile
      FROM attendance a
      JOIN students s
        ON a.student_id = s.id
      JOIN parents p
        ON s.parent_id = p.id
      WHERE a.attendance_date = ?
      AND a.status = 'Absent'
      ORDER BY s.student_name
    `;

    db.query(
      sql,
      [date],
      (err, result) => {

        if (err) {

          console.log(err);

          return res.status(500).json({
            success: false,
            message: 'Database Error'
          });

        }

        res.json(result);

      }
    );

  }
);

/*
====================================
APP NOTIFICATIONS ENABLED
====================================
*/

router.post(
  '/send-absent-sms',
  (req, res) => {

    res.json({
      success: true,
      message:
        'SMS Disabled. App Notifications Enabled.'
    });

  }
);

/*
====================================
PARENT ATTENDANCE
====================================
*/

router.get(
  '/parent-attendance/:parentId',
  (req, res) => {

    const parentId =
      req.params.parentId;

    const sql = `
      SELECT
        s.student_name,
        a.attendance_date,
        a.status
      FROM attendance a
      INNER JOIN students s
        ON a.student_id = s.id
      WHERE s.parent_id = ?
      ORDER BY
        a.attendance_date DESC
    `;

    db.query(
      sql,
      [parentId],
      (err, result) => {

        if (err) {

          console.log(err);

          return res.status(500).json({
            success: false,
            message: 'Database Error'
          });

        }

        res.json(result);

      }
    );

  }
);

module.exports = router;