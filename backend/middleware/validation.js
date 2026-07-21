const validatePost = (req, res, next) => {
    const { title, body } = req.body;
    if (!title || String(title).trim() === '') {
        return res.status(400).json({ error: 'Validation Error', message: 'Title is required and cannot be empty.' });
    }
    if (!body || String(body).trim() === '') {
        return res.status(400).json({ error: 'Validation Error', message: 'Body is required and cannot be empty.' });
    }
    next();
};

const validateComment = (req, res, next) => {
    const { text } = req.body;
    if (!text || String(text).trim() === '') {
        return res.status(400).json({ error: 'Validation Error', message: 'Comment text is required and cannot be empty.' });
    }
    next();
};

module.exports = {
    validatePost,
    validateComment
};
