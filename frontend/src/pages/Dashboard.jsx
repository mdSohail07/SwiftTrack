import React, { useState, useEffect, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';
import MapComponent from '../components/MapComponent';
import Chat from '../components/Chat';
import { LogOut, User as UserIcon, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { calculateDistance, formatTimeAgo } from '../utils/helpers';

const socket = io('http://localhost:5001');

const Dashboard = ({ user, setUser }) => {
    const [users, setUsers] = useState([]);
    const [myPosition, setMyPosition] = useState(null);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [radius, setRadius] = useState(5); // km
    const [connectionStatus, setConnectionStatus] = useState('connecting'); // connecting, connected, disconnected
    const [activityLogs, setActivityLogs] = useState([]);
    const navigate = useNavigate();
    const selectedUserRef = useRef(null);

    useEffect(() => {
        selectedUserRef.current = selectedUser;
    }, [selectedUser]);

    const addLog = useCallback((message) => {
        setActivityLogs(prev => [{
            id: Date.now(),
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            message
        }, ...prev].slice(0, 5));
    }, []);

    const handleLogout = useCallback(() => {
        localStorage.removeItem('token');
        setUser(null);
        socket.disconnect();
        navigate('/');
    }, [navigate, setUser]);

    useEffect(() => {
        if (!user) return;

        socket.connect();

        socket.on('connect', () => {
            setConnectionStatus('connected');
            addLog('Connected to SwiftTrack Network');
        });

        socket.on('disconnect', () => {
            setConnectionStatus('disconnected');
            addLog('Disconnected from server');
        });

        socket.on('connect_error', () => {
            setConnectionStatus('poor');
            addLog('Network connection issues detected');
        });

        socket.emit('join', user.id);

        socket.on('initial-users', (activeUsers) => {
            setUsers(activeUsers.filter(u => u._id !== user.id).map(u => ({ ...u, lastSeen: new Date() })));
        });

        socket.on('location-update', (updatedUser) => {
            if (updatedUser._id === user.id) return;
            setUsers(prev => {
                const index = prev.findIndex(u => u._id === updatedUser._id);
                if (index !== -1) {
                    const newUsers = [...prev];
                    newUsers[index] = { ...updatedUser, lastSeen: new Date() };
                    return newUsers;
                }
                return [...prev, { ...updatedUser, lastSeen: new Date() }];
            });
        });

        socket.on('user-status-change', ({ userId, isOnline }) => {
            if (userId === user.id) return;
            if (!isOnline) {
                setUsers(prev => prev.filter(u => u._id !== userId));
                addLog('Partner went offline');
            } else {
                addLog('New partner joined');
            }
        });

        socket.on('receive-message', (msg) => {
            setMessages(prev => [...prev, msg]);
            if (!isChatOpen) setIsChatOpen(true);
        });

        socket.on('message-sent', (msg) => {
            // Replace the optimistic message with the server-confirmed one
            setMessages(prev => {
                // Remove any temporary messages and add the confirmed one
                const filtered = prev.filter(m => !m._id.toString().startsWith('temp-'));
                // Check if this message already exists (avoid duplicates)
                const exists = filtered.some(m => m._id === msg._id);
                if (exists) return filtered;
                return [...filtered, msg];
            });
        });

        socket.on('user-typing', ({ userId }) => {
            if (userId === selectedUserRef.current?._id) {
                // Handle typing indicator (e.g., set local state)
            }
        });

        socket.on('chat-history', (history) => {
            setMessages(history);
        });

        // Track location continuously for local UI
        let watchId;
        let latestPos = null;

        if (navigator.geolocation) {
            watchId = navigator.geolocation.watchPosition(
                (pos) => {
                    const { latitude, longitude } = pos.coords;
                    const coords = { lat: latitude, lng: longitude };
                    setMyPosition(coords);
                    latestPos = coords;
                },
                (err) => console.error(err),
                { enableHighAccuracy: true }
            );
        }

        // Send location to backend every 10 seconds
        const intervalId = setInterval(() => {
            if (latestPos) {
                socket.emit('update-location', {
                    userId: user.id,
                    lat: latestPos.lat,
                    lng: latestPos.lng
                });
            }
        }, 10000);

        return () => {
            if (watchId) navigator.geolocation.clearWatch(watchId);
            clearInterval(intervalId);
            socket.off('connect');
            socket.off('disconnect');
            socket.off('connect_error');
            socket.off('initial-users');
            socket.off('location-update');
            socket.off('user-status-change');
            socket.off('receive-message');
            socket.off('message-sent');
            socket.off('chat-history');
        };
    }, [user, isChatOpen, addLog]);

    useEffect(() => {
        addLog(`Radius updated to ${radius}km`);
    }, [radius, addLog]);


    const handleSendMessage = (content) => {
        if (!selectedUser || !content.trim()) return;

        // Create optimistic message for immediate UI update
        const optimisticMessage = {
            sender: { _id: user.id, username: user.username },
            receiver: { _id: selectedUser._id, username: selectedUser.username },
            content: content.trim(),
            timestamp: new Date(),
            createdAt: new Date(),
            _id: 'temp-' + Date.now()
        };

        // Immediately add to UI for instant feedback
        setMessages(prev => [...prev, optimisticMessage]);

        // If it's a simulated user, handle client-side only
        if (selectedUser._id.startsWith('mock-')) {
            // For mock users, we don't send to backend
            // Optionally simulate a response after a delay
            setTimeout(() => {
                const mockResponse = {
                    sender: { _id: selectedUser._id, username: selectedUser.username },
                    receiver: { _id: user.id, username: user.username },
                    content: "Thanks for your message! (Auto-reply from simulated partner)",
                    timestamp: new Date(),
                    createdAt: new Date(),
                    _id: 'mock-reply-' + Date.now()
                };
                setMessages(prev => [...prev, mockResponse]);
            }, 1000);
        } else {
            // For real users, send to backend
            socket.emit('send-message', {
                senderId: user.id,
                receiverId: selectedUser._id,
                content: content.trim()
            });
        }
    };

    const fetchChatHistory = (otherUserId) => {
        socket.emit('get-chat-history', { user1: user.id, user2: otherUserId });
    };

    const handleSelectUser = (u) => {
        setSelectedUser(u);
        setMessages([]);
        fetchChatHistory(u._id);
        setIsChatOpen(true);
    };

    const [searchTerm, setSearchTerm] = useState('');
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    // Separate real users from simulated ones
    const realUsers = users.filter(u => !u._id.startsWith('mock-'));
    const simulatedUsers = users.filter(u => u._id.startsWith('mock-'));
    const onlineCount = realUsers.filter(u => u.isOnline).length;

    const filteredUsers = users.filter(u => {
        const matchesSearch = u.username.toLowerCase().includes(searchTerm.toLowerCase());
        const distance = calculateDistance(myPosition, u);
        return matchesSearch && distance <= radius;
    });

    return (
        <div className="h-screen flex flex-col overflow-hidden bg-[#F8FAFC]">
            {/* Connection Status Banner */}
            <div className={`h-1 z-50 transition-colors duration-500 ${connectionStatus === 'connected' ? 'bg-green-500' :
                connectionStatus === 'poor' ? 'bg-yellow-500' : 'bg-red-500'
                }`} />

            {/* Top Navigation */}
            <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-30 shadow-sm relative">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-[#FF8200] to-[#FFA233] rounded-2xl flex items-center justify-center shadow-lg border-2 border-white">
                        <MapPin className="text-white" size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-[#0A2540] tracking-tight flex items-center gap-2">
                            Swift<span className="text-[#FF8200]">Track</span>
                            <span className="text-[10px] font-extrabold bg-[#F1F5F9] text-[#64748B] px-2 py-0.5 rounded-full uppercase tracking-widest border border-slate-200">v2.0</span>
                        </h1>
                    </div>
                </div>

                <div className="flex items-center gap-5">
                    <div className="hidden md:flex items-center gap-4 bg-slate-50 px-5 py-2.5 rounded-2xl border border-slate-200 shadow-sm">
                        <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center border border-slate-200 shadow-sm text-[#475569]">
                            <UserIcon size={18} />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-none mb-1">Authenticated as</span>
                            <span className="font-bold text-sm text-[#0A2540] tracking-tight">{user?.username}</span>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="w-11 h-11 flex items-center justify-center bg-white hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-2xl transition-all duration-300 border border-slate-200 shadow-sm"
                        title="Sign Out"
                    >
                        <LogOut size={20} />
                    </button>
                </div>
            </header>


            <div className="flex-1 flex overflow-hidden">
                {/* Collapsible Sidebar */}
                <aside className={`${isSidebarOpen ? 'w-[360px]' : 'w-0'} bg-white border-r border-slate-200 flex flex-col transition-all duration-500 ease-in-out overflow-hidden relative z-20 shadow-xl`}>
                    <div className="p-8 flex flex-col gap-6 h-full">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold text-[#0A2540] tracking-tight">Active Partners</h2>
                            <div className="flex items-center gap-2">
                                <span className="bg-green-50 text-green-600 border border-green-100 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider">{onlineCount} Live</span>
                                {simulatedUsers.length > 0 && (
                                    <span className="bg-blue-50 text-blue-600 border border-blue-100 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider">{simulatedUsers.length} Sim</span>
                                )}
                            </div>
                        </div>

                        {/* Search Bar */}
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Search partners..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="input-modern bg-slate-50 border-slate-200 text-sm py-3"
                            />
                        </div>

                        {/* User List */}
                        <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-3 pr-2">
                            {filteredUsers.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-20 text-center opacity-60">
                                    <div className="w-16 h-16 bg-slate-50 rounded-3xl mb-4 flex items-center justify-center border border-slate-100 shadow-inner">
                                        <UserIcon size={28} className="text-slate-300" />
                                    </div>
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider px-6">
                                        No partners found in {radius}km range
                                    </p>
                                </div>
                            ) : (
                                filteredUsers.map(u => (
                                    <button
                                        key={u._id}
                                        onClick={() => handleSelectUser(u)}
                                        className={`flex items-center gap-4 p-4 rounded-3xl transition-all duration-300 border ${selectedUser?._id === u._id
                                            ? 'bg-gradient-to-br from-white to-[#F8FAFC] border-[#FF8200] shadow-lg scale-[1.02]'
                                            : 'bg-white border-slate-100 hover:border-[#FF8200]/30 hover:shadow-md'
                                            }`}
                                    >
                                        <div className="relative">
                                            <div className="w-12 h-12 rounded-2xl bg-[#F1F5F9] flex items-center justify-center text-[#475569] font-bold text-xl border border-slate-200 transition-transform">
                                                {u.username[0].toUpperCase()}
                                            </div>
                                            <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-500 border-4 border-white rounded-full shadow-sm"></div>
                                        </div>
                                        <div className="flex-1 text-left min-w-0">
                                            <div className="flex items-center gap-2">
                                                <p className="text-[15px] font-bold text-[#0A2540] truncate tracking-tight">{u.username}</p>
                                                {u._id.startsWith('mock-') && (
                                                    <span className="text-[8px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded uppercase font-bold">SIM</span>
                                                )}
                                            </div>
                                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5 mt-0.5">
                                                <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                                                {formatTimeAgo(u.lastSeen)}
                                            </span>
                                        </div>
                                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${selectedUser?._id === u._id ? 'bg-[#FF8200] text-white shadow-md' : 'bg-slate-50 text-slate-400'}`}>
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.827-1.233L16 16.03l-4.173.01H4v-1.01h.01M21 12c0-4.418-4.03-8-9-8a9.863 9.863 0 00-4.827 1.233M4 12c0-4.418 4.03-8 9-8" />
                                            </svg>
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>
                </aside>

                {/* Map Area */}
                <main className="flex-1 relative bg-white">
                    <MapComponent
                        myPosition={myPosition}
                        users={users}
                        radius={radius}
                        onUserClick={handleSelectUser}
                    />

                    {/* Controls Overlay */}
                    <div className="absolute top-6 left-6 z-10 flex flex-col gap-4">
                        <button
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="w-12 h-12 bg-white shadow-xl rounded-2xl flex items-center justify-center text-[#475569] hover:bg-slate-50 transition-all border border-slate-200"
                        >
                            <svg className={`w-6 h-6 transition-transform duration-500 ${isSidebarOpen ? '' : 'rotate-180'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                            </svg>
                        </button>

                        <div className="bg-white/95 backdrop-blur-md rounded-[32px] shadow-2xl p-6 flex flex-col gap-5 min-w-[260px] border border-white/40">
                            <div className="flex items-center justify-between px-1">
                                <span className="text-[10px] font-extrabold text-[#64748B] uppercase tracking-widest">Detection Range</span>
                                <span className="text-[10px] font-extrabold text-[#FF8200] bg-[#FFF7ED] px-2.5 py-1 rounded-full border border-[#FFEDD5]">{radius} KM</span>
                            </div>
                            <div className="flex gap-2">
                                {[1, 3, 5, 10].map((r) => (
                                    <button
                                        key={r}
                                        onClick={() => setRadius(r)}
                                        className={`flex-1 py-3 rounded-2xl text-[11px] font-bold transition-all duration-300 ${radius === r
                                            ? 'bg-[#0A2540] text-white shadow-lg'
                                            : 'bg-[#F8FAFC] text-[#64748B] hover:bg-[#F1F5F9] border border-slate-100'
                                            }`}
                                    >
                                        {r}K
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Simulation Card */}
                        <div className="bg-white/95 backdrop-blur-md rounded-[32px] shadow-2xl p-6 flex flex-col gap-4 border border-blue-100">
                            <div className="flex items-center gap-2 px-1">
                                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                                <span className="text-[10px] font-extrabold text-blue-600 uppercase tracking-widest">Test Mode Active</span>
                            </div>
                            <button
                                onClick={() => {
                                    if (!myPosition) return;
                                    const mockId = 'mock-' + Math.random();
                                    const mockName = 'Partner_' + Math.floor(Math.random() * 899 + 100);
                                    const mockUser = {
                                        _id: mockId,
                                        username: mockName,
                                        lat: myPosition.lat + (Math.random() - 0.5) * 0.02,
                                        lng: myPosition.lng + (Math.random() - 0.5) * 0.02,
                                        isOnline: true,
                                        lastSeen: new Date()
                                    };
                                    setUsers(prev => [...prev, mockUser]);
                                    addLog(`Partner ${mockName} deployed`);
                                    setTimeout(() => {
                                        handleSelectUser(mockUser);
                                        // Send welcome message from the simulated partner
                                        setTimeout(() => {
                                            const welcomeMsg = {
                                                sender: { _id: mockId, username: mockName },
                                                receiver: { _id: user.id, username: user.username },
                                                content: `Hi! I'm ${mockName}, your simulated delivery partner. I'm ready to help!`,
                                                timestamp: new Date(),
                                                createdAt: new Date(),
                                                _id: 'welcome-' + Date.now()
                                            };
                                            setMessages([welcomeMsg]);
                                        }, 500);
                                    }, 300);
                                }}
                                className="w-full btn-premium flex items-center justify-center gap-3 text-xs py-4"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" />
                                </svg>
                                Deploy New Partner
                            </button>
                        </div>
                    </div>

                    {/* Activity Log */}
                    <div className="absolute bottom-8 right-8 z-10 w-80 bg-white/95 backdrop-blur-md rounded-[32px] shadow-2xl border border-white/40 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                            <span className="text-[10px] font-extrabold text-[#0A2540] uppercase tracking-widest">Network Activity</span>
                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        </div>
                        <div className="p-6 flex flex-col gap-3.5">
                            {activityLogs.length === 0 ? (
                                <p className="text-[10px] text-slate-300 font-bold uppercase tracking-wider text-center py-2">No relevant events</p>
                            ) : (
                                activityLogs.map(log => (
                                    <div key={log.id} className="flex gap-4 animate-fade-up">
                                        <div className="flex flex-col items-center">
                                            <span className="text-[9px] font-bold text-[#FF8200] leading-none mb-1">{log.time}</span>
                                            <div className="w-[1.5px] h-full bg-slate-100 -mb-1"></div>
                                        </div>
                                        <p className="text-[11px] font-bold text-[#475569] leading-tight tracking-tight">
                                            {log.message}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Chat Drawer */}
                    {isChatOpen && selectedUser && (
                        <div className="absolute top-0 right-0 h-full w-[440px] z-40 animate-in slide-in-from-right duration-500 bg-white shadow-2xl border-l border-slate-200">
                            <Chat
                                user={user}
                                selectedUser={selectedUser}
                                messages={messages}
                                socket={socket}
                                connectionStatus={connectionStatus}
                                onSendMessage={handleSendMessage}
                                onClose={() => setIsChatOpen(false)}
                            />
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};


export default Dashboard;
