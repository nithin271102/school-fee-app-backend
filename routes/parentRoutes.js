const express = require('express');
const router = express.Router();

const db = require('../config/db');

console.log('Parent Routes Loaded');

/*
=====================================
TEST ROUTE
=====================================
*/

router.get('/parent-test', (req, res) => {
    res.send('Parent Routes Working');
});

/*
=====================================
GET ALL PARENTS
=====================================
*/

router.get('/parents', (req, res) => {

    const sql = `
        SELECT *
        FROM parents
        ORDER BY id DESC
    `;

    db.query(sql, (err, result) => {

        if (err) {
            console.log(err);
            return res.status(500).json({
                success: false,
                message: 'Database Error'
            });
        }

        res.json(result);

    });

});

/*
=====================================
ADD PARENT
=====================================
*/

router.post('/parent', (req, res) => {

    const { parent_name, mobile } = req.body;

    if (!parent_name || !mobile) {

        return res.status(400).json({
            success: false,
            message: 'Parent Name and Mobile Required'
        });

    }

    const defaultPassword = '123456';

    const sql = `
        INSERT INTO parents
        (
            parent_name,
            mobile,
            password
        )
        VALUES (?, ?, ?)
    `;

    db.query(
        sql,
        [
            parent_name,
            mobile,
            defaultPassword
        ],
        (err, result) => {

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
                    'Parent Added Successfully',
                defaultPassword:
                    '123456'
            });

        }
    );

});

/*
=====================================
UPDATE PARENT
=====================================
*/

router.put('/parents/:id', (req, res) => {

    const { id } = req.params;
    const { parent_name, mobile } = req.body;

    const sql = `
        UPDATE parents
        SET
            parent_name = ?,
            mobile = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [parent_name, mobile, id],
        (err, result) => {

            if (err) {

                console.log(err);

                return res.status(500).json({
                    success: false,
                    message: 'Database Error'
                });

            }

            res.json({
                success: true,
                message: 'Parent Updated Successfully'
            });

        }
    );

});

/*
=====================================
DELETE PARENT
=====================================
*/

router.delete('/parents/:id', (req, res) => {

    const { id } = req.params;

    const sql = `
        DELETE FROM parents
        WHERE id = ?
    `;

    db.query(
        sql,
        [id],
        (err, result) => {

            if (err) {

                console.log(err);

                return res.status(500).json({
                    success: false,
                    message: 'Database Error'
                });

            }

            res.json({
                success: true,
                message: 'Parent Deleted Successfully'
            });

        }
    );

});

/*
=====================================
DASHBOARD DATA
=====================================
*/

router.get('/dashboard', (req, res) => {

    const sql = `
        SELECT
        (
            SELECT COUNT(*)
            FROM students
        ) AS total_students,

        (
            SELECT COUNT(*)
            FROM parents
        ) AS total_parents,

        (
            SELECT IFNULL(SUM(paid_fee),0)
            FROM fees
        ) AS collected_fees,

        (
            SELECT IFNULL(
                SUM(total_fee - paid_fee),
                0
            )
            FROM fees
        ) AS pending_fees
    `;

    db.query(sql, (err, result) => {

        if (err) {

            console.log(err);

            return res.status(500).json({
                success: false
            });

        }

        res.json(result[0]);

    });

});

/*
=====================================
PARENT LOGIN
=====================================
*/

router.post('/parent-login', (req, res) => {

  const { mobile, password } = req.body;

  const sql = `
    SELECT *
    FROM parents
    WHERE mobile = ?
    AND password = ?
  `;

  db.query(
    sql,
    [mobile, password],
    (err, result) => {

      if (err) {
        return res.status(500).json({
          success: false,
          message: err.message
        });
      }

      if (result.length === 0) {
        return res.json({
          success: false,
          message: 'Invalid Mobile or Password'
        });
      }

      res.json({
        success: true,
        parent: result[0]
      });

    }
  );

});

/*
=====================================
PARENT CHILDREN
=====================================
*/

router.get('/parent/:mobile', (req, res) => {

    const mobile = req.params.mobile;

    const sql = `
        SELECT
            p.parent_name,
            p.mobile,
            s.id,
            s.student_name,
            s.class_name,
            s.section_name

        FROM parents p

        INNER JOIN students s
        ON p.id = s.parent_id

        WHERE p.mobile = ?
    `;

    db.query(
        sql,
        [mobile],
        (err, result) => {
        
            if (err) {
             console.log('LOGIN ERROR:', err);

                return res.status(500).json({
                    success: false,
                    message: err.message
                });
             }

            res.json(result);

        }
    );

});

/*
=====================================
PARENT FEES
=====================================
*/

router.get('/parent-fees/:mobile', (req, res) => {

    const mobile = req.params.mobile;

    const sql = `
        SELECT
            students.student_name,
            fees.total_fee,
            fees.paid_fee,
            (
                fees.total_fee -
                fees.paid_fee
            ) AS pending_fee,
            fees.due_date

        FROM parents

        INNER JOIN students
        ON parents.id = students.parent_id

        INNER JOIN fees
        ON students.id = fees.student_id

        WHERE parents.mobile = ?
    `;

    db.query(
        sql,
        [mobile],
        (err, result) => {

            if (err) {

                console.log(err);

                return res.status(500).json({
                    success: false
                });

            }

            res.json(result);

        }
    );

});

/*
=====================================
REPORT
=====================================
*/

router.get('/report', (req, res) => {

    const sql = `
        SELECT

            s.student_name,

            p.parent_name,

            p.mobile,

            f.total_fee,

            f.paid_fee,

            (
                f.total_fee -
                f.paid_fee
            ) AS pending_fee,

            f.due_date

        FROM students s

        INNER JOIN parents p
        ON s.parent_id = p.id

        INNER JOIN fees f
        ON s.id = f.student_id

        ORDER BY s.student_name
    `;

    db.query(sql, (err, result) => {

        if (err) {

            console.log(err);

            return res.status(500).json({
                success: false
            });

        }

        res.json(result);

    });

});

router.post('/parent-login', (req, res) => {

  const { mobile, password } = req.body;

  const sql = `
    SELECT *
    FROM parents
    WHERE mobile = ?
    AND password = ?
  `;

  db.query(
    sql,
    [mobile, password],
    (err, result) => {

      if (err) {
        return res.status(500).json({
          success: false,
          message: err.message
        });
      }

      if (result.length === 0) {
        return res.json({
          success: false,
          message: 'Invalid Mobile or Password'
        });
      }

      res.json({
        success: true,
        parent: result[0]
      });

    }
  );

});

router.get(
  '/parent-dashboard/:parentId',
  (req, res) => {

    const parentId =
      req.params.parentId;

    const sql = `
      SELECT
      s.id,
      s.student_name,
      s.class_name,
      s.section_name,

      f.total_fee,
      f.paid_fee,
      (f.total_fee - f.paid_fee)
      AS pending_fee

      FROM students s

      LEFT JOIN fees f
      ON s.id = f.student_id

      WHERE s.parent_id = ?
    `;

    db.query(
      sql,
      [parentId],
      (err, result) => {

        if (err) {
          return res.status(500).json(err);
        }

        res.json(result);

      }
    );

  }
);

router.get(
  '/notifications/:parentId',
  (req, res) => {

    const parentId =
      req.params.parentId;

    const sql = `
      SELECT *
      FROM notifications
      WHERE parent_id = ?
      ORDER BY created_at DESC
    `;

    db.query(
      sql,
      [parentId],
      (err, result) => {

        if (err) {
          return res
            .status(500)
            .json(err);
        }

        res.json(result);

      }
    );

  }
);

router.post('/parent-login', (req, res) => {

  const { mobile, password } = req.body;

  const sql = `
    SELECT *
    FROM parents
    WHERE mobile = ?
    AND password = ?
  `;

  db.query(
    sql,
    [mobile, password],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      if (result.length === 0) {

        return res.json({
          success: false,
          message: 'Invalid Login'
        });

      }

      res.json({
        success: true,
        parent: result[0]
      });

    }
  );

});

router.post(
  '/change-password',
  (req, res) => {

    const {
      parentId,
      currentPassword,
      newPassword
    } = req.body;

    const sql =
      'SELECT password FROM parents WHERE id=?';

    db.query(
      sql,
      [parentId],
      (err, result) => {

        if (
          result.length === 0
        ) {

          return res.json({
            message:
              'Parent Not Found'
          });

        }

        if (
          result[0].password !==
          currentPassword
        ) {

          return res.json({
            message:
              'Wrong Current Password'
          });

        }

        db.query(
          'UPDATE parents SET password=? WHERE id=?',
          [
            newPassword,
            parentId
          ],
          () => {

            res.json({
              message:
                'Password Updated'
            });

          }
        );

      }
    );

  }
);

module.exports = router;