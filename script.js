
const form = document.getElementById("form");
const cityInput = document.getElementById("city");
const searchBtn = document.getElementById("searchBtn");
const status = document.getElementById("status");
const weatherResult = document.getElementById("weatherResult");

const locationName = document.getElementById("location");
const weatherIcon = document.getElementById("weatherIcon");
const condition = document.getElementById("condition");
const temperature = document.getElementById("temperature");
const details = document.getElementById("details");
const forecast = document.getElementById("forecast");

// Weather code descriptions and icons
const weatherTypes = {
    0: ["Clear Sky", "☀️"],
    1: ["Mainly Clear", "🌤️"],
    2: ["Partly Cloudy", "⛅"],
    3: ["Overcast", "☁️"],
    45: ["Foggy", "🌫️"],
    48: ["Foggy", "🌫️"],
    51: ["Light Drizzle", "🌦️"],
    53: ["Drizzle", "🌦️"],
    55: ["Heavy Drizzle", "🌧️"],
    61: ["Light Rain", "🌧️"],
    63: ["Rain", "🌧️"],
    65: ["Heavy Rain", "🌧️"],
    71: ["Light Snow", "❄️"],
    73: ["Snow", "❄️"],
    75: ["Heavy Snow", "❄️"],
    80: ["Rain Showers", "🌦️"],
    81: ["Rain Showers", "🌧️"],
    82: ["Heavy Showers", "⛈️"],
    95: ["Thunderstorm", "⛈️"],
    96: ["Thunderstorm", "⛈️"],
    99: ["Heavy Thunderstorm", "⛈️"]
};

function getWeatherType(code) {
    return weatherTypes[code] || ["Unknown Weather", "🌡️"];
}

// Find city using Geocoding API
async function findCity(name) {

    const url =
        "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" +
        encodeURIComponent(name);

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("The city search service is not responding.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please enter a valid city.");
    }

    return data.results[0];
}

// Get current weather and five-day forecast
async function getWeather(lat, lon) {

    const url =
        "https://api.open-meteo.com/v1/forecast?latitude=" +
        lat +
        "&longitude=" +
        lon +
        "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code" +
        "&daily=temperature_2m_max,temperature_2m_min,weather_code" +
        "&forecast_days=5&timezone=auto";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Could not load the weather forecast.");
    }

    return await response.json();
}

// Display current weather
function displayCurrentWeather(city, data) {

    const current = data.current;
    const weather = getWeatherType(current.weather_code);

    locationName.textContent =
        city.name + ", " + city.country;

    weatherIcon.textContent = weather[1];
    condition.textContent = weather[0];

    temperature.textContent =
        Math.round(current.temperature_2m) + "°C";

    details.textContent =
        "Feels like " +
        Math.round(current.apparent_temperature) +
        "°C | Humidity: " +
        current.relative_humidity_2m +
        "%";
}

// Display five-day forecast
function displayForecast(data) {

    forecast.innerHTML = "";

    for (let i = 0; i < data.daily.time.length; i++) {

        const date = new Date(data.daily.time[i] + "T12:00:00");

        const day = date.toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric"
        });

        const weather = getWeatherType(data.daily.weather_code[i]);

        const card = document.createElement("div");
        card.className = "forecast-card";

        const heading = document.createElement("h3");
        heading.textContent = day;

        const icon = document.createElement("div");
        icon.className = "forecast-icon";
        icon.textContent = weather[1];

        const description = document.createElement("p");
        description.textContent = weather[0];

        const maximum = document.createElement("p");
        maximum.textContent =
            "Max: " +
            Math.round(data.daily.temperature_2m_max[i]) +
            "°C";

        const minimum = document.createElement("p");
        minimum.textContent =
            "Min: " +
            Math.round(data.daily.temperature_2m_min[i]) +
            "°C";

        card.append(
            heading,
            icon,
            description,
            maximum,
            minimum
        );

        forecast.appendChild(card);
    }
}

// Handle search form
form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const cityName = cityInput.value.trim();

    weatherResult.hidden = true;

    if (!cityName) {
        status.textContent = "Please enter a city name.";
        return;
    }

    searchBtn.disabled = true;
    status.textContent = "Loading weather information...";

    try {

        const city = await findCity(cityName);

        const weatherData = await getWeather(
            city.latitude,
            city.longitude
        );

        displayCurrentWeather(city, weatherData);
        displayForecast(weatherData);

        weatherResult.hidden = false;
        status.textContent = "Weather information loaded successfully!";

        localStorage.setItem("lastCity", city.name);

    } catch (error) {

        if (error instanceof TypeError) {
            status.textContent =
                "Network problem. Please check your internet connection.";
        } else {
            status.textContent = error.message;
        }

    } finally {

        searchBtn.disabled = false;

    }
});

// Load the last searched city
window.addEventListener("DOMContentLoaded", function() {

    const lastCity = localStorage.getItem("lastCity");

    if (lastCity) {
        cityInput.value = lastCity;
        form.requestSubmit();
    }

});
