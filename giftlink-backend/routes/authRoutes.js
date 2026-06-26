/*jshint esversion: 8 */
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const connectToDatabase = require('../models/db');
const logger = require('../logger');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'setasecret';

function createToken(user) {
    return jwt.sign(
        { userId: user._id.toString(), email: user.email, name: user.name },
        JWT_SECRET,
        { expiresIn: '1h' }
    );
}

router.post('/register', async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Name, email, and password are required' });
        }

        const db = await connectToDatabase();
        const users = db.collection('users');
        const existingUser = await users.findOne({ email: email });

        if (existingUser) {
            return res.status(409).json({ message: 'User already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = {
            name: name,
            email: email,
            password: hashedPassword,
            createdAt: new Date(),
            updatedAt: new Date()
        };

        const result = await users.insertOne(user);
        user._id = result.insertedId;

        const token = createToken(user);
        logger.info('User registered successfully');

        res.status(201).json({
            message: 'User registered successfully',
            token: token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (e) {
        next(e);
    }
});

router.post('/login', async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const db = await connectToDatabase();
        const users = db.collection('users');
        const user = await users.findOne({ email: email });

        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const token = createToken(user);
        logger.info('User logged in successfully');

        res.status(200).json({
            message: 'User logged in successfully',
            token: token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (e) {
        next(e);
    }
});

router.put('/update', async (req, res, next) => {
    try {
        const { email, name } = req.body;

        if (!email || !name) {
            return res.status(400).json({ message: 'Email and name are required' });
        }

        const db = await connectToDatabase();
        const users = db.collection('users');
        const existingUser = await users.findOne({ email: email });

        if (!existingUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        await users.updateOne(
            { email: email },
            { $set: { name: name, updatedAt: new Date() } }
        );

        const updatedUser = await users.findOne({ email: email });
        const token = createToken(updatedUser);

        res.status(200).json({
            message: 'User updated successfully',
            token: token,
            user: {
                id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email
            }
        });
    } catch (e) {
        next(e);
    }
});

module.exports = router;
