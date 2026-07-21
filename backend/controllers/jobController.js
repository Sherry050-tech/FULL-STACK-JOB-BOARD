const Job = require('../models/Job');
const Company = require('../models/Company');
const Application = require('../models/Application');

// @desc    Get all jobs
// @route   GET /jobs
// @access  Public
const getJobs = async (req, res, next) => {
    try {
        let query;
        
        // Copy req.query
        const reqQuery = { ...req.query };
        
        // Fields to exclude from normal matching
        const removeFields = ['keyword', 'sort', 'page', 'limit'];
        removeFields.forEach(param => delete reqQuery[param]);
        
        // Create query string
        let queryStr = JSON.stringify(reqQuery);
        
        // Create operators ($gt, $gte, etc) if needed
        queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);
        
        // Parse back to JSON
        let queryObj = JSON.parse(queryStr);
        
        // Keyword Search
        if (req.query.keyword) {
            queryObj.$or = [
                { title: { $regex: req.query.keyword, $options: 'i' } },
                { description: { $regex: req.query.keyword, $options: 'i' } }
            ];
        }
        
        // Finding resource and populating company
        query = Job.find(queryObj).populate('company', 'name logo website industry');
        
        // Executing query
        const jobs = await query;

        res.status(200).json({
            success: true,
            count: jobs.length,
            data: jobs
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Get single job
// @route   GET /jobs/:id
const getJob = async (req, res, next) => {
    try {
        const job = await Job.findById(req.params.id).populate('company', 'name logo website industry description');
        
        if (!job) {
            return res.status(404).json({ error: 'Not Found', message: `Job not found with id of ${req.params.id}` });
        }
        
        res.status(200).json({ success: true, data: job });
    } catch (err) {
        next(err);
    }
};

// @desc    Create new job
// @route   POST /jobs
const createJob = async (req, res, next) => {
    try {
        // Add user to req.body
        req.body.postedBy = req.user.id;

        // Check if company exists
        if (req.body.company) {
            const companyExists = await Company.findById(req.body.company);
            if (!companyExists) {
                return res.status(404).json({ error: 'Not Found', message: `Company not found with id of ${req.body.company}` });
            }
        }
        
        const job = await Job.create(req.body);
        res.status(201).json({ success: true, data: job });
    } catch (err) {
        next(err);
    }
};

// @desc    Update job
// @route   PUT /jobs/:id
const updateJob = async (req, res, next) => {
    try {
        let job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({ error: 'Not Found', message: `Job not found with id of ${req.params.id}` });
        }

        // Make sure user is job owner
        if (job.postedBy.toString() !== req.user.id) {
            return res.status(403).json({
                error: 'Forbidden',
                message: `User ${req.user.id} is not authorized to update this job`
            });
        }

        job = await Job.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({ success: true, data: job });
    } catch (err) {
        next(err);
    }
};

// @desc    Delete job
// @route   DELETE /jobs/:id
const deleteJob = async (req, res, next) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({ error: 'Not Found', message: `Job not found with id of ${req.params.id}` });
        }

        // Make sure user is job owner OR admin
        if (job.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                error: 'Forbidden',
                message: `User ${req.user.id} is not authorized to delete this job`
            });
        }

        await job.deleteOne();

        // Also delete applications for this job
        await Application.deleteMany({ job: req.params.id });

        res.status(200).json({ success: true, data: {}, message: 'Job and associated applications deleted' });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    getJobs,
    getJob,
    createJob,
    updateJob,
    deleteJob
};
