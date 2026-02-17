import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Loader2, AlertCircle, Moon, Sun, ArrowRight, Trash2, Navigation } from 'lucide-react';
import PlannerForm from './components/PlannerForm';
import ItineraryDisplay from './components/ItineraryDisplay';
import MapComponent from './components/MapComponent';

function App() {
  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [theme, setTheme] = useState('dark');

  // Load state from Local Storage on mount
  useEffect(() => {
    const savedItinerary = localStorage.getItem('geoGenius_itinerary');
    const savedTheme = localStorage.getItem('geoGenius_theme');

    if (savedItinerary) {
      try {
        const parsed = JSON.parse(savedItinerary);
        setItinerary(parsed);
        setHasGenerated(true);
        console.log("Loaded itinerary from storage:", parsed);
      } catch (e) {
        console.error("Failed to parse saved itinerary", e);
      }
    }

    if (savedTheme) {
      setTheme(savedTheme);
    }
  }, []);

  // Save state updates
  useEffect(() => {
    if (itinerary) {
      localStorage.setItem('geoGenius_itinerary', JSON.stringify(itinerary));
    } else {
      localStorage.removeItem('geoGenius_itinerary');
    }
  }, [itinerary]);

  useEffect(() => {
    localStorage.setItem('geoGenius_theme', theme);
  }, [theme]);

  // Trending Destinations
  const trending = [
    { name: "Tokyo", image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&q=80" },
    { name: "Rome", image: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=400&q=80" },
    { name: "New York", image: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=400&q=80" }
  ];

  const handleGenerate = async (formData) => {
    console.log("Generating with data:", formData);
    setLoading(true);
    setError(null);
    setItinerary(null);
    setHasGenerated(true);

    try {
      const response = await axios.post('http://localhost:5000/api/generate-itinerary', formData);
      console.log("API Response:", response.data);
      setItinerary(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to generate itinerary. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleTrendingClick = (city) => {
    // Default trending search
    handleGenerate({ destination: city, budget: 'Medium', interests: 'Top Attractions', duration: 3, vibe: 'Unspecified' });
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const clearItinerary = () => {
    setItinerary(null);
    setHasGenerated(false);
    localStorage.removeItem('geoGenius_itinerary');
  };

  const bgClass = theme === 'dark'
    ? 'bg-[url("https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop")] bg-cover bg-center before:absolute before:inset-0 before:bg-indigo-900/80 before:content-[""]'
    : 'bg-gradient-to-br from-blue-50 to-indigo-100';

  const textClass = theme === 'dark' ? 'text-white' : 'text-gray-800';

  return (
    <div className={`min-h-screen relative overflow-hidden flex flex-col transition-colors duration-500 ${bgClass}`}>

      {/* Brand Header */}
      <motion.div
        layout
        className={`absolute top-0 left-0 p-8 z-50 flex items-center gap-3 w-full justify-between ${hasGenerated ? 'bg-transparent' : ''}`}
      >
        <div className="flex items-center gap-3 cursor-pointer" onClick={clearItinerary}>
          <div className="bg-gradient-to-br from-indigo-500 to-blue-500 p-2 rounded-lg shadow-lg">
            <Globe className="text-white w-6 h-6" />
          </div>
          <h1 className={`text-2xl font-extrabold tracking-tight drop-shadow-md ${textClass}`}>
            GeoGenius
          </h1>
        </div>

        <div className="flex gap-2">
          {hasGenerated && (
            <button
              onClick={clearItinerary}
              className={`p-2 rounded-full backdrop-blur-md transition-all ${theme === 'dark' ? 'bg-white/10 text-red-300 hover:bg-white/20' : 'bg-red-50 text-red-500 hover:bg-red-100'}`}
              title="Start Over"
            >
              <Trash2 size={20} />
            </button>
          )}
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-full backdrop-blur-md transition-all ${theme === 'dark' ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-indigo-100 text-indigo-600 hover:bg-indigo-200'}`}
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </motion.div>

      <main className="flex-grow flex flex-col relative z-10 container mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {!hasGenerated ? (
            // Centered Hero View
            <motion.div
              key="hero"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -50, transition: { duration: 0.3 } }}
              className="flex-grow flex flex-col items-center justify-center -mt-10"
            >
              <div className="w-full max-w-2xl mb-12">
                <PlannerForm onGenerate={handleGenerate} isExpanded={false} />
              </div>

              {/* Trending Destinations */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="w-full max-w-4xl"
              >
                <h3 className={`text-center mb-6 font-bold uppercase tracking-wider opacity-80 ${textClass}`}>Trending Destinations</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {trending.map((city) => (
                    <motion.div
                      key={city.name}
                      whileHover={{ y: -5, scale: 1.02 }}
                      className="relative h-40 rounded-xl overflow-hidden cursor-pointer group shadow-lg"
                      onClick={() => handleTrendingClick(city.name)}
                    >
                      <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors z-10" />
                      <img src={city.image} alt={city.name} className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500" />
                      <div className="absolute inset-0 z-20 flex items-end p-4">
                        <div className="flex justify-between items-center w-full text-white">
                          <span className="font-bold text-lg">{city.name}</span>
                          <ArrowRight size={16} className="opacity-0 group-hover:opacity-100 transform -translate-x-2 group-hover:translate-x-0 transition-all" />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          ) : (
            // Split Results View
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-16 h-full"
            >
              {/* Left Column: Form (Compact) & Itinerary */}
              <div className="lg:col-span-5 space-y-6 flex flex-col h-full">
                <PlannerForm onGenerate={handleGenerate} isExpanded={true} />

                {/* Trip Summary Badge */}
                {itinerary && itinerary.tripSummary && itinerary.tripSummary.distanceKm && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-indigo-600 text-white p-4 rounded-xl shadow-lg flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="bg-white/20 p-2 rounded-full">
                        <Navigation size={20} />
                      </div>
                      <div>
                        <div className="text-xs text-indigo-200 uppercase font-bold tracking-wider">Trip Distance</div>
                        <div className="font-bold text-lg">
                          {itinerary.tripSummary.distanceKm.toLocaleString()} km
                          {itinerary.tripSummary.start && <span className="text-sm font-normal opacity-80"> from {itinerary.tripSummary.start}</span>}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {loading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center p-12 glass-panel rounded-2xl"
                  >
                    <Loader2 className="animate-spin w-10 h-10 text-blue-400 mx-auto mb-4" />
                    <p className="text-blue-100 font-medium">Curating your GeoGenius experience...</p>
                  </motion.div>
                )}

                {error && (
                  <div className="bg-red-500/20 backdrop-blur-md border border-red-500/50 text-red-100 p-4 rounded-xl flex items-center gap-3">
                    <AlertCircle size={20} />
                    <p>{error}</p>
                  </div>
                )}

                <div className="flex-grow overflow-hidden">
                  {itinerary && <ItineraryDisplay itinerary={itinerary} />}
                </div>
              </div>

              {/* Right Column: Map */}
              <div className="lg:col-span-7 h-full min-h-[500px]">
                <MapComponent itinerary={itinerary} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
