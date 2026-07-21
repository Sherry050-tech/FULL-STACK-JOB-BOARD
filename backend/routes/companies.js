const express = require('express');
const {
    getCompanies,
    getCompany,
    createCompany,
    updateCompany,
    deleteCompany
} = require('../controllers/companyController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/')
    .get(getCompanies)
    .post(createCompany);

router.route('/:id')
    .get(getCompany)
    .put(updateCompany)
    .delete(protect, authorize('admin'), deleteCompany);

module.exports = router;
