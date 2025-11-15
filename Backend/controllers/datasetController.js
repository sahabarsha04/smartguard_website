const Dataset = require('../models/Dataset');
const fs = require('fs');
const path = require('path');

// @desc    Create new dataset
// @route   POST /api/datasets
// @access  Private
exports.createDataset = async (req, res, next) => {
    try {
        // Add user to req.body
        req.body.createdBy = req.user.id;

        const dataset = await Dataset.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Dataset created successfully',
            dataset
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get all datasets for logged in user
// @route   GET /api/datasets
// @access  Private
exports.getDatasets = async (req, res, next) => {
    try {
        const datasets = await Dataset.find({ createdBy: req.user.id })
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: datasets.length,
            datasets
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get single dataset
// @route   GET /api/datasets/:id
// @access  Private
exports.getDataset = async (req, res, next) => {
    try {
        const dataset = await Dataset.findById(req.params.id)
            .populate('createdBy', 'name email');

        if (!dataset) {
            return res.status(404).json({
                success: false,
                message: 'Dataset not found'
            });
        }

        // Make sure user owns the dataset
        if (dataset.createdBy._id.toString() !== req.user.id) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to access this dataset'
            });
        }

        res.status(200).json({
            success: true,
            dataset
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update dataset
// @route   PUT /api/datasets/:id
// @access  Private
exports.updateDataset = async (req, res, next) => {
    try {
        let dataset = await Dataset.findById(req.params.id);

        if (!dataset) {
            return res.status(404).json({
                success: false,
                message: 'Dataset not found'
            });
        }

        // Make sure user owns the dataset
        if (dataset.createdBy.toString() !== req.user.id) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to update this dataset'
            });
        }

        dataset = await Dataset.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({
            success: true,
            message: 'Dataset updated successfully',
            dataset
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Delete dataset
// @route   DELETE /api/datasets/:id
// @access  Private
exports.deleteDataset = async (req, res, next) => {
    try {
        const dataset = await Dataset.findById(req.params.id);

        if (!dataset) {
            return res.status(404).json({
                success: false,
                message: 'Dataset not found'
            });
        }

        // Make sure user owns the dataset
        if (dataset.createdBy.toString() !== req.user.id) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to delete this dataset'
            });
        }

        // Delete associated images from filesystem
        dataset.images.forEach(image => {
            const imagePath = path.join(__dirname, '..', image.path);
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        });

        await Dataset.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Dataset deleted successfully'
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Add images to dataset
// @route   POST /api/datasets/:id/images
// @access  Private
exports.addImagesToDataset = async (req, res, next) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please upload at least one image'
            });
        }

        const dataset = await Dataset.findById(req.params.id);

        if (!dataset) {
            return res.status(404).json({
                success: false,
                message: 'Dataset not found'
            });
        }

        // Make sure user owns the dataset
        if (dataset.createdBy.toString() !== req.user.id) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to add images to this dataset'
            });
        }

        // Add new images to dataset
        const newImages = req.files.map(file => ({
            filename: file.filename,
            originalName: file.originalname,
            path: file.path,
            size: file.size
        }));

        dataset.images.push(...newImages);
        await dataset.save();

        res.status(200).json({
            success: true,
            message: 'Images added to dataset successfully',
            dataset
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get unauthorized images
// @route   GET /api/datasets/unauthorized/images
// @access  Private
exports.getUnauthorizedImages = async (req, res, next) => {
    try {
        const unauthorizedDir = path.join(__dirname, '../uploads/unauthorized');
        
        if (!fs.existsSync(unauthorizedDir)) {
            return res.status(200).json({
                success: true,
                count: 0,
                images: []
            });
        }

        const files = fs.readdirSync(unauthorizedDir);
        const images = files
            .filter(file => /\.(jpg|jpeg|png|gif|webp)$/i.test(file))
            .map(file => {
                const filePath = path.join(unauthorizedDir, file);
                const stats = fs.statSync(filePath);
                
                return {
                    filename: file,
                    originalName: file,
                    path: `uploads/unauthorized/${file}`,
                    size: stats.size,
                    uploadedAt: stats.birthtime
                };
            })
            .sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));

        res.status(200).json({
            success: true,
            count: images.length,
            images
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Delete unauthorized image
// @route   DELETE /api/datasets/unauthorized/images/:filename
// @access  Private
exports.deleteUnauthorizedImage = async (req, res, next) => {
    try {
        const { filename } = req.params;
        const imagePath = path.join(__dirname, '../uploads/unauthorized', filename);

        if (!fs.existsSync(imagePath)) {
            return res.status(404).json({
                success: false,
                message: 'Image not found'
            });
        }

        fs.unlinkSync(imagePath);

        res.status(200).json({
            success: true,
            message: 'Image deleted successfully'
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};