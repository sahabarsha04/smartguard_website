const mongoose = require('mongoose');

const datasetSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a dataset name'],
        trim: true,
        maxlength: [100, 'Dataset name cannot be more than 100 characters']
    },
    description: {
        type: String,
        maxlength: [500, 'Description cannot be more than 500 characters']
    },
    images: [{
        filename: String,
        originalName: String,
        path: String,
        size: Number,
        uploadedAt: {
            type: Date,
            default: Date.now
        }
    }],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    detectionCount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Index for better query performance
datasetSchema.index({ createdBy: 1, createdAt: -1 });

module.exports = mongoose.model('Dataset', datasetSchema);