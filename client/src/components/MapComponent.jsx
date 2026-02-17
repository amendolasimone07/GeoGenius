import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import { getDistance } from 'geolib';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Component to handle map movement
const MapUpdater = ({ center }) => {
    const map = useMap();
    useEffect(() => {
        // Forcefly to the new center whenever the "center" prop changes
        if (center) {
            // console.log("Map flying to:", center);
            map.flyTo(center, 13, {
                animate: true,
                duration: 1.5
            });
        }
    }, [center, map]);
    return null;
};

const MapComponent = ({ itinerary }) => {
    // Default to Paris if no itinerary
    const [mapCenter, setMapCenter] = useState([48.8566, 2.3522]);
    const [markers, setMarkers] = useState([]);
    const [routeLines, setRouteLines] = useState([]);
    const [totalDistanceKm, setTotalDistanceKm] = useState(0);

    useEffect(() => {
        if (itinerary && itinerary.days) {
            // console.log("MapComponent received new itinerary for:", itinerary.destination);
            let newMarkers = [];
            let newLines = [];
            let dist = 0;
            let firstPoint = null;

            itinerary.days.forEach((day, dayIndex) => {
                const dayCoordinates = [];

                day.activities.forEach(activity => {
                    if (activity.coordinates) {
                        const pos = [activity.coordinates.lat, activity.coordinates.lng];

                        if (!firstPoint) firstPoint = pos;

                        newMarkers.push({
                            position: pos,
                            text: activity.name,
                            day: day.day
                        });
                        dayCoordinates.push(pos);
                    }
                });

                // Distance
                for (let i = 0; i < dayCoordinates.length - 1; i++) {
                    const from = dayCoordinates[i];
                    const to = dayCoordinates[i + 1];
                    const d = getDistance(
                        { latitude: from[0], longitude: from[1] },
                        { latitude: to[0], longitude: to[1] }
                    );
                    dist += d;
                }

                // Lines
                if (dayCoordinates.length > 1) {
                    newLines.push(
                        <Polyline
                            key={`line-${dayIndex}`}
                            positions={dayCoordinates}
                            pathOptions={{ color: '#3b82f6', weight: 4, opacity: 0.7, dashArray: '10, 10' }}
                        />
                    );
                }
            });

            setMarkers(newMarkers);
            setRouteLines(newLines);
            setTotalDistanceKm(dist);

            if (firstPoint) {
                // console.log("Setting map center to:", firstPoint);
                setMapCenter(firstPoint);
            }
        }
    }, [itinerary]);


    return (
        <div className="h-[600px] w-full rounded-2xl overflow-hidden shadow-2xl border border-white/20 relative group">
            <MapContainer
                center={mapCenter}
                zoom={13}
                scrollWheelZoom={false}
                style={{ height: '100%', width: '100%' }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* The updater component listens to state changes */}
                <MapUpdater center={mapCenter} />

                {routeLines}

                {markers.map((marker, idx) => (
                    <Marker key={idx} position={marker.position}>
                        <Popup className="custom-popup">
                            <div className="text-center font-sans">
                                <strong className="text-indigo-600 block mb-1">Day {marker.day}</strong>
                                {marker.text}
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>

            {/* Logistics Overlay */}
            {itinerary && (
                <div className="absolute bottom-6 right-6 z-[400] bg-white/90 backdrop-blur-md px-4 py-3 rounded-xl shadow-lg border border-gray-100 flex flex-col items-end">
                    <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Estimated Travel</span>
                    <div className="text-indigo-600 font-extrabold text-xl">
                        {(totalDistanceKm / 1000).toFixed(1)} <span className="text-sm">km</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MapComponent;
