const { upsertUser, removeUser, getUser, getUsersInRoom, addMessageToRoom, getRoomMessages } = require('./store');

module.exports = (io) => {
    io.on('connection', (socket) => {
        console.log('User connected:', socket.id);

        // Join Room Handler
        socket.on('join-room', (args) => {
            // Defensive: ensure we handle object or direct args if client is weird
            // But standard usage is socket.emit('event', { ... })
            let roomId, username, vehicle;

            if (typeof args === 'object' && args !== null) {
                roomId = args.roomId;
                username = args.username;
                vehicle = args.vehicle;
            } else {
                console.log("Received weird args for join-room:", args);
                return;
            }

            const safeRoomId = String(roomId);
            const safeUsername = username || `User ${socket.id.substring(0, 4)}`;
            const safeVehicle = vehicle || 'scooter';

            socket.join(safeRoomId);
            console.log(`User ${safeUsername} (${socket.id}) joining room ${safeRoomId} via ${safeVehicle}`);

            try {
                // Update in-memory store
                upsertUser(socket.id, {
                    roomId: safeRoomId,
                    username: safeUsername,
                    vehicle: safeVehicle,
                    lastUpdated: Date.now()
                });

                // Send Chat History
                const history = getRoomMessages(safeRoomId);
                socket.emit('chat-history', history);

                // Immediate Broadcast of Users
                const usersWithData = getUsersInRoom(safeRoomId);
                io.to(safeRoomId).emit('room-users-update', usersWithData);
                console.log(`Emitted initial update for ${safeRoomId}, count: ${usersWithData.length}`);

            } catch (err) {
                console.error("Join Error:", err);
            }
        });

        // Location Update Handler
        socket.on('location-update', (data) => {
            let roomId, latitude, longitude;

            if (typeof data === 'object' && data !== null) {
                roomId = data.roomId;
                latitude = data.latitude;
                longitude = data.longitude;
            } else {
                return;
            }

            const safeRoomId = String(roomId);

            try {
                // Update location
                upsertUser(socket.id, {
                    roomId: safeRoomId,
                    coordinates: { latitude, longitude },
                    lastUpdated: Date.now()
                });

                // Broadcast
                const usersWithData = getUsersInRoom(safeRoomId);
                io.to(safeRoomId).emit('room-users-update', usersWithData);

            } catch (err) {
                console.error("Location Update Error:", err);
            }
        });

        // Chat Message Handler
        socket.on('send-message', (data) => {
            const { roomId, message, username } = data;

            // Debugging Logs
            console.log(`Received message from ${username} for room ${roomId}: ${message}`);

            if (roomId && message) {
                const safeRoomId = String(roomId);
                const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                const roomSize = io.sockets.adapter.rooms.get(safeRoomId)?.size || 0;
                console.log(`Broadcasting to room ${safeRoomId} with ${roomSize} active sockets (excluding sender).`);

                const msgData = {
                    id: Date.now() + Math.random(),
                    username,
                    message,
                    timestamp
                };

                // Save to history
                addMessageToRoom(safeRoomId, msgData);

                // Broadcast to everyone ELSE in the room
                socket.to(safeRoomId).emit('receive-message', msgData);
            } else {
                console.log('Invalid message data:', data);
            }
        });

        socket.on('disconnect', () => {
            console.log('User disconnected:', socket.id);
            try {
                const user = getUser(socket.id);
                if (user) {
                    const roomId = user.roomId;
                    removeUser(socket.id);

                    if (roomId) {
                        io.to(roomId).emit('user-left', socket.id);

                        const usersWithData = getUsersInRoom(roomId);
                        io.to(roomId).emit('room-users-update', usersWithData);
                    }
                }
            } catch (err) {
                console.error("Disconnect Error:", err);
            }
        });
    });
};
