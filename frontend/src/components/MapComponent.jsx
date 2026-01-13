import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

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

// Custom red icon for other users
const OtherUserIcon = L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const RecenterMap = ({ position }) => {
    const map = useMap();
    useEffect(() => {
        if (position) {
            map.setView(position, map.getZoom());
        }
    }, [position, map]);
    return null;
};

// Custom Icons Generator
const getVehicleIcon = (type) => {
    let emoji = '🛵';
    if (type === 'car') emoji = '🚗';
    if (type === 'truck') emoji = '🚚';

    return L.divIcon({
        className: 'custom-vehicle-icon',
        html: `<div style="font-size: 30px; filter: drop-shadow(0 0 5px rgba(0,0,0,0.3));">${emoji}</div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 20],
        popupAnchor: [0, -20]
    });
};

const MapComponent = ({ myPosition, users, currentUserId }) => {
    return (
        <div className="h-full w-full">
            {myPosition ? (
                <MapContainer center={myPosition} zoom={15} scrollWheelZoom={true} className="h-full w-full z-0">
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    {/* My Marker */}
                    <Marker position={myPosition}>
                        <Popup>
                            <div className="font-bold">You are here</div>
                        </Popup>
                    </Marker>
                    <RecenterMap position={myPosition} />

                    {/* Other Users Markers */}
                    {users.map((user) => {
                        if (user.id === currentUserId) return null;

                        return (
                            <Marker
                                key={user.id}
                                position={[user.lat, user.lng]}
                                icon={getVehicleIcon(user.vehicle)}
                            >
                                <Popup>
                                    <div className="text-center">
                                        <h3 className="font-bold">{user.username}</h3>
                                        <p className="text-xl my-1">{user.vehicle === 'car' ? '🚗' : user.vehicle === 'truck' ? '🚚' : '🛵'}</p>
                                        {user.distance && <p className="text-blue-600 font-bold">{user.distance} km away</p>}
                                        {user.eta && <p className="text-gray-500 text-sm">ETA: {user.eta}</p>}
                                    </div>
                                </Popup>
                            </Marker>
                        );
                    })}
                </MapContainer>
            ) : (
                <div className="flex items-center justify-center h-full bg-gray-100">
                    <div className="animate-pulse text-xl font-semibold text-gray-500">
                        Acquiring your GPS location...
                    </div>
                </div>
            )}
        </div>
    );
};

export default MapComponent;
