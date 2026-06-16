const express = require('express');
const router = express.Router();

router.get('/test', (req, res) => {
    res.send('Student Routes Working');
});

const db = require('../config/db');

router.get('/students', (req, res) => {

    const sql = "SELECT * FROM students";

    db.query(sql, (err, result) => {

        if (err) {
            console.log(err);
            res.status(500).send("Database Error");
        } else {
            res.json(result);
        }

    });

});

router.get('/student/:id', (req, res) => {

    const studentId = req.params.id;

    const sql = `
        SELECT
            s.student_name,
            s.class_name,
            s.section_name,
            f.total_fee,
            f.paid_fee,
            (f.total_fee - f.paid_fee) AS pending_fee,
            f.due_date

        FROM students s

        JOIN fees f
        ON s.id = f.student_id

        WHERE s.id = ?
    `;

    db.query(sql, [studentId], (err, result) => {

        if(err){
            console.log(err);
            return res.status(500).send("Database Error");
        }

        res.json(result);

    });

});

router.get('/parent/:mobile/students', (req, res) => {

    const mobile = req.params.mobile;

    const sql = `
        SELECT
            s.id,
            s.student_name,
            s.class_name,
            s.section_name

        FROM parents p

        JOIN students s
        ON p.id = s.parent_id

        WHERE p.mobile = ?
    `;

    db.query(sql, [mobile], (err, result) => {

        if(err){
            console.log(err);
            return res.status(500).send("Database Error");
        }

        res.json(result);

    });

});

router.get('/student-details/:id', (req, res) => {

    const studentId = req.params.id;

    const sql = `
        SELECT
            s.student_name,
            s.class_name,
            s.section_name,
            f.total_fee,
            f.paid_fee,
            (f.total_fee - f.paid_fee) AS pending_fee,
            f.due_date

        FROM students s

        JOIN fees f
        ON s.id = f.student_id

        WHERE s.id = ?
    `;

    db.query(sql, [studentId], (err, result) => {

        if(err){
            console.log(err);
            return res.status(500).send("Database Error");
        }

        res.json(result);

    });

});

router.post('/student', (req, res) => {

    const {
        parent_id,
        student_name,
        class_name,
        section_name
    } = req.body;

    const sql = `
        INSERT INTO students
        (parent_id, student_name, class_name, section_name)
        VALUES (?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            parent_id,
            student_name,
            class_name,
            section_name
        ],
        (err, result) => {

            if(err){
                console.log(err);
                return res.status(500).send("Database Error");
            }

            res.json({
                success:true,
                message:"Student Added"
            });

        }
    );

});

router.put('/student/:id', (req, res) => {

    const studentId = req.params.id;

    const {
        student_name,
        class_name,
        section_name
    } = req.body;

    const sql = `
        UPDATE students
        SET
        student_name = ?,
        class_name = ?,
        section_name = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [
            student_name,
            class_name,
            section_name,
            studentId
        ],
        (err, result) => {

            if(err){
                console.log(err);
                return res.status(500).send("Database Error");
            }

            res.json({
                success:true,
                message:"Student Updated"
            });

        }
    );

});

router.delete('/student/:id', (req, res) => {

    const studentId = req.params.id;

    const sql = `
        DELETE FROM students
        WHERE id = ?
    `;

    db.query(sql, [studentId], (err, result) => {

        if(err){
            console.log(err);
            return res.status(500).send("Database Error");
        }

        res.json({
            success:true,
            message:"Student Deleted"
        });

    });

});

router.post('/fee', (req, res) => {

    const {
        student_id,
        total_fee,
        paid_fee,
        due_date
    } = req.body;

    const sql = `
        INSERT INTO fees
        (
            student_id,
            total_fee,
            paid_fee,
            due_date
        )
        VALUES (?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            student_id,
            total_fee,
            paid_fee,
            due_date
        ],
        (err, result) => {

            if(err){
                console.log(err);
                return res.status(500).send("Database Error");
            }

            res.json({
                success:true,
                message:"Fee Added Successfully"
            });

        }
    );

});

router.get('/pending-fees', (req, res) => {

    const sql = `
        SELECT
            p.id AS parent_id,
            s.id AS student_id,
            s.student_name,
            p.parent_name,
            p.mobile,
            f.total_fee,
            f.paid_fee,
            (f.total_fee - f.paid_fee) AS pending_fee,
            f.due_date

        FROM fees f

        JOIN students s
        ON f.student_id = s.id

        JOIN parents p
        ON s.parent_id = p.id

        WHERE f.total_fee > f.paid_fee
    `;

    db.query(sql, (err, result) => {

        if(err){
            console.log(err);
            return res.status(500).send("Database Error");
        }

        res.json(result);

    });

});

router.get('/all-students', (req, res) => {

    const sql = `
        SELECT
            s.id,
            s.student_name,
            s.class_name,
            s.section_name,
            p.parent_name

        FROM students s

        JOIN parents p
        ON s.parent_id = p.id
    `;

    db.query(sql, (err, result) => {

        if (err) {
            console.log(err);
            return res.status(500).send("Database Error");
        }

        res.json(result);

    });

});

console.log("Student Routes Loaded");

module.exports = router;
