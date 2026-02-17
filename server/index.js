const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { generateItinerary } = require('./services/aiService');

dotenv.config();

const app = express();
// User requested Port 5000
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Travel Planner API is running on Port ' + port);
});

app.post('/api/generate-itinerary', async (req, res) => {
    console.log("Received request:", req.body);
    const { destination, startingPoint, budget, interests, duration, vibe } = req.body;

    if (!destination) {
        return res.status(400).json({ error: 'Missing destination' });
    }

    const days = duration || 3;
    const mood = vibe || 'Balanced';
    const budg = budget || 'Medium';
    const ints = interests || 'General';
    const start = startingPoint || null;

    try {
        const itinerary = await generateItinerary(destination, start, budg, ints, days, mood);
        console.log("Generated Itinerary for", destination);
        res.json(itinerary);
    } catch (error) {
        console.error("Server Error:", error);
        res.status(500).json({ error: 'Failed to generate itinerary.' });
    }
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
