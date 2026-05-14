import express from 'express';
import cors from 'cors';
import { DatabasePostgres } from './databasePostgres.js';
import './createTable.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { use } from 'react';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());


const db = new DatabasePostgres();

// Autenticação (auth)
// Register
app.post('/auth/register', async(req, res) => {
    const { name, email, password, setor } = req.body;

    const userExist = await db.findUserByEmail(email);
    if (userExist) return res.status(400).json({msg: 'Email já existe'});

    await db.createUser({name, email, password, setor});
    res.status(201).json({ msg: 'Usuario criado'});
});

// Login
app.post('/auth/login', async(req, res) => {
    const {email, password } = req.body;

    const user = await db.findUserByEmail(email);
    if(!user) return res.status(400).json({ msg: 'Email não encontrado'});

    const valid = await bcrypt.compare(password, user.password);
    if(!valid) return req.status(401).json({ msg: 'Senha inválida'});

    const token = jwt.sign(
        {id: user.id},
        process.env.JWT_SELECT,
        {expiresIn: '1d'}
    );
    res.json({ token, user});
});

// Middleware
function auth(req, res, next){
    const token = req.headers.authuriztion?.split('')[1];
}