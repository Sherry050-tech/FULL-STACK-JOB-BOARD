const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Company name is required'],
        trim: true,
        maxlength: [100, 'Name cannot be more than 100 characters']
    },
    logo: {
        type: String,
        default: 'no-photo.jpg'
    },
    website: {
        type: String,
        match: [
            /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/,
            'Please use a valid URL with HTTP or HTTPS'
        ]
    },
    description: {
        type: String,
        required: [true, 'Please add a description'],
        maxlength: [1000, 'Description cannot be more than 1000 characters']
    },
    industry: {
        type: String,
        required: [true, 'Please specify an industry']
    },
    foundedYear: {
        type: Number,
        min: [1800, 'Year must be after 1800'],
        max: [new Date().getFullYear(), 'Year cannot be in the future']
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Company', companySchema);
