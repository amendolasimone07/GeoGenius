import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, MapPin, Calendar, Download, Share2, Heart, CloudSun, Wind, Droplets, Sunrise, Sun, Moon } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const WeatherWidget = ({ destination }) => {
    // Mock weather data
    const temp = Math.floor(Math.random() * (30 - 15) + 15);
    const condition = ["Sunny", "Partly Cloudy", "Clear"][Math.floor(Math.random() * 3)];

    return (
        <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 flex items-center justify-between mb-6 backdrop-blur-sm">
            <div className="flex items-center gap-3">
                <div className="bg-white p-2 rounded-full shadow-sm">
                    <CloudSun className="text-orange-400 w-6 h-6" />
                </div>
                <div>
                    <div className="text-xs font-bold text-gray-500 uppercase tracking-wide">Current Weather</div>
                    <div className="font-bold text-gray-800 text-lg">{temp}°C, {condition}</div>
                </div>
            </div>
            <div className="text-right hidden sm:block">
                <div className="text-xs text-gray-400 flex items-center gap-1 justify-end"><Wind size={12} /> 12 km/h</div>
                <div className="text-xs text-gray-400 flex items-center gap-1 justify-end"><Droplets size={12} /> 40%</div>
            </div>
        </div>
    );
};

const ItineraryDisplay = ({ itinerary }) => {
    const [favorites, setFavorites] = useState(new Set());

    if (!itinerary) return null;

    const toggleFavorite = (id) => {
        const newFavs = new Set(favorites);
        if (newFavs.has(id)) newFavs.delete(id);
        else newFavs.add(id);
        setFavorites(newFavs);
    };

    const handleDownloadPDF = async () => {
        const element = document.getElementById('itinerary-content');
        const canvas = await html2canvas(element);
        const data = canvas.toDataURL('image/png');

        const pdf = new jsPDF();
        const imgProperties = pdf.getImageProperties(data);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProperties.height * pdfWidth) / imgProperties.width;

        pdf.addImage(data, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`${itinerary.destination}_Itinerary.pdf`);
    };

    const handleShare = () => {
        navigator.clipboard.writeText(`Check out my trip to ${itinerary.destination}!`);
        alert("Link copied to clipboard!");
    };

    const getTimeIcon = (timeString) => {
        const lower = timeString.toLowerCase();
        if (lower.includes('morning')) return <Sunrise size={14} className="text-orange-500" />;
        if (lower.includes('afternoon')) return <Sun size={14} className="text-yellow-500" />;
        if (lower.includes('evening') || lower.includes('night')) return <Moon size={14} className="text-indigo-400" />;
        return <Clock size={14} className="text-gray-400" />;
    };

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <div className="bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-xl border border-white/20 h-[600px] overflow-y-auto custom-scrollbar relative">

            {/* Header Actions */}
            <div className="flex justify-between items-start mb-6 sticky top-0 bg-white/95 z-20 pb-4 border-b border-gray-100 pt-2">
                <div>
                    <h2 className="text-3xl font-bold text-gray-800">{itinerary.destination}</h2>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs font-bold bg-indigo-100 text-indigo-700 px-2 py-1 rounded-md uppercase tracking-wider">{itinerary.vibe || 'Trip'}</span>
                        <p className="text-gray-500 flex items-center gap-2 text-sm">
                            <Calendar size={14} /> {itinerary.days.length} Days
                        </p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button onClick={handleShare} className="p-2 hover:bg-gray-100 rounded-full text-gray-600 transition" title="Share">
                        <Share2 size={20} />
                    </button>
                    <button onClick={handleDownloadPDF} className="p-2 hover:bg-blue-50 text-blue-600 rounded-full transition" title="Download PDF">
                        <Download size={20} />
                    </button>
                </div>
            </div>

            <WeatherWidget destination={itinerary.destination} />

            <div id="itinerary-content" className="p-2"> {/* ID for PDF Generation */}
                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="space-y-8"
                >
                    {itinerary.days.map((day) => (
                        <motion.div key={day.day} variants={item} className="relative pl-8 border-l-2 border-indigo-100 last:border-0">
                            {/* Day Bubble */}
                            <div className="absolute -left-[13px] top-0 bg-gradient-to-br from-blue-500 to-indigo-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shadow-md">
                                {day.day}
                            </div>

                            <h3 className="text-xl font-bold text-gray-800 mb-3 ml-2 flex items-center gap-2">
                                {day.theme}
                            </h3>

                            <div className="space-y-4">
                                {day.activities.map((activity, idx) => (
                                    <motion.div
                                        key={idx}
                                        whileHover={{ scale: 1.01, x: 4 }}
                                        className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 relative group"
                                    >
                                        <button
                                            onClick={() => toggleFavorite(activity.name)}
                                            className="absolute top-4 right-4 text-gray-300 hover:text-red-500 transition-colors"
                                        >
                                            <Heart size={18} fill={favorites.has(activity.name) ? "#ef4444" : "none"} className={favorites.has(activity.name) ? "text-red-500" : ""} />
                                        </button>

                                        <div className="flex justify-between items-start mb-2 pr-8">
                                            <h4 className="font-bold text-gray-900 text-lg">{activity.name}</h4>
                                        </div>
                                        <div className="flex gap-2 mb-3">
                                            <span className="text-xs font-bold bg-gray-50 text-gray-600 px-3 py-1 rounded-full flex items-center gap-2 border border-gray-100">
                                                {getTimeIcon(activity.time)}
                                                {activity.time}
                                            </span>
                                        </div>

                                        <p className="text-gray-600 text-sm leading-relaxed mb-3">{activity.description}</p>
                                        <div className="flex items-center gap-1 text-xs text-gray-400 font-medium">
                                            <MapPin size={12} />
                                            <span>{activity.coordinates ? `${activity.coordinates.lat.toFixed(4)}, ${activity.coordinates.lng.toFixed(4)}` : 'Location'}</span>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </div>
    );
};

export default ItineraryDisplay;
