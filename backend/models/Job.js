const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Job title is required'],
        trim: true,
        maxlength: [100, 'Title cannot be more than 100 characters']
    },
    description: {
        type: String,
        required: [true, 'Job description is required'],
        maxlength: [2000, 'Description cannot be more than 2000 characters']
    },
    requirements: {
        type: [String],
        required: [true, 'Please add at least one requirement']
    },
    salaryMin: {
        type: Number,
        min: [0, 'Minimum salary must be positive']
    },
    salaryMax: {
        type: Number,
        min: [0, 'Maximum salary must be positive']
    },
    type: {
        type: String,
        required: [true, 'Job type is required'],
        enum: {
            values: ['full-time', 'part-time', 'remote'],
            message: '{VALUE} is not a valid job type. Must be full-time, part-time, or remote.'
        }
    },
    location: {
        type: String,
        required: [true, 'Location is required']
    },
    company: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: [true, 'Company reference is required']
    },
    postedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User reference is required']
    },
    postedDate: {
        type: Date,
        default: Date.now
    },
    deadline: {
        type: Date,
        required: [true, 'Application deadline is required']
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Job', jobSchema);
