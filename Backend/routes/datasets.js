const express = require('express');
const {
    createDataset,
    getDatasets,
    getDataset,
    updateDataset,
    deleteDataset,
    addImagesToDataset,
    getUnauthorizedImages,
    deleteUnauthorizedImage
} = require('../controllers/datasetController');

const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.route('/')
    .get(protect, getDatasets)
    .post(protect, createDataset);

router.route('/:id')
    .get(protect, getDataset)
    .put(protect, updateDataset)
    .delete(protect, deleteDataset);

router.post('/:id/images', protect, upload.array('images', 20), addImagesToDataset);

router.route('/unauthorized/images')
    .get(protect, getUnauthorizedImages);

router.route('/unauthorized/images/:filename')
    .delete(protect, deleteUnauthorizedImage);

module.exports = router;