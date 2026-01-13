import React, { useEffect, useState } from 'react';
import io from 'socket.io-client';
import JoinRoom from './components/JoinRoom';
import Sidebar from './components/Sidebar';
import MapComponent from './components/MapComponent';
import Chat from './components/Chat';
const api_url = process.env.BACKEND_URL;

// Helper for frontend distance calc (since we switched to broadcasting raw positions for simplicity)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(2));
};

// Estimate ETA
const calculateETA = (distanceKm) => {
  const speedKmH = 40;
  const timeMinutes = Math.round((distanceKm / speedKmH) * 60);
  if (timeMinutes < 60) return `${timeMinutes} min`;
  const hours = Math.floor(timeMinutes / 60);
  const mins = timeMinutes % 60;
  return `${hours}h ${mins}m`;
};

const socket = io(api_url);

function App() {
  const [isJoined, setIsJoined] = useState(false);
  const [room, setRoom] = useState('');
  const [username, setUsername] = useState('');
  const [myPosition, setMyPosition] = useState(null);
  const [users, setUsers] = useState([]);

  // Chat State
  const [messages, setMessages] = useState([]);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // 1. Join Room
  const handleJoin = (roomName, userName, vehicleType) => {
    setRoom(roomName);
    setUsername(userName);
    socket.emit('join-room', {
      roomId: roomName,
      username: userName,
      vehicle: vehicleType
    });
    setIsJoined(true);
  };

  const handleSendMessage = (text) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMessage = {
      id: Date.now(),
      username: username,
      message: text,
      timestamp: timestamp
    };

    // Optimistic Update
    setMessages((prev) => [...prev, newMessage]);

    socket.emit('send-message', {
      roomId: room,
      message: text,
      username: username
    });
  };

  // 2. Track Location Logic
  useEffect(() => {
    if (!isJoined) return;

    let watchId;
    if (navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setMyPosition([latitude, longitude]);
          socket.emit('location-update', {
            roomId: room,
            latitude,
            longitude
          });
        },
        (err) => console.error(err),
        { enableHighAccuracy: true }
      );
    }

    // Socket Listeners
    socket.on('connect', () => {
      console.log("Socket reconnected, ID:", socket.id);
      if (isJoined && room && username) {
        console.log("Re-joining room after reconnect...");
        socket.emit('join-room', {
          roomId: room,
          username: username,
          vehicle: 'scooter' // Default or grab from state if we had it
        });
      }
    });

    socket.on('room-users-update', (updatedUsers) => {
      // Calculate distance relative to ME
      if (myPosition) {
        const processedUsers = updatedUsers.map(u => {
          const dist = calculateDistance(myPosition[0], myPosition[1], u.lat, u.lng);
          return {
            ...u,
            distance: dist,
            eta: calculateETA(dist)
          };
        });
        setUsers(processedUsers);
      } else {
        setUsers(updatedUsers);
      }
    });

    socket.on('user-left', (userId) => {
      console.log("User left:", userId);
    });

    socket.on('receive-message', (msg) => {
      console.log("Received message:", msg);
      setMessages((prev) => [...prev, msg]);
      if (!isChatOpen) {
        // Optional: Play sound or show toast
      }
    });

    socket.on('chat-history', (history) => {
      console.log("Received chat history:", history);
      setMessages(history);
    });

    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
      socket.off('connect');
      socket.off('room-users-update');
      socket.off('user-left');
      socket.off('receive-message');
      socket.off('chat-history');
    };
  }, [isJoined, room, myPosition, isChatOpen]);

  // 3. User Leave
  const handleLeave = () => {
    setIsJoined(false);
    setRoom('');
    window.location.reload();
  };

  return (
    <div className="h-screen w-screen overflow-hidden font-sans text-gray-800">
      {!isJoined ? (
        <JoinRoom onJoin={handleJoin} />
      ) : (
        <div className="flex h-full w-full relative">
          {/* Map takes full screen */}
          <div className="absolute inset-0 z-0">
            <MapComponent
              myPosition={myPosition}
              users={users}
              currentUserId={socket.id}
            />
          </div>

          {/* Sidebar Overlay */}
          <Sidebar
            users={users}
            currentUser={{ id: socket.id, username, room }}
            onLeave={handleLeave}
          />

          {/* Chat Component */}
          <Chat
            messages={messages}
            currentUsername={username}
            onSendMessage={handleSendMessage}
            isOpen={isChatOpen}
            setIsOpen={setIsChatOpen}
          />
        </div>
      )}
    </div>
  );
}

export default App;
