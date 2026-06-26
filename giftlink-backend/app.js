/*jshint esversion: 8 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pinoLogger = require('./logger');

const connectToDatabase = require('./models/db');


const app = express();
app.use("*",cors());
const port = process.env.PORT || 3060;


app.use(express.json());

// Route files
const giftRoutes = require('./routes/giftRoutes');
const searchRoutes = require('./routes/searchRoutes');
const authRoutes = require('./routes/authRoutes');


const pinoHttp = require('pino-http');
const logger = require('./logger');

app.use(pinoHttp({ logger }));

// Use Routes
app.use('/api/gifts', giftRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/auth', authRoutes);


// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).send('Internal Server Error');
});

app.get("/",(req,res)=>{
    res.send("Inside the server")
})

if (require.main === module) {
    connectToDatabase().then(() => {
        pinoLogger.info('Connected to DB');
        app.listen(port, () => {
            console.log(`Server running on port ${port}`);
        });
    })
        .catch((e) => console.error('Failed to connect to DB', e));
}

module.exports = app;
