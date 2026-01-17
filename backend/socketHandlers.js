const User = require('./models/User');
const Message = require('./models/Message');

module.exports = (io) => {
    io.on('connection', (socket) => {
        console.log('User connected:', socket.id);

        socket.on('join', async (userId) => {
            try {
                const user = await User.findById(userId);
                if (user) {
                    user.socketId = socket.id;
                    user.isOnline = true;
                    await user.save();
                    console.log(`User ${user.username} is now online`);

                    // Broadcast to all that a user is online
                    io.emit('user-status-change', { userId: user._id, isOnline: true });

                    // Send all active users to the newly joined user
                    const activeUsers = await User.find({ isOnline: true }).select('-password');
                    socket.emit('initial-users', activeUsers);
                }
            } catch (err) {
                console.error('Join error:', err);
            }
        });

        socket.on('update-location', async (data) => {
            try {
                const { userId, lat, lng } = data;
                const user = await User.findByIdAndUpdate(userId, {
                    lat,
                    lng,
                    lastSeen: new Date()
                }, { new: true }).select('-password');

                if (user) {
                    // Broadcast updated location to everyone
                    io.emit('location-update', user);
                }
            } catch (err) {
                console.error('Location update error:', err);
            }
        });

        socket.on('send-message', async (data) => {
            try {
                const { senderId, receiverId, content } = data;
                const newMessage = new Message({
                    sender: senderId,
                    receiver: receiverId,
                    content
                });
                await newMessage.save();

                const populatedMessage = await Message.findById(newMessage._id)
                    .populate('sender', 'username')
                    .populate('receiver', 'username');

                // Find receiver's socket
                const receiver = await User.findById(receiverId);
                if (receiver && receiver.socketId) {
                    io.to(receiver.socketId).emit('receive-message', populatedMessage);
                }

                // Also send back to sender for confirmation/UI update
                socket.emit('message-sent', populatedMessage);
            } catch (err) {
                console.error('Chat error:', err);
            }
        });

        socket.on('get-chat-history', async (data) => {
            try {
                const { user1, user2 } = data;
                const messages = await Message.find({
                    $or: [
                        { sender: user1, receiver: user2 },
                        { sender: user2, receiver: user1 }
                    ]
                }).sort({ timestamp: 1 }).populate('sender', 'username');

                socket.emit('chat-history', messages);
            } catch (err) {
                console.error('History error:', err);
            }
        });

        socket.on('typing', ({ receiverId, senderId }) => {
            User.findById(receiverId).then(receiver => {
                if (receiver && receiver.socketId) {
                    io.to(receiver.socketId).emit('user-typing', { userId: senderId });
                }
            });
        });

        socket.on('stop-typing', ({ receiverId, senderId }) => {
            User.findById(receiverId).then(receiver => {
                if (receiver && receiver.socketId) {
                    io.to(receiver.socketId).emit('user-stop-typing', { userId: senderId });
                }
            });
        });

        socket.on('disconnect', async () => {
            try {
                const user = await User.findOneAndUpdate({ socketId: socket.id }, {
                    isOnline: false,
                    socketId: null
                });
                if (user) {
                    console.log(`User ${user.username} disconnected`);
                    io.emit('user-status-change', { userId: user._id, isOnline: false });
                }
            } catch (err) {
                console.error('Disconnect error:', err);
            }
        });
    });
};

