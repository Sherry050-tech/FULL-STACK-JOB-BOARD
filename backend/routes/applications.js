const express = require('express');
const {
    getApplications,
    getApplication,
    createApplication,
    updateApplication,
    deleteApplication
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router({ mergeParams: true });

router.route('/')
    .get(getApplications)
    .post(protect, authorize('jobseeker'), createApplication);

router.route('/:id')
    .get(getApplication)
    .put(updateApplication)
    .delete(protect, authorize('admin'), deleteApplication);

module.exports = router;
