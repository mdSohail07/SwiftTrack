// Haversine formula to calculate distance between two points on Earth
const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance in km
    return parseFloat(d.toFixed(2));
};

const deg2rad = (deg) => {
    return deg * (Math.PI / 180);
};

// Estimate ETA based on average speed (e.g., 40 km/h for city driving)
const calculateETA = (distanceKm, speedKmH = 40) => {
    if (distanceKm <= 0) return "0 min";
    const timeHours = distanceKm / speedKmH;
    const timeMinutes = Math.round(timeHours * 60);
    if (timeMinutes < 60) return `${timeMinutes} min`;
    const hours = Math.floor(timeMinutes / 60);
    const mins = timeMinutes % 60;
    return `${hours} hr ${mins} min`;
};

module.exports = { calculateDistance, calculateETA };
