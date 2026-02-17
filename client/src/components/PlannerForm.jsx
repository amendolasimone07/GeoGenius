import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Sparkles, Search, Calendar, Smile, DollarSign, Navigation } from 'lucide-react';

const PlannerForm = ({ onGenerate, isExpanded }) => {
    const [destination, setDestination] = useState('');
    const [startingPoint, setStartingPoint] = useState('');
    const [budget, setBudget] = useState('Medium'); // 'Low', 'Medium', 'High'
    const [interests, setInterests] = useState('');
    const [duration, setDuration] = useState(3);
    const [vibe, setVibe] = useState('Balanced');

    const handleSubmit = (e) => {
        e.preventDefault();
        onGenerate({ destination, startingPoint, budget, interests, duration, vibe });
    };

    const inputClasses = "w-full p-4 pl-12 bg-white/10 border border-white/20 rounded-xl focus:ring-2 focus:ring-blue-400 focus:outline-none text-white placeholder-gray-400 transition-all duration-200 backdrop-blur-md hover:bg-white/20";
    const labelClasses = "block text-sm font-bold text-gray-200 mb-2 ml-1 tracking-wide";
    const iconClasses = "absolute left-4 top-1/2 transform -translate-y-1/2 text-blue-300 pointer-events-none";

    // Budget Options
    const budgetOptions = [
        { value: 'Low', label: '$', desc: 'Economy' },
        { value: 'Medium', label: '$$', desc: 'Balanced' },
        { value: 'High', label: '$$$', desc: 'Luxury' }
    ];

    return (
        <motion.form
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            onSubmit={handleSubmit}
            className={`glass-panel p-8 rounded-3xl shadow-2xl relative overflow-hidden group ${isExpanded ? 'w-full' : 'w-full max-w-2xl mx-auto'}`}
        >
            {/* Decorative Glow */}
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-500/30 rounded-full blur-3xl group-hover:bg-blue-500/50 transition-all duration-500" />
            <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-indigo-500/30 rounded-full blur-3xl group-hover:bg-indigo-500/50 transition-all duration-500" />

            <h2 className={`text-3xl font-extrabold text-white mb-8 text-center drop-shadow-lg ${isExpanded ? 'md:text-left' : ''}`}>
                Start Your Adventure
            </h2>

            <div className={`grid grid-cols-1 gap-6 ${isExpanded ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-2'}`}>

                {/* Starting Point */}
                <div className="relative">
                    <label className={labelClasses}>Starting Point</label>
                    <div className="relative group/input">
                        <Navigation className={iconClasses} size={20} />
                        <input
                            type="text"
                            className={inputClasses}
                            placeholder="e.g., Milan"
                            value={startingPoint}
                            onChange={(e) => setStartingPoint(e.target.value)}
                        />
                    </div>
                </div>

                {/* Destination */}
                <div className="relative md:col-span-2">
                    <label className={labelClasses}>Destination</label>
                    <div className="relative group/input">
                        <MapPin className={iconClasses} size={20} />
                        <input
                            type="text"
                            className={inputClasses}
                            placeholder="e.g., Kyoto, Japan"
                            value={destination}
                            onChange={(e) => setDestination(e.target.value)}
                            required
                        />
                    </div>
                </div>

                {/* Budget Meter */}
                <div className="relative">
                    <label className={labelClasses}>Budget</label>
                    <div className="flex bg-white/10 rounded-xl p-1 border border-white/20 backdrop-blur-md">
                        {budgetOptions.map((opt) => (
                            <button
                                key={opt.value}
                                type="button"
                                onClick={() => setBudget(opt.value)}
                                className={`flex-1 py-3 rounded-lg font-bold text-sm transition-all duration-200 border ${budget === opt.value ? 'bg-indigo-500 text-white border-indigo-400 shadow-lg' : 'bg-transparent text-gray-300 border-transparent hover:bg-white/10'}`}
                                title={opt.desc}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Duration */}
                <div className="relative">
                    <label className={labelClasses}>Duration (Days)</label>
                    <div className="relative group/input">
                        <Calendar className={iconClasses} size={20} />
                        <select
                            className={`${inputClasses} appearance-none cursor-pointer`}
                            value={duration}
                            onChange={(e) => setDuration(parseInt(e.target.value))}
                        >
                            {[1, 2, 3, 4, 5, 6, 7].map(num => (
                                <option key={num} value={num} className="text-gray-900">{num} Days</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Vibe */}
                <div className="relative">
                    <label className={labelClasses}>Travel Vibe</label>
                    <div className="relative group/input">
                        <Smile className={iconClasses} size={20} />
                        <select
                            className={`${inputClasses} appearance-none cursor-pointer`}
                            value={vibe}
                            onChange={(e) => setVibe(e.target.value)}
                        >
                            <option value="Adventurous" className="text-gray-900">Adventurous</option>
                            <option value="Relaxed" className="text-gray-900">Relaxed</option>
                            <option value="Romantic" className="text-gray-900">Romantic</option>
                            <option value="Cultural" className="text-gray-900">Cultural</option>
                            <option value="Family-friendly" className="text-gray-900">Family-friendly</option>
                            <option value="Balanced" className="text-gray-900">Balanced</option>
                        </select>
                    </div>
                </div>

                {/* Interests */}
                <div className="relative md:col-span-3">
                    <label className={labelClasses}>Interests</label>
                    <div className="relative group/input">
                        <Sparkles className={iconClasses} size={20} />
                        <input
                            type="text"
                            className={inputClasses}
                            placeholder="e.g., Ramen, Temples, Hiking"
                            value={interests}
                            onChange={(e) => setInterests(e.target.value)}
                            required
                        />
                    </div>
                </div>
            </div>

            <motion.button
                whileHover={{ scale: 1.02, boxShadow: "0 0 20px rgba(59, 130, 246, 0.5)" }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                className={`mt-8 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white py-4 px-8 rounded-xl shadow-lg font-bold text-lg flex items-center justify-center gap-3 tracking-wide uppercase transition-all duration-300 border border-white/10 ${!isExpanded && 'md:text-xl'}`}
            >
                <Search size={22} strokeWidth={2.5} />
                Generate GeoGenius Trip
            </motion.button>
        </motion.form>
    );
};

export default PlannerForm;
