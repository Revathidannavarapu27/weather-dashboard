
const weatherForm = document.getElementById("weatherForm");
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const statusText = document.getElementById("status");
const weatherResult = document.getElementById("weatherResult");

const API = {
    geocoding: "https://geocoding-api.open-meteo.com/v1/search",
    forecast: "https://api.open-meteo.com/v1/forecast"
};

// Weather codes and descriptions
const weatherCodes = {
    0:  { label: "Clear Sky", icon: "☀️" },
    1:  { label: "Mainly Clear", icon: "🌤️" },
    2:  { label: "Partly Cloudy", icon: "⛅" },
    3:  { label: "Overcast", icon: "☁️" },
    45: { label: "Fog", icon: "🌫️" },
    48: { label: "Rime Fog", icon: "🌫️" },
    51: { label: "Light Drizzle", icon: "🌦️" },
    53: { label: "Moderate Drizzle", icon: "🌦️" },
    55: { label: "Dense Drizzle", icon: "🌧️" },
    56: { label: "Freezing Drizzle", icon: "🌧️" },
    57: { label: "Heavy Freezing Drizzle", icon: "🌧️" },
    61: { label: "Slight Rain", icon: "🌧️" },
    63: { label: "Moderate Rain", icon: "🌧️" },
    65: { label: "Heavy Rain", icon: "🌧️" },
    66: { label: "Freezing Rain", icon: "🌧️" },
    67: { label: "Heavy Freezing Rain", icon: "🌧️" },
    71: { label: "Slight Snow", icon: "🌨️" },
    73: { label: "Moderate Snow", icon: "❄️" },
    75: { label: "Heavy Snow", icon: "❄️" },
    77: { label: "Snow Grains", icon: "❄️" },
    80: { label: "Rain Showers", icon: "🌦️" },
    81: { label: "Moderate Rain Showers", icon: "🌧️" },
    82: { label: "Heavy Rain Showers", icon: "⛈️" },
    85: { label: "Snow Showers", icon: "🌨️" },
    86: { label: "Heavy Snow Showers", icon: "❄️" },
    95: { label: "Thunderstorm", icon: "⛈️" },
    96: { label: "Thunderstorm with Hail", icon: "⛈️" },
    99: { label: "Heavy Thunderstorm with Hail", icon: "⛈️" }
};

// Return weather details for a weather code
function getWeatherInfo(code) {
    return weatherCodes[code] || {
        label: "Unknown Weather",
        icon: "🌡️"
    };
}

// Find city using geocoding API
async function findCity(name) {

    const url = `${API.geocoding}?name=${encodeURIComponent(name)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Network problem. City search is unavailable.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please enter a valid city name.");
    }

    const city = data.results[0];

    return {
        name: city.name,
        country: city.country || "",
        latitude: city.latitude,
        longitude: city.longitude
    };
}

// Fetch current weather and five-day forecast
async function getWeather(latitude, longitude) {

    const url =
        `${API.forecast}?latitude=${latitude}` +
        `&longitude=${longitude}` +
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
        `&forecast_days=5&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Network problem. Could not load weather data.");
    }

    return await response.json();
}

// Display current weather
function displayCurrentWeather(city, weather) {

    const current = weather.current;
    const info = getWeatherInfo(current.weather_code);

    document.getElementById("cityName").textContent =
        `${city.name}, ${city.country}`;

    document.getElementById("currentDate").textContent =
        new Date(current.time).toLocaleDateString("en-IN", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });

    document.getElementById("weatherIcon").textContent = info.icon;

    document.getElementById("temperature").textContent =
        `${Math.round(current.temperature_2m)}°C`;

    document.getElementById("weatherDescription").textContent =
        info.label;

    document.getElementById("feelsLike").textContent =
        `${current.apparent_temperature}°C`;

    document.getElementById("humidity").textContent =
        `${current.relative_humidity_2m}%`;

    document.getElementById("wind").textContent =
        `${current.wind_speed_10m} km/h`;

    document.getElementById("precipitation").textContent =
        `${current.precipitation} mm`;
}

// Display five-day forecast
function displayForecast(weather) {

    const forecastContainer = document.getElementById("forecast");

    forecastContainer.replaceChildren();

    const daily = weather.daily;

    daily.time.forEach((date, index) => {

        const info = getWeatherInfo(daily.weather_code[index]);

        const card = document.createElement("div");
        card.className = "forecast-card";

        const day = document.createElement("h3");
        day.textContent = new Date(date + "T12:00:00").toLocaleDateString(
            "en-IN",
            { weekday: "short", day: "numeric" }
        );

        const icon = document.createElement("div");
        icon.className = "forecast-icon";
        icon.textContent = info.icon;

        const description = document.createElement("p");
        description.textContent = info.label;

        const maximum = document.createElement("p");
        maximum.textContent =
            `Max: ${Math.round(daily.temperature_2m_max[index])}°C`;

        const minimum = document.createElement("p");
        minimum.textContent =
            `Min: ${Math.round(daily.temperature_2m_min[index])}°C`;

        card.append(day, icon, description, maximum, minimum);

        forecastContainer.appendChild(card);
    });
}

// Search form
weatherForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const cityName = cityInput.value.trim();

    if (!cityName) {
        statusText.textContent = "Please enter a city name.";
        weatherResult.hidden = true;
        cityInput.focus();
        return;
    }

    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";
    statusText.textContent = "Loading weather data...";
    weatherResult.hidden = true;

    try {

        const city = await findCity(cityName);

        const weather = await getWeather(
            city.latitude,
            city.longitude
        );

        displayCurrentWeather(city, weather);
        displayForecast(weather);

        weatherResult.hidden = false;

        statusText.textContent = "Weather information loaded successfully.";

        // Remember the last searched city
        localStorage.setItem("lastCity", cityName);

    } catch (error) {

        statusText.textContent = error.message;
        weatherResult.hidden = true;

    } finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Search";

    }
});

// Restore last searched city
const lastCity = localStorage.getItem("lastCity");

if (lastCity) {
    cityInput.value = lastCity;
    weatherForm.requestSubmit();
}
