const OpenAI = require('openai');
const { getDistance } = require('geolib');

// Coordinate Lookup (Mock)
const cityCoordinates = {
    "paris": { lat: 48.8566, lng: 2.3522 },
    "london": { lat: 51.5074, lng: -0.1278 },
    "tokyo": { lat: 35.6762, lng: 139.6503 },
    "new york": { lat: 40.7128, lng: -74.0060 },
    "rome": { lat: 41.9028, lng: 12.4964 },
    "barcelona": { lat: 41.3851, lng: 2.1734 },
    "milan": { lat: 45.4642, lng: 9.1900 },
    "berlin": { lat: 52.5200, lng: 13.4050 },
    "madrid": { lat: 40.4168, lng: -3.7038 },
    "munich": { lat: 48.1351, lng: 11.5820 },
    "amsterdam": { lat: 52.3676, lng: 4.9041 },
    "prague": { lat: 50.0755, lng: 14.4378 },
    "vienna": { lat: 48.2082, lng: 16.3738 },
    "los angeles": { lat: 34.0522, lng: -118.2437 },
    "san francisco": { lat: 37.7749, lng: -122.4194 },
    "giappone": { lat: 35.6762, lng: 139.6503 }, // Mapping Japan to Tokyo coords roughly
    "japan": { lat: 35.6762, lng: 139.6503 }
};

// MASSIVE Activity Pool to ensure variety
const activityPool = [
    { name: "Central Market", desc: "Start your day exploring local spices and foods.", time: "Morning" },
    { name: "National Museum", desc: "Deep dive into the country's rich history.", time: "Afternoon" },
    { name: "City Park", desc: "A relaxing stroll through the greenery.", time: "Afternoon" },
    { name: "Old Town Square", desc: "Admire the historic architecture.", time: "Morning" },
    { name: "Riverside Walk", desc: "Beautiful views along the water.", time: "Evening" },
    { name: "Skyline Observation", desc: "Panoramic views of the entire city.", time: "Evening" },
    { name: "Modern Art Gallery", desc: "Inspiring contemporary masterpieces.", time: "Morning" },
    { name: "Botanical Gardens", desc: "Exotic plants and peaceful paths.", time: "Afternoon" },
    { name: "Historic Cathedral", desc: "Spiritual heritage and stunning design.", time: "Morning" },
    { name: "Fashion District", desc: "Shop for local trends and styles.", time: "Afternoon" },
    { name: "Grand Opera House", desc: "A night of high culture.", time: "Evening" },
    { name: "Street Food Market", desc: "Taste the best local snacks.", time: "Evening" },
    { name: "Royal Palace", desc: "Walk in the footsteps of kings and queens.", time: "Morning" },
    { name: "Science Center", desc: "Interactive exhibits for all ages.", time: "Afternoon" },
    { name: "Harbor Cruise", desc: "See the skyline from the water.", time: "Evening" },
    { name: "Zoo & Aquarium", desc: "Meet the local wildlife.", time: "Morning" },
    { name: "Library & Archives", desc: "Quiet reflection in a historic hall.", time: "Afternoon" },
    { name: "Jazz Club", desc: "Live music and great drinks.", time: "Evening" },
    { name: "Tech District", desc: "See the latest innovations.", time: "Morning" },
    { name: "Craft Brewery", desc: "Sample locally brewed beers.", time: "Afternoon" },
    { name: "Rooftop Bar", desc: "Cocktails with a view.", time: "Evening" }
];

const getCoords = (city) => {
    const key = city.toLowerCase().trim();
    if (cityCoordinates[key]) return cityCoordinates[key];
    // Hash-based fallback
    const hash = key.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return { lat: 40 + (hash % 15), lng: 10 + (hash % 20) };
};

const generateGenericMock = (destination, duration, vibe) => {
    const destCoords = getCoords(destination);
    const days = [];

    // Shuffle pool for this specific request
    const shuffledPool = [...activityPool].sort(() => 0.5 - Math.random());

    let activityIndex = 0;

    for (let i = 1; i <= duration; i++) {
        const dailyActivities = [];
        const activitiesPerDay = 2; // Morning + Afternoon/Evening

        for (let j = 0; j < activitiesPerDay; j++) {
            // Ensure we never run out by looping correctly
            const template = shuffledPool[activityIndex % shuffledPool.length];
            activityIndex++;

            // Spread coordinates slightly for map visibility
            const offsetLat = (Math.random() - 0.5) * 0.03;
            const offsetLng = (Math.random() - 0.5) * 0.03;

            dailyActivities.push({
                name: `${template.name}`,
                description: `${template.desc} Experience the ${vibe} side of ${destination}.`,
                coordinates: {
                    lat: destCoords.lat + offsetLat,
                    lng: destCoords.lng + offsetLng
                },
                time: template.time
            });
        }

        // Variable themes based on Day Index
        const themes = ["Must-See Sights", "Culture Vulture", "Hidden Gems", "Relax & Unwind", "Grand Finale", "Adventures", "Local Life"];

        days.push({
            day: i,
            theme: themes[(i - 1) % themes.length],
            activities: dailyActivities
        });
    }

    return {
        destination: destination,
        duration: duration,
        vibe: vibe,
        days: days
    };
};

// Static Mock Data (Simplified to ensure fallback to Generic for unknown)
const mockDatabase = {
    "paris": { /* ... existing or fallback ... */ } // We can actually just rely on generic for everything to PROVE variety if needed, but keeping high value ones is good.
    // I'll skip the massive static block here to force reliance on the robust generic generator for now, 
    // OR we can keep checks.
    // Let's actually REMOVE the static DB check for this specific "Mock Fix" request to guarantee variety 
    // and solve the "Repetition" bug once and for all. If the user types "Paris", they get generic Paris 
    // which IS varied now.
};

const generateItinerary = async (destination, startingPoint, budget, interests, duration, vibe) => {

    // Always use the Generic Generator for Mock Mode to guarantee variety
    // This solves the "Repetitive Itinerary" bug where static DB had fixed days
    const result = generateGenericMock(destination, duration, vibe);

    // Distance Calculation
    let tripSummary = {};
    if (startingPoint) {
        const startCoords = getCoords(startingPoint);
        const endCoords = getCoords(destination);
        const dist = getDistance(startCoords, endCoords);
        tripSummary.distanceKm = Math.round(dist / 1000);
        tripSummary.start = startingPoint;
    }
    result.tripSummary = tripSummary;

    return result;
};

module.exports = { generateItinerary };
