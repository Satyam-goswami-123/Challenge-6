import { createContext, useContext, useState, useCallback } from 'react';
import { fetchAQI } from '../services/api';

const AQIContext = createContext(null);

export const AQIProvider = ({ children }) => {
  const [aqiData, setAqiData] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [city, setCity] = useState(localStorage.getItem('airaware_city') || 'Delhi');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastFetched, setLastFetched] = useState(null);

  const loadAQI = useCallback(async (targetCity) => {
    const target = targetCity || city;
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAQI(target);
      const { aqi, weather } = res.data.data;
      setAqiData(aqi);
      setWeatherData(weather);
      setCity(target);
      setLastFetched(new Date());
      localStorage.setItem('airaware_city', target);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load air quality data.');
    } finally {
      setLoading(false);
    }
  }, [city]);

  return (
    <AQIContext.Provider value={{ aqiData, weatherData, city, loading, error, lastFetched, loadAQI, setCity }}>
      {children}
    </AQIContext.Provider>
  );
};

export const useAQI = () => {
  const ctx = useContext(AQIContext);
  if (!ctx) throw new Error('useAQI must be used within AQIProvider');
  return ctx;
};
