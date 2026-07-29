import { useState } from "react";
import { Search, MapPin, Cloud, CloudSun, Sun } from "lucide-react";
import bgImage from "./assets/sky.png";
import "./App.css";

function App() {
  const [cityOne, setCityOne] = useState("");
  const [cityTwo, setCityTwo] = useState("");
  const [weatherData, setWeatherData] = useState([]);
  const [forecast, setForecast] = useState([]);
  const [activeDay, setActiveDay] = useState(2);
  const [error, setError] = useState("");

  async function fetchWeather(cityName) {
    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${cityName}&count=1`
    );

    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error(`${cityName} not found`);
    }

    const place = geoData.results[0];

    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max&timezone=auto`
    );

    const weather = await weatherResponse.json();

    return {
      city: place.name,
      country: place.country_code,
      temp: Math.round(weather.current.temperature_2m),
      humidity: weather.current.relative_humidity_2m,
      precipitation: weather.current.precipitation,
      wind: weather.current.wind_speed_10m,
      code: weather.current.weather_code,
      daily: weather.daily,
    };
  }

  async function handleSearch() {
    if (!cityOne.trim() || !cityTwo.trim()) {
      setError("Please enter both city names");
      return;
    }

    try {
      setError("");

      const results = await Promise.all([
        fetchWeather(cityOne),
        fetchWeather(cityTwo),
      ]);

      setWeatherData(results);

      const firstCityForecast = results[0].daily.time
        .slice(1, 5)
        .map((date, index) => ({
          day: new Date(date).toLocaleDateString("en-US", {
            weekday: "long",
          }),
          temp: Math.round(results[0].daily.temperature_2m_max[index + 1]),
          code: results[0].daily.weather_code[index + 1],
        }));

      setForecast(firstCityForecast);
      setActiveDay(2);
    } catch (err) {
      setError(err.message);
      setWeatherData([]);
      setForecast([]);
    }
  }

  function getDescription(code) {
    if (code === 0) return "clear sky";
    if (code <= 3) return "scattered clouds";
    if (code <= 48) return "cloudy";
    if (code <= 67) return "rainy";
    if (code <= 77) return "snowy";
    if (code <= 82) return "showers";
    return "thunderstorm";
  }

  function WeatherIcon({ code, size = 42 }) {
    if (code === 0) return <Sun size={size} />;
    if (code <= 3) return <CloudSun size={size} />;
    return <Cloud size={size} />;
  }

  return (
    <div
      className="weather-page"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      <div className="weather-box">
        <h1 className="title">Weather App</h1>

        <div className="search-row">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Enter first city"
              value={cityOne}
              onChange={(e) => setCityOne(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
            />
          </div>

          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Enter second city"
              value={cityTwo}
              onChange={(e) => setCityTwo(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
            />
          </div>

          <button className="search-button" onClick={handleSearch}>
            Search
          </button>
        </div>

        {error && <p className="error">{error}</p>}

        {weatherData.length === 2 && (
          <>
            <div className="main-card">
              <div className="compare-weather">
                {weatherData.map((weather) => (
                  <div className="city-section" key={weather.city}>
                    <div>
                      <h2>
                        {new Date().toLocaleDateString("en-US", {
                          weekday: "long",
                        })}
                      </h2>

                      <div className="date-location">
                        <p>{new Date().toDateString()}</p>
                        <p className="location">
                          <MapPin size={15} />
                          {weather.city}, {weather.country}
                        </p>
                      </div>
                    </div>

                    <div className="temperature-box">
                      <WeatherIcon code={weather.code} />
                      <h3>{weather.temp}°C</h3>
                      <p>{getDescription(weather.code)}</p>
                    </div>

                    <div className="details city-details">
                      <p>Precipitation : {weather.precipitation}%</p>
                      <p>Humidity : {weather.humidity}%</p>
                      <p>Wind Speed : {weather.wind} km/h</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="forecast-grid">
              {forecast.map((item, index) => (
                <button
                  type="button"
                  className={
                    activeDay === index
                      ? "forecast-card active"
                      : "forecast-card"
                  }
                  key={item.day}
                  onClick={() => setActiveDay(index)}
                >
                  <h4>{item.day}</h4>
                  <WeatherIcon code={item.code} size={22} />
                  <p>{item.temp}°C</p>
                  <span>{getDescription(item.code)}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;