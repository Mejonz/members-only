import express from 'express';
import path from 'node:path';
import session from 'express-session';
import passport from 'passport';
import Strategy from 'passport-local';
import appRouter from './routes/appRouter.js';

const app = express();
const __dirname = import.meta.dirname;

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(session({ secret: "cats", resave: false, saveUninitialized: false }));
app.use(passport.session());
app.use(express.urlencoded({extended: false }));
app.use('/', appRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, (error) => {
    if (error) {
        throw error;
    }

    console.log(`listening on port ${PORT}`);
});