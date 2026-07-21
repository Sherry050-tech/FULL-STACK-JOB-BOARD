const Application = require('../models/Application');
const Job = require('../models/Job');

// @desc    Get all applications (optionally for a specific job)
// @route   GET /applications
// @route   GET /jobs/:jobId/applications
const getApplications = async (req, res, next) => {
    try {
        let query;

        if (req.params.jobId) {
            query = Application.find({ job: req.params.jobId });
        } else {
            query = Application.find().populate({
                path: 'job',
                select: 'title company',
                populate: {
                    path: 'company',
                    select: 'name'
                }
            });
        }

        const applications = await query;

        res.status(200).json({
            success: true,
            count: applications.length,
            data: applications
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Get single application
// @route   GET /applications/:id
const getApplication = async (req, res, next) => {
    try {
        const application = await Application.findById(req.params.id).populate({
            path: 'job',
            select: 'title company',
            populate: {
                path: 'company',
                select: 'name'
            }
        });
        
        if (!application) {
            return res.status(404).json({ error: 'Not Found', message: `Application not found with id of ${req.params.id}` });
        }
        
        res.status(200).json({ success: true, data: application });
    } catch (err) {
        next(err);
    }
};

// @desc    Submit application
// @route   POST /applications
// @route   POST /jobs/:jobId/applications
const createApplication = async (req, res, next) => {
    try {
        // If jobId is in params, set it in body
        if (req.params.jobId) {
            req.body.job = req.params.jobId;
        }

        // Check if job exists
        const jobExists = await Job.findById(req.body.job);
        if (!jobExists) {
            return res.status(404).json({ error: 'Not Found', message: `Job not found with id of ${req.body.job}` });
        }

        const application = await Application.create(req.body);
        res.status(201).json({ success: true, data: application });
    } catch (err) {
        next(err);
    }
};

// @desc    Update application status
// @route   PUT /applications/:id
const updateApplication = async (req, res, next) => {
    try {
        // Allow updating only status and maybe coverLetter/resumeURL if pending
        const application = await Application.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        if (!application) {
            return res.status(404).json({ error: 'Not Found', message: `Application not found with id of ${req.params.id}` });
        }
        res.status(200).json({ success: true, data: application });
    } catch (err) {
        next(err);
    }
};

// @desc    Delete application
// @route   DELETE /applications/:id
const deleteApplication = async (req, res, next) => {
    try {
        const application = await Application.findByIdAndDelete(req.params.id);
        if (!application) {
            return res.status(404).json({ error: 'Not Found', message: `Application not found with id of ${req.params.id}` });
        }

        res.status(200).json({ success: true, data: {}, message: 'Application deleted' });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    getApplications,
    getApplication,
    createApplication,
    updateApplication,
    deleteApplication
};
