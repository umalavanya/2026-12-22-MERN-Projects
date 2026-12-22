//Router-Level middleware: validates POST/PUT body

function validateTask(req,res, next){
    const {title} = req.body || {} ;

    if(!title || typeof title !== 'string' || title.trim() === ''){
        return res.status(400).json({
            error: 'Validation failed',
            detail: 'Field "title" is required and must be a non-empty string',
        });
    }

    const allowedStatus = ['todo', 'in-progress', 'done'];
    const allowedPriority = ['low', 'medium', 'high'];

    if(req.body.status && !allowedStatus.includes(req.body.status)){
        return res.status(400).json({
            error: 'Validation failed',
            detail: `"status" must be one of: ${allowedStatus.join(', ')}`,
        });
    }

    if(req.body.priority && !allowedPriority.includes(req.body.priority)){
        return res.status(400).json({
            error: 'Validation failed',
            detail:`"priority" must be one of: ${allowedPriority.join(', ')}`
        });
    }

    next();
}

module.exports = validateTask ;