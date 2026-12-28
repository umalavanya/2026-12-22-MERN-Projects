const express = require('express') ;

const crypto = require('crypto') ;
const os = require('os') ;

const {readTasks, writeTasks} = require('../utils/fileStore');
const validateTask = require('../middleware/validateTask');

const router = express.Router() ;

// --------------Router-level middleware (applies only to /api/tasks/*) ---------------
router.use((req,res,next) => {
    console.log(`[tasks-router] ${req.method} ${req.originalUrl}`);
    next();
});

//---------------Health endpoint (uses os module) -------------------
router.get('/health', (req,res) => {
    res.status(200).json({
        status : 'ok',
        platform:os.platform(),
        arch:os.arch(),
        cpus:os.cpus().length,
        freeMemMB: Math.round(os.freemem() /1024 / 1024),
        totalMemMB: Math.round(os.totalmem() / 1024 /1024),
        uptimeSec: Math.round(os.uptime()),
    })
})