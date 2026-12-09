import { Router } from 'express';
import { getLogin, getSignUp, postSignUp, getUserHomepage, getSecret, postSecret, getWriteMessage, postWriteMessage, getLogout, getEditMessages, postEditMessages, postDeleteMessage } from '../controllers/appController.js';
import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { pool } from '../db/pool.js';
import bcrypt from 'bcryptjs';

const appRouter = Router();

appRouter.get('/', getLogin);
appRouter.post(
    '/',
    passport.authenticate('local', {
        successRedirect: '/homepage',
        failureRedirect: '/',
        failureMessage: true,
    })
);

appRouter.use((req, res, next) => {
    res.locals.currentUser = req.user;
    next();
});

appRouter.get('/sign-up', getSignUp);
appRouter.post('/sign-up', postSignUp);

appRouter.get('/homepage', getUserHomepage);

appRouter.get('/secret', getSecret);
appRouter.post('/secret', postSecret);

appRouter.get('/write-message', getWriteMessage);
appRouter.post('/write-message', postWriteMessage);

appRouter.get('/edit-messages', getEditMessages);
appRouter.post('/edit-messages', postEditMessages);
appRouter.post('/delete', postDeleteMessage);

appRouter.get('/logout', getLogout);


//passport
passport.use(
    new LocalStrategy(async (username, password, done) => {
        try {
            const { rows } = await pool.query("SELECT * FROM users WHERE username = $1", [username]);
            const user = rows[0];

            if (!user) {
                return done(null, false, { message: "Incorrect username"});
            }

            const match = await bcrypt.compare(password, user.password);
            if (!match) {
                return done(null, false, { message: "Incorrect password"});
            }

            return done(null, user);
        } catch(err) {
            return done(err);
        }
    })
);

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
    const user = rows[0];

    done(null, user);
  } catch(err) {
    done(err);
  }
});

export default appRouter;