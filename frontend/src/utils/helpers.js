// Haversine formula to calculate distance between two points in KM
export const calculateDistance = (p1, p2) => {
    if (!p1 || !p2) return 0;
    const R = 6371; // Earth's radius in km
    const dLat = (p2.lat - p1.lat) * Math.PI / 180;
    const dLon = (p2.lng - p1.lng) * Math.PI / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(p1.lat * Math.PI / 180) * Math.cos(p2.lat * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return parseFloat((R * c).toFixed(2));
};

// Simple ETA calculation based on average speed of 30 km/h
export const estimateETA = (distanceKm) => {
    if (distanceKm <= 0) return 0;
    const averageSpeedKmh = 30;
    const timeHours = distanceKm / averageSpeedKmh;
    const timeMinutes = Math.round(timeHours * 60);
    return timeMinutes;
};

// Format seconds into "X sec ago" or "X min ago"
export const formatTimeAgo = (lastUpdated) => {
    if (!lastUpdated) return 'Never';
    const seconds = Math.floor((new Date() - new Date(lastUpdated)) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    return `${Math.floor(seconds / 60)}m ago`;
};
