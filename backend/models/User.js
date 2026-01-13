const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    socketId: {
        type: String,
        required: true,
        unique: true
    },
    username: {
        type: String,
        default: 'Anonymous'
    },
    roomId: {
        type: String,
        required: true
    },
    coordinates: {
        latitude: Number,
        longitude: Number
    },
    lastUpdated: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('User', UserSchema);
