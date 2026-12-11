import { body, validationResult, matchedData, check } from 'express-validator';
import bcrypt from 'bcryptjs';
import { pool } from '../db/pool.js';

const validateSignUp = [
    body("firstName").trim()
        .notEmpty().withMessage("First Name required"),
    body("lastName").trim()
        .notEmpty().withMessage("Last Name required"),
    body("username").trim()
        .notEmpty().withMessage("Username required")
        .custom(async (value) => {
            const { rows } = await pool.query("SELECT username from users WHERE LOWER(username) = LOWER($1)", [value]);
            if (rows.length > 0) {
                throw new Error('Username already used');
            }
            return true;
        }),
    body("pw").trim()
        .notEmpty().withMessage("password required"),
    body("cfmPw").trim()
        .notEmpty().withMessage("please confirm your password"),
    body("cfmPw").custom((value, { req }) => {
        if (value !== req.body.pw) {
            throw new Error('Passwords do not match');
        }
        return true;
    }),
];

//test username: c, password: 123

export const postSignUp = [
    validateSignUp,
    async (req, res) => {
        const errors = validationResult(req);
        let data = null;
        if (!errors.isEmpty()) {
            data = req.body;
            console.log(data);
            res.render('sign-up', {
                title: "Sign Up",
                errors: errors.array(),
                data: data,
            })
        }
        else {
            const hashedPassword = await bcrypt.hash(req.body.pw, 10);
            await pool.query("INSERT INTO users (firstname, lastname, username, password) VALUES ($1, $2, $3, $4)", [req.body.firstName, req.body.lastName, req.body.username, hashedPassword]);
            res.redirect('/');
        }
    }
];

export function getSignUp(req, res) {
    const data = null;
    console.log(data);
    res.render('sign-up', {
        title: "Sign Up",
        data: data,
    })
};

export async function getLogin(req, res) {
    const { rows } = await pool.query("SELECT * FROM messages LIMIT 3");
    res.render('login', {
        title: "Login",
        rows: rows,
    })
};

export async function getUserHomepage(req, res) {
    const user = res.locals.currentUser;
    console.log(user);
    const { rows } = await pool.query("SELECT text, time, username FROM messages JOIN users ON user_id = users.id");
    console.log(rows);
    res.render('homepage', {
        title: `${user.username}'s homepage`,
        user: user,
        rows: rows,
    })
};

export function getSecret(req, res) {
    // const user = res.locals.currentUser;
    // console.log("cookie user", user);
    res.render('secret', {
        title: "enter secret passcode",
    })
};

export async function postSecret(req, res) {
    const userInput = req.body.secret;
    const secretPasscode = "123";
    const user = res.locals.currentUser;
    if (userInput === secretPasscode) {
        await pool.query("UPDATE users SET is_member = true WHERE id = $1", [user.id]);
        res.locals.currentUser.is_admin = true;
        console.log('secret success');
        res.redirect('/homepage');
    }
    else {
        console.log('secret failure');
        res.redirect('/homepage');
    }
}

export function getWriteMessage(req, res) {
    res.render('write-message', {
        title: "Write a message",
    })
};

const validateCreateMessage = [
    body("message").trim()
        .notEmpty().withMessage("message cannot be empty")
        .isLength({max: 255 }).withMessage("max 255 characters"),
]

export const postWriteMessage = [
    validateCreateMessage,
    async (req, res) => {
        const user = req.user.id;
        console.log(user);
        const message = req.body.message;
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.render('write-message', {
                title: "Write a message",
                errors: errors.array(),
            })
        }
        else {
            await pool.query("INSERT INTO messages (text, user_id, time) VALUES ($1, $2, CURRENT_TIMESTAMP)", [message, user]);
            res.redirect('/homepage');
        }
    }
];

export function getLogout(req, res, next) {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        res.redirect('/');
    });
};

export async function getEditMessages(req, res) {
    const user = req.user;
    console.log(user);
    const { rows } = await pool.query("SELECT messages.id, text, time, username FROM messages JOIN users ON user_id = users.id");
    console.log(rows);
    res.render('edit-messages', {
        title: "Edit messages",
        rows: rows,
        user: user,
    })
};

export async function postEditMessages(req, res) {
    const user = req.user;
    const userInput = req.body.adminPw;
    const secretAdminPw = "123";

    if (userInput !== secretAdminPw) {
        res.redirect('/edit-messages');
    }

    else {
        await pool.query("UPDATE users SET is_admin = true WHERE id = $1", [user.id]);
        req.user.is_admin = true;
        res.redirect('/edit-messages');
    }
};

export async function postDeleteMessage(req, res) {
    const messageId = req.body.id;
    await pool.query("DELETE FROM messages WHERE id = $1", [messageId]);
    res.redirect('/edit-messages');
}




