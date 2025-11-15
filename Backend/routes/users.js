const express = require('express');
const {
    updateProfile,
    updateProfileImage
} = require('../controllers/userController');

const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.put('/profile', protect, updateProfile);
router.put('/profile-image', protect, upload.single('image'), updateProfileImage);

module.exports = router;