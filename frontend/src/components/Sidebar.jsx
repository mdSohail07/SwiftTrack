import React from 'react';

const Sidebar = ({ users, currentUser, onLeave }) => {
    return (
        <div className="absolute top-0 left-0 h-full w-80 bg-white shadow-2xl z-[1000] flex flex-col transition-transform duration-300 transform">
            <div className="p-6 bg-blue-600 text-white">
                <h2 className="text-xl font-bold">Active Users</h2>
                <p className="text-sm opacity-90">Room: {currentUser.room}</p>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {users.length === 0 ? (
                    <p className="text-gray-500 text-center mt-10">Waiting for others...</p>
                ) : (
                    users.map((user) => (
                        <div key={user.id} className="bg-gray-50 p-4 rounded-lg shadow border border-gray-100 flex items-center justify-between">
                            <div>
                                <h3 className="font-bold text-gray-800">{user.username}</h3>
                                {user.id === currentUser.id ? (
                                    <span className="text-xs text-blue-500 font-semibold">(You)</span>
                                ) : (
                                    <div className="text-sm text-gray-600 mt-1">
                                        <p>📍 {user.distance ? `${user.distance} km` : 'Calculating...'}</p>
                                        <p>⏱️ {user.eta || 'Processing...'}</p>
                                    </div>
                                )}
                            </div>
                            <div className={`w-3 h-3 rounded-full ${user.id === currentUser.id ? 'bg-blue-500' : 'bg-green-500'}`}></div>
                        </div>
                    ))
                )}
            </div>

            <div className="p-4 border-t">
                <button
                    onClick={onLeave}
                    className="w-full bg-red-100 text-red-600 font-bold py-2 rounded-lg hover:bg-red-200 transition"
                >
                    Leave Room
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
