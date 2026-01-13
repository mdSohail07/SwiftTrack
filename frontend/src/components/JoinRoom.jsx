import React, { useState } from 'react';

const JoinRoom = ({ onJoin }) => {
    const [room, setRoom] = useState('');
    const [username, setUsername] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (room && username) {
            onJoin(room, username, 'scooter');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-50 font-sans text-slate-800 relative overflow-hidden">
            {/* Background Decoration */}
            <div className="absolute top-[-50px] left-[-50px] w-64 h-64 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
            <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
            <div className="absolute -bottom-32 left-20 w-64 h-64 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>

            <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-xl border border-slate-100 relative z-10 mx-4">
                <div className="mb-8 text-center">
                    <span className="inline-block p-3 rounded-full bg-blue-50 text-3xl mb-4 shadow-sm">
                        🚀
                    </span>
                    <h1 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">
                        Swift<span className="text-blue-600">Track</span>
                    </h1>
                    <p className="text-slate-500 font-medium">Real-time delivery tracker</p>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                    <div className="text-left">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 mb-2 block">Room Name</label>
                        <input
                            type="text"
                            placeholder="e.g. downtown-delivery"
                            value={room}
                            onChange={(e) => setRoom(e.target.value)}
                            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 placeholder-slate-400 transition-all font-semibold"
                            required
                        />
                    </div>

                    <div className="text-left">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 mb-2 block">Your Alias</label>
                        <input
                            type="text"
                            placeholder="e.g. Lightning McQueen"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 placeholder-slate-400 transition-all font-semibold"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="mt-4 w-full bg-blue-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-600/30 hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
                    >
                        Start Engine & Join
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <p className="text-xs text-slate-400">
                        Powered by Socket.io
                    </p>
                </div>
            </div>
        </div>
    );
};

export default JoinRoom;
