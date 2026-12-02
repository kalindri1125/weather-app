// Get HTML elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");
const weatherCard = document.getElementById("weatherCard");

// Hide weather information initially
weatherCard.style.display = "none";

// Get weather description
function getWeatherInfo(code) {

    if (code === 0) {
        return ["Clear Sky", "☀️"];
    } else if (code <= 3) {
        return ["Partly Cloudy", "⛅"];
    } else if (code <= 48) {
        return ["Foggy", "🌫️"];
    } else if (code <= 67) {
        return ["Rainy", "🌧️"];
    } else if (code <= 77) {
        return ["Snowy", "❄️"];
    } else if (code <= 82) {
        return ["Rain Showers", "🌦️"];
    } else if (code <= 86) {
        return ["Snow Showers", "🌨️"];
    } else if (code >= 95) {
        return ["Thunderstorm", "⛈️"];
    } else {
        return ["Cloudy", "☁️"];
    }
}

// Search weather
async function getWeather() {

    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name.";
        weatherCard.style.display = "none";
        return;
    }

    // Loading state
    message.style.color = "#4834d4";
    message.textContent = "Loading weather...";
    weatherCard.style.display = "none";
    searchBtn.disabled = true;

    try {

        // Get city coordinates
        const locationURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const locationResponse = await fetch(locationURL);

        if (!locationResponse.ok) {
            throw new Error("Unable to find the city.");
        }

        const locationData = await locationResponse.json();

        if (!locationData.results || locationData.results.length === 0) {
            throw new Error("City not found. Please try another city.");
        }

        const location = locationData.results[0];

        // Get weather using latitude and longitude
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to get weather data.");
        }

        const weatherData = await weatherResponse.json();

        const current = weatherData.current;

        // Get weather details
        const weatherInfo = getWeatherInfo(current.weather_code);

        // Display weather information
        document.getElementById("cityName").textContent =
            location.name + ", " + location.country;

        document.getElementById("temperature").textContent =
            Math.round(current.temperature_2m) + "°C";

        document.getElementById("description").textContent =
            weatherInfo[0];

        document.getElementById("weatherIcon").textContent =
            weatherInfo[1];

        document.getElementById("humidity").textContent =
            current.relative_humidity_2m + "%";

        document.getElementById("wind").textContent =
            current.wind_speed_10m + " km/h";

        // Show weather card
        weatherCard.style.display = "block";

        message.textContent = "";

    } catch (error) {

        // Error state
        message.style.color = "#d63031";
        message.textContent = error.message;
        weatherCard.style.display = "none";

    } finally {

        // Enable search button again
        searchBtn.disabled = false;

    }
}

// Search button click
searchBtn.addEventListener("click", getWeather);

// Search using Enter key
cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        getWeather();
    }
});