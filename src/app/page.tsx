"use client"

import React, { useState } from 'react';
import { Search, MapPin, Eye, Wind, Droplets, Gauge, Sun, Moon, Cloud, CloudRain, CloudSnow, Zap } from 'lucide-react';

const WeatherApp = () => {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Correct way to access environment variable in Next.js
  const API_KEY = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;

  const getWeatherIcon = (condition: string, isDay = true) => {
    const iconClass = "w-16 h-16 text-white drop-shadow-lg";
    
    switch(condition?.toLowerCase()) {
      case 'clear':
        return isDay ? <Sun className={iconClass} /> : <Moon className={iconClass} />;
      case 'clouds':
        return <Cloud className={iconClass} />;
      case 'rain':
      case 'drizzle':
        return <CloudRain className={iconClass} />;
      case 'snow':
        return <CloudSnow className={iconClass} />;
      case 'thunderstorm':
        return <Zap className={iconClass} />;
      default:
        return <Sun className={iconClass} />;
    }
  };

  const getBackgroundClass = (condition: string, isDay = true) => {
    const baseClasses = "min-h-screen transition-all duration-1000 ease-in-out";
    
    switch(condition?.toLowerCase()) {
      case 'clear':
        return isDay 
          ? `${baseClasses} bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600`
          : `${baseClasses} bg-gradient-to-br from-purple-900 via-blue-900 to-black`;
      case 'clouds':
        return `${baseClasses} bg-gradient-to-br from-gray-400 via-gray-500 to-gray-600`;
      case 'rain':
      case 'drizzle':
        return `${baseClasses} bg-gradient-to-br from-gray-700 via-gray-800 to-gray-900`;
      case 'snow':
        return `${baseClasses} bg-gradient-to-br from-blue-100 via-blue-200 to-blue-300`;
      case 'thunderstorm':
        return `${baseClasses} bg-gradient-to-br from-purple-900 via-gray-800 to-black`;
      case 'mist':
      case 'fog':
        return `${baseClasses} bg-gradient-to-br from-gray-300 via-gray-400 to-gray-500`;
      default:
        return `${baseClasses} bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600`;
    }
  };

  const fetchWeather = async (cityName: string) => {
    if (!cityName.trim()) {
      setError('Please enter a city name');
      return;
    }

    if (!API_KEY) {
      setError('API key is missing. Please add NEXT_PUBLIC_OPENWEATHER_API_KEY to your .env.local file.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${API_KEY}&units=metric`
      );

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('City not found');
        } else if (response.status === 401) {
          throw new Error('Invalid API key. Please check your .env.local file.');
        } else {
          throw new Error('Failed to fetch weather data');
        }
      }

      const data = await response.json();
      setWeather(data);
      setCity('');
      console.log('Weather data:', data);
      
    } catch (err: any) {
      setError(err.message);
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchWeather(city);
  };

  // Demo data for preview
  const demoWeather = {
    name: "London",
    sys: { country: "GB" },
    main: {
      temp: 18,
      feels_like: 17,
      humidity: 72,
      pressure: 1013
    },
    weather: [{
      main: "Clouds",
      description: "scattered clouds",
      icon: "03d"
    }],
    wind: { speed: 4.2 },
    visibility: 10000,
    dt: Date.now() / 1000
  };

  const displayWeather = weather || demoWeather;
  const currentTime = new Date().getHours();
  const isDay = currentTime >= 6 && currentTime < 18;
  
  return (
    <div className={displayWeather ? getBackgroundClass(displayWeather.weather[0].main, isDay) : "min-h-screen bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600"}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 drop-shadow-lg">
            Weather Forecast
          </h1>
          <p className="text-white/80 text-lg">Get current weather information for any city</p>
        </div>

        {/* Search Form */}
        <div className="max-w-md mx-auto mb-8">
          <form onSubmit={handleSubmit}>
            <div className="relative">
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Enter city name..."
                className="w-full px-4 py-3 pr-12 rounded-lg bg-white/20 backdrop-blur-sm border border-white/30 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent"
              />
              <button
                type="submit"
                disabled={loading}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 text-white hover:bg-white/20 rounded-lg transition-colors disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <Search className="w-5 h-5" />
                )}
              </button>
            </div>
          </form>
        </div>

        {/* API Key Notice */}
        {!API_KEY && (
          <div className="max-w-2xl mx-auto mb-6 p-4 bg-yellow-500/20 backdrop-blur-sm border border-yellow-400/30 rounded-lg">
            <p className="text-white text-center">
              <strong>Setup Required:</strong> Add your OpenWeather API key to .env.local file.
              <br />
              <code className="text-sm">NEXT_PUBLIC_OPENWEATHER_API_KEY=your_api_key_here</code>
            </p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="max-w-md mx-auto mb-6 p-4 bg-red-500/20 backdrop-blur-sm border border-red-400/30 rounded-lg">
            <p className="text-white text-center">{error}</p>
          </div>
        )}

        {/* Weather Display */}
        {displayWeather && (
          <div className="max-w-4xl mx-auto">
            {/* Main Weather Card */}
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-8 mb-6 border border-white/30">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-bold text-white mb-2 flex items-center">
                    <MapPin className="w-6 h-6 mr-2" />
                    {displayWeather.name}, {displayWeather.sys.country}
                  </h2>
                  <p className="text-white/80 capitalize text-lg">
                    {displayWeather.weather[0].description}
                  </p>
                </div>
                <div className="text-right">
                  {getWeatherIcon(displayWeather.weather[0].main, isDay)}
                </div>
              </div>

              <div className="flex items-end justify-between">
                <div>
                  <div className="text-6xl md:text-7xl font-bold text-white mb-2">
                    {Math.round(displayWeather.main.temp)}°C
                  </div>
                  <p className="text-white/80 text-lg">
                    Feels like {Math.round(displayWeather.main.feels_like)}°C
                  </p>
                </div>
                <div className="text-right text-white/80">
                  <p className="text-sm">
                    {new Date().toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                  <p className="text-sm">
                    {new Date().toLocaleTimeString('en-US', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </p>
                </div>
              </div>
            </div>

            {/* Weather Details Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6 border border-white/30">
                <div className="flex items-center mb-2">
                  <Wind className="w-5 h-5 text-white mr-2" />
                  <span className="text-white/80 text-sm">Wind Speed</span>
                </div>
                <div className="text-2xl font-bold text-white">
                  {displayWeather.wind.speed} <span className="text-sm font-normal">m/s</span>
                </div>
              </div>

              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6 border border-white/30">
                <div className="flex items-center mb-2">
                  <Droplets className="w-5 h-5 text-white mr-2" />
                  <span className="text-white/80 text-sm">Humidity</span>
                </div>
                <div className="text-2xl font-bold text-white">
                  {displayWeather.main.humidity}<span className="text-sm font-normal">%</span>
                </div>
              </div>

              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6 border border-white/30">
                <div className="flex items-center mb-2">
                  <Gauge className="w-5 h-5 text-white mr-2" />
                  <span className="text-white/80 text-sm">Pressure</span>
                </div>
                <div className="text-2xl font-bold text-white">
                  {displayWeather.main.pressure} <span className="text-sm font-normal">hPa</span>
                </div>
              </div>

              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6 border border-white/30">
                <div className="flex items-center mb-2">
                  <Eye className="w-5 h-5 text-white mr-2" />
                  <span className="text-white/80 text-sm">Visibility</span>
                </div>
                <div className="text-2xl font-bold text-white">
                  {(displayWeather.visibility / 1000).toFixed(1)} <span className="text-sm font-normal">km</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-12">
          <p className="text-white/60 text-sm">
            Powered by OpenWeather API
          </p>
        </div>
      </div>
    </div>
  );
};

export default WeatherApp;