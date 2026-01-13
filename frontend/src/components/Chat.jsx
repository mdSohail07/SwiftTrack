import React, { useState, useEffect, useRef } from 'react';

const Chat = ({ messages, onSendMessage, isOpen, setIsOpen, currentUsername }) => {
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [messages, isOpen]);

    const handleSend = (e) => {
        e.preventDefault();
        if (newMessage.trim()) {
            onSendMessage(newMessage);
            setNewMessage('');
        }
    };

    return (
        <>
            {/* Chat Toggle Button (FAB) */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="absolute bottom-6 right-6 z-[2000] bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg transition-transform hover:scale-110 flex items-center justify-center"
            >
                {isOpen ? (
                    <span className="text-2xl font-bold">✕</span>
                ) : (
                    <span className="text-2xl">💬</span>
                )}
                {messages.length > 0 && !isOpen && (
                    <span className="absolute -top-1 -right-1 bg-red-500 rounded-full w-4 h-4 text-[10px] flex items-center justify-center animate-pulse">

                    </span>
                )}
            </button>

            {/* Chat Window */}
            <div
                className={`absolute bottom-24 right-6 w-80 md:w-96 bg-white rounded-2xl shadow-2xl z-[2000] flex flex-col transition-all duration-300 transform origin-bottom-right border border-gray-200 ${isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-90 opacity-0 translate-y-10 pointer-events-none'
                    }`}
                style={{ height: '500px', maxHeight: '70vh' }}
            >
                <div className="bg-blue-600 text-white p-4 rounded-t-2xl font-bold flex justify-between items-center shadow-md">
                    <span className="flex items-center gap-2">
                        <span>Team Chat</span>
                        <span className="bg-blue-500 text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider">Live</span>
                    </span>
                    <span className="text-xs bg-white/20 px-2 py-1 rounded-full">{messages.length} msgs</span>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                    {messages.length === 0 ? (
                        <div className="text-center text-gray-400 mt-20 text-sm flex flex-col items-center gap-2 opacity-60">
                            <span className="text-4xl grayscale">👋</span>
                            <p>No messages yet.</p>
                            <p>Start the conversation!</p>
                        </div>
                    ) : (
                        messages.map((msg) => {
                            const isMe = msg.username === currentUsername;
                            return (
                                <div
                                    key={msg.id}
                                    className={`flex flex-col animate-fade-in-up ${isMe ? 'items-end' : 'items-start'}`}
                                >
                                    <div className={`flex items-baseline gap-2 mb-1 pl-1 pr-1 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                                        <span className="font-bold text-xs text-slate-600">{isMe ? 'You' : msg.username}</span>
                                        <span className="text-[10px] text-slate-400">{msg.timestamp}</span>
                                    </div>
                                    <div
                                        className={`max-w-[85%] p-3 rounded-2xl shadow-sm text-sm break-words relative leading-relaxed ${isMe
                                                ? 'bg-blue-600 text-white rounded-tr-none'
                                                : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
                                            }`}
                                    >
                                        {msg.message}
                                    </div>
                                </div>
                            );
                        })
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <form onSubmit={handleSend} className="p-3 border-t bg-white rounded-b-2xl shadow-[0_-5px_10px_rgba(0,0,0,0.02)]">
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Type a message..."
                            className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
                        />
                        <button
                            type="submit"
                            className="bg-blue-600 text-white px-5 py-2 rounded-xl hover:bg-blue-700 font-bold text-sm transition-all hover:shadow-lg hover:shadow-blue-500/30 active:scale-95 flex items-center gap-1"
                        >
                            <span>Send</span>
                            <span className="text-xs">➤</span>
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
};

export default Chat;
