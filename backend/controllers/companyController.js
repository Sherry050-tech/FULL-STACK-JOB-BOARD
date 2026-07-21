const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');

// @desc    Get all companies
// @route   GET /companies
const getCompanies = async (req, res, next) => {
    try {
        const companies = await Company.find();
        res.status(200).json({ success: true, count: companies.length, data: companies });
    } catch (err) {
        next(err);
    }
};

// @desc    Get single company
// @route   GET /companies/:id
const getCompany = async (req, res, next) => {
    try {
        const company = await Company.findById(req.params.id);
        if (!company) {
            return res.status(404).json({ error: 'Not Found', message: `Company not found with id of ${req.params.id}` });
        }
        res.status(200).json({ success: true, data: company });
    } catch (err) {
        next(err);
    }
};

// @desc    Create new company
// @route   POST /companies
const createCompany = async (req, res, next) => {
    try {
        const company = await Company.create(req.body);
        res.status(201).json({ success: true, data: company });
    } catch (err) {
        next(err);
    }
};

// @desc    Update company
// @route   PUT /companies/:id
const updateCompany = async (req, res, next) => {
    try {
        const company = await Company.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        if (!company) {
            return res.status(404).json({ error: 'Not Found', message: `Company not found with id of ${req.params.id}` });
        }
        res.status(200).json({ success: true, data: company });
    } catch (err) {
        next(err);
    }
};

// @desc    Delete company
// @route   DELETE /companies/:id
const deleteCompany = async (req, res, next) => {
    try {
        const company = await Company.findByIdAndDelete(req.params.id);
        if (!company) {
            return res.status(404).json({ error: 'Not Found', message: `Company not found with id of ${req.params.id}` });
        }
        
        // Also delete associated jobs and their applications
        const jobs = await Job.find({ company: req.params.id });
        const jobIds = jobs.map(job => job._id);
        
        await Application.deleteMany({ job: { $in: jobIds } });
        await Job.deleteMany({ company: req.params.id });

        res.status(200).json({ success: true, data: {}, message: 'Company and associated jobs deleted' });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    getCompanies,
    getCompany,
    createCompany,
    updateCompany,
    deleteCompany
};
