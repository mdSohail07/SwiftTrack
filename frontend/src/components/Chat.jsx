import React, { useState, useEffect, useRef } from 'react';
import { Send, X, User } from 'lucide-react';

const Chat = ({ user, selectedUser, messages, onSendMessage, onClose, socket, connectionStatus }) => {
    const [newMessage, setNewMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [partnerTyping, setPartnerTyping] = useState(false);
    const messagesEndRef = useRef(null);
    const typingTimeoutRef = useRef(null);

    const isConnected = connectionStatus === 'connected';

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, partnerTyping]);

    useEffect(() => {
        if (!socket) return;
        socket.on('user-typing', ({ userId }) => {
            if (userId === selectedUser._id) setPartnerTyping(true);
        });
        socket.on('user-stop-typing', ({ userId }) => {
            if (userId === selectedUser._id) setPartnerTyping(false);
        });
        return () => {
            socket.off('user-typing');
            socket.off('user-stop-typing');
        };
    }, [socket, selectedUser]);

    const handleSend = (e) => {
        e.preventDefault();
        // Allow sending to simulated partners even if not connected
        const canSend = newMessage.trim() && (isConnected || selectedUser._id.startsWith('mock-'));
        if (canSend) {
            onSendMessage(newMessage);
            setNewMessage('');
            // Only emit socket events for real users
            if (socket && !selectedUser._id.startsWith('mock-')) {
                socket.emit('stop-typing', { receiverId: selectedUser._id, senderId: user.id });
            }
        }
    };

    const handleInputChange = (e) => {
        // Allow typing for simulated partners even if not connected
        const isMockUser = selectedUser._id.startsWith('mock-');
        if (!isConnected && !isMockUser) return;

        setNewMessage(e.target.value);

        // Only emit socket events for real users
        if (!socket || isMockUser) return;

        if (!isTyping) {
            setIsTyping(true);
            socket.emit('typing', { receiverId: selectedUser._id, senderId: user.id });
        }

        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
            setIsTyping(false);
            socket.emit('stop-typing', { receiverId: selectedUser._id, senderId: user.id });
        }, 3000);
    };

    return (
        <div className="flex flex-col h-full bg-white relative overflow-hidden flex flex-col">
            {/* Header */}
            <div className={`p-6 bg-white border-b border-slate-100 flex items-center justify-between transition-colors duration-500`}>
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <div className="w-12 h-12 rounded-2xl bg-[#F1F5F9] flex items-center justify-center text-[#475569] border border-slate-200">
                            <User size={24} />
                        </div>
                        <div className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 border-4 border-white rounded-full ${partnerTyping ? 'bg-orange-500 animate-bounce' : selectedUser.isOnline ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="font-bold text-[#0A2540] tracking-tight">{selectedUser.username}</h3>
                            {selectedUser._id.startsWith('mock-') && (
                                <span className="text-[8px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded uppercase font-bold">SIM</span>
                            )}
                        </div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                            {partnerTyping ? 'typing...' : selectedUser.isOnline ? 'Online Now' : 'Offline'}
                        </p>
                    </div>
                </div>
                <button onClick={onClose} className="w-10 h-10 flex items-center justify-center text-slate-600 hover:bg-red-50 hover:text-red-500 rounded-xl transition-all border border-transparent hover:border-red-200">
                    <X size={22} strokeWidth={2.5} />
                </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-[#FAFCFE]">
                {!selectedUser.isOnline && (
                    <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl text-center mb-4">
                        <p className="text-[11px] font-bold text-amber-700 uppercase tracking-wider mb-1">
                            Partner is Offline
                        </p>
                        <p className="text-[10px] text-amber-600">
                            Messages will be delivered when they come online
                        </p>
                    </div>
                )}
                {messages.length === 0 && selectedUser.isOnline ? (
                    <div className="h-full flex flex-col items-center justify-center opacity-40">
                        <div className="w-16 h-16 bg-white rounded-3xl mb-4 flex items-center justify-center border border-slate-100 shadow-sm">
                            <Send size={24} className="text-slate-300" />
                        </div>
                        <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Start Conversation</p>
                    </div>
                ) : (
                    messages.map((msg, index) => {
                        const isMe = msg.sender._id === user.id || msg.sender === user.id;
                        const msgDate = msg.createdAt || msg.timestamp || new Date();
                        const senderName = isMe ? 'You' : (msg.sender.username || selectedUser.username);

                        return (
                            <div key={index} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-fade-up`}>
                                <div className={`max-w-[85%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                                    {/* Sender Info */}
                                    <div className="flex items-center gap-2 mb-1.5 px-2 opacity-50">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A2540]">
                                            {senderName}
                                        </span>
                                        <span className="text-[9px] font-medium text-slate-400">
                                            {new Date(msgDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>

                                    <div className={`px-5 py-3.5 rounded-2xl text-[14px] font-medium leading-relaxed shadow-sm  ${isMe
                                        ? 'bg-[#0A2540] text-white rounded-tr-sm shadow-[#0A2540]/10'
                                        : 'bg-white text-[#475569] border border-slate-100 rounded-tl-sm'
                                        }`}>
                                        {msg.content}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-6 bg-white border-t border-slate-100">
                <div className={`flex gap-3 items-center p-1.5 rounded-2xl border transition-all ${selectedUser.isOnline || selectedUser._id.startsWith('mock-')
                    ? 'bg-slate-50 border-slate-200 focus-within:border-[#FF8200] focus-within:ring-4 focus-within:ring-[#FF8200]/5'
                    : 'bg-gray-50 border-gray-200 opacity-60'
                    }`}>
                    <input
                        type="text"
                        value={newMessage}
                        onChange={handleInputChange}
                        disabled={!selectedUser.isOnline && !selectedUser._id.startsWith('mock-')}
                        placeholder={selectedUser.isOnline || selectedUser._id.startsWith('mock-') ? "Type your message..." : "Partner is offline..."}
                        className="flex-1 bg-transparent border-none focus:ring-0 text-sm px-4 font-medium text-[#0A2540] placeholder-slate-400 disabled:cursor-not-allowed disabled:text-gray-400"
                    />
                    <button
                        type="submit"
                        disabled={!newMessage.trim() || (!selectedUser.isOnline && !selectedUser._id.startsWith('mock-'))}
                        className={`w-11 h-11 flex items-center justify-center rounded-xl transition-all duration-300 ${newMessage.trim() && (selectedUser.isOnline || selectedUser._id.startsWith('mock-'))
                            ? 'bg-[#FF8200] text-white shadow-lg active:scale-95'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            }`}
                    >
                        <Send size={18} strokeWidth={2.5} />
                    </button>
                </div>
            </form>
        </div>
    );
};


export default Chat;
