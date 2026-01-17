import React, { useEffect, memo, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { calculateDistance, estimateETA, formatTimeAgo } from '../utils/helpers';
import { User as UserIcon } from 'lucide-react';

// Fix for default Leaflet marker icons
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom Dot Icons for a cleaner look
const createDotIcon = (color, size = 12, className = '') => {
    return L.divIcon({
        className: 'custom-dot-icon',
        html: `<div class="${className}" style="background-color: ${color}; width: ${size}px; height: ${size}px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 5px rgba(0,0,0,0.2);"></div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        popupAnchor: [0, -size / 2]
    });
};


const RecenterMap = ({ position }) => {
    const map = useMap();
    useEffect(() => {
        if (position) {
            map.setView([position.lat, position.lng], map.getZoom());
        }
    }, [position, map]);
    return null;
};

const useSmoothPosition = (targetPos) => {
    const [currentPos, setCurrentPos] = React.useState(targetPos);
    const frameRef = React.useRef();

    React.useEffect(() => {
        if (!targetPos) return;

        const startPos = currentPos || targetPos;
        const startTime = performance.now();
        const duration = 1000; // 1 second animation

        const animate = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Ease out quad
            const ease = 1 - (1 - progress) * (1 - progress);

            setCurrentPos({
                lat: startPos.lat + (targetPos.lat - startPos.lat) * ease,
                lng: startPos.lng + (targetPos.lng - startPos.lng) * ease
            });

            if (progress < 1) {
                frameRef.current = requestAnimationFrame(animate);
            }
        };

        frameRef.current = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(frameRef.current);
    }, [targetPos]);

    return currentPos;
};

const SmoothMarker = ({ user, myPosition, onUserClick }) => {
    const smoothPos = useSmoothPosition({ lat: user.lat, lng: user.lng });
    const dist = calculateDistance(myPosition, user);

    return (
        <Marker
            position={[smoothPos.lat, smoothPos.lng]}
            icon={createDotIcon('#FF8200', 14, 'pulse-marker-orange')}
        >
            <Tooltip direction="top" offset={[0, -10]} opacity={1}>
                <div className="font-bold text-[#FF8200] px-2 py-0.5">{user.username}</div>
            </Tooltip>
            <Popup className="custom-popup">
                <div className="p-6 min-w-[280px] bg-white">
                    <div className="flex items-center gap-4 mb-5 pb-5 border-b border-slate-100">
                        <div className="w-12 h-12 rounded-2xl bg-[#FFF7ED] flex items-center justify-center text-[#FF8200] font-bold text-xl border border-[#FFEDD5]">
                            {user.username[0].toUpperCase()}
                        </div>
                        <div className="flex flex-col">
                            <h4 className="font-bold text-[#0A2540] text-lg leading-none tracking-tight mb-1.5">{user.username}</h4>
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Partner</span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-6">
                        <div className="bg-slate-50 p-3 rounded-2xl text-center border border-slate-100">
                            <span className="block text-[9px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Distance</span>
                            <span className="text-sm font-bold text-[#0A2540]">{dist} km</span>
                        </div>
                        <div className="bg-[#FFF7ED] p-3 rounded-2xl text-center border border-[#FFEDD5]">
                            <span className="block text-[9px] font-bold text-[#FF8200] uppercase mb-1 tracking-wider">Est. Arrival</span>
                            <span className="text-sm font-bold text-[#FF8200]">{estimateETA(dist)} min</span>
                        </div>
                    </div>

                    <button
                        onClick={() => onUserClick(user)}
                        className="w-full bg-[#0A2540] text-white py-4 rounded-xl text-[11px] font-bold uppercase tracking-wider hover:bg-[#1A3F66] shadow-lg transition-all flex items-center justify-center gap-2.5 group"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.827-1.233L16 16.03l-4.173.01H4v-1.01h.01M21 12c0-4.418-4.03-8-9-8a9.863 9.863 0 00-4.827 1.233M4 12c0-4.418 4.03-8 9-8" />
                        </svg>
                        Send Message
                    </button>
                </div>
            </Popup>
        </Marker>
    );
};

const MapComponent = ({ myPosition, users, radius, onUserClick }) => {

    const nearbyUsers = users.filter(u => calculateDistance(myPosition, u) <= radius);

    if (!myPosition) return (
        <div className="h-full flex flex-col items-center justify-center bg-slate-50 text-slate-400 gap-4">
            <div className="w-10 h-10 border-4 border-slate-200 border-t-[#FF8200] rounded-full animate-spin"></div>
            <p className="font-bold text-xs uppercase tracking-widest">Acquiring GPS Signal...</p>
        </div>
    );

    return (
        <MapContainer
            center={[myPosition.lat, myPosition.lng]}
            zoom={14}
            className="h-full w-full z-0"
            zoomControl={false}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                opacity={0.7}
            />

            <RecenterMap position={myPosition} />

            {/* My Position Marker */}
            <Marker
                position={[myPosition.lat, myPosition.lng]}
                icon={createDotIcon('#0A2540', 16, 'pulse-marker-blue')}
            >
                <Tooltip direction="top" offset={[0, -10]} opacity={1}>
                    <div className="font-bold text-[#0A2540] px-2 py-0.5">Your Location</div>
                </Tooltip>
                <Popup className="custom-popup">
                    <div className="p-5 min-w-[200px] text-center bg-white">
                        <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-[#0A2540] border border-slate-100 mx-auto mb-3">
                            <UserIcon size={20} />
                        </div>
                        <h4 className="font-bold text-[#0A2540] text-sm uppercase tracking-tight mb-1">Base Console</h4>
                        <p className="text-[#FF8200] text-[10px] font-bold uppercase tracking-wider mb-4">Tracking Center</p>
                        <div className="bg-slate-50 py-2.5 rounded-xl border border-slate-100">
                            <span className="text-[10px] font-bold text-slate-400">GPS Sync: <span className="text-green-500">Active</span></span>
                        </div>
                    </div>
                </Popup>
            </Marker>

            {/* Range Indicator */}
            <Circle
                center={[myPosition.lat, myPosition.lng]}
                radius={radius * 1000}
                pathOptions={{
                    fillColor: '#FF8200',
                    fillOpacity: 0.04,
                    color: '#FF8200',
                    weight: 1.5,
                    dashArray: '8, 12',
                    opacity: 0.3
                }}
            />

            {/* Nearby Users */}
            {nearbyUsers.map((user) => (
                <SmoothMarker
                    key={user._id}
                    user={user}
                    myPosition={myPosition}
                    onUserClick={onUserClick}
                />
            ))}

            {/* Area Label */}
            <Popup position={[myPosition.lat + (radius * 0.009), myPosition.lng]} closeButton={false} autoClose={false} closeOnClick={false} className="radius-label">
                <div className="bg-[#0A2540] text-white px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-xl border border-white/20 whitespace-nowrap">
                    Active Sector: {radius} KM
                </div>
            </Popup>
        </MapContainer>
    );
};

export default memo(MapComponent);
