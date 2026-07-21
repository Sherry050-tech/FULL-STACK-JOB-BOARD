const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
    job: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: [true, 'Job reference is required']
    },
    applicantName: {
        type: String,
        required: [true, 'Applicant name is required'],
        trim: true,
        maxlength: [100, 'Name cannot be more than 100 characters']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please add a valid email'
        ]
    },
    phone: {
        type: String,
        maxlength: [20, 'Phone number cannot be longer than 20 characters']
    },
    coverLetter: {
        type: String,
        maxlength: [2000, 'Cover letter cannot be more than 2000 characters']
    },
    resumeURL: {
        type: String,
        required: [true, 'Resume URL is required'],
        match: [
            /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/,
            'Please provide a valid URL for the resume'
        ]
    },
    status: {
        type: String,
        enum: {
            values: ['pending', 'reviewed', 'accepted', 'rejected'],
            message: '{VALUE} is not a valid status'
        },
        default: 'pending'
    },
    appliedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Application', applicationSchema);
