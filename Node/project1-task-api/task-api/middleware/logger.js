const {URL} = require('url') ;

//Application-level middleware: runs for every request
function logger(req,res,next){
    const parsed = new URL(req.url, `http://${req.headers.host}`);
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${parsed.pathname}${parsed.search}`);
    next();
}

module.exports = logger ;