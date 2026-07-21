const express = require('express');
const {
    getJobs,
    getJob,
    createJob,
    updateJob,
    deleteJob
} = require('../controllers/jobController');
const { protect, authorize } = require('../middleware/auth');

// Include other resource routers
const applicationRouter = require('./applications');

const router = express.Router();

// Re-route into other resource routers
router.use('/:jobId/applications', applicationRouter);

router.route('/')
    .get(getJobs)
    .post(protect, authorize('employer'), createJob);

router.route('/:id')
    .get(getJob)
    .put(protect, updateJob)
    .delete(protect, deleteJob);

module.exports = router;
