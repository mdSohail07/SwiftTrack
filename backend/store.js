const users = new Map();
const roomMessages = new Map(); // roomId -> [messages]

const upsertUser = (socketId, data) => {
    const existing = users.get(socketId) || {};
    // Ensure vehicle persists if not provided in update
    const vehicle = data.vehicle || existing.vehicle || 'scooter';
    users.set(socketId, { ...existing, ...data, vehicle });
    return users.get(socketId);
};

const addMessageToRoom = (roomId, message) => {
    if (!roomMessages.has(roomId)) {
        roomMessages.set(roomId, []);
    }
    const msgs = roomMessages.get(roomId);
    msgs.push(message);
    if (msgs.length > 50) msgs.shift(); // Keep last 50
    return msgs;
};

const getRoomMessages = (roomId) => {
    return roomMessages.get(roomId) || [];
};


const removeUser = (socketId) => {
    users.delete(socketId);
};

const getUser = (socketId) => {
    return users.get(socketId);
};

const getUsersInRoom = (roomId) => {
    const roomUsers = [];
    users.forEach((user, key) => {
        if (user.roomId === roomId) {
            roomUsers.push({
                id: key, // socketId
                username: user.username,
                vehicle: user.vehicle, // Include vehicle type
                lat: user.coordinates ? user.coordinates.latitude : 0,
                lng: user.coordinates ? user.coordinates.longitude : 0
            });
        }
    });
    return roomUsers;
};


module.exports = {
    upsertUser,
    removeUser,
    getUser,
    getUsersInRoom,
    addMessageToRoom,
    getRoomMessages
};
