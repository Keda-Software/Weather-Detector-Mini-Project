const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const weatherIcon = document.getElementById("weatherIcon");
const errorMessage = document.getElementById("errorMessage");

// Search button event
searchBtn.addEventListener("click", getWeather);

// Enter key event
cityInput.addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        getWeather();
    }
});

// Main weather function
async function getWeather() {

    const city = cityInput.value.trim();

    errorMessage.textContent = "";

    if (city === "") {
        errorMessage.textContent = "Please enter a city name!";
        return;
    }

    try {

        // Get city coordinates
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        if (!geoResponse.ok) {
            throw new Error("Unable to search for city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results) {
            errorMessage.textContent = "City not found!";
            return;
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // Get weather information
        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m`
        );

        if (!weatherResponse.ok) {
            throw new Error("Unable to get weather data.");
        }

        const weatherData = await weatherResponse.json();

        const current = weatherData.current;

        // Display city name
        cityName.textContent =
            `${location.name}, ${location.country}`;

        // Display temperature
        temperature.textContent =
            `${current.temperature_2m}°C`;

        // Display humidity
        humidity.textContent =
            `${current.relative_humidity_2m}%`;

        // Display wind speed
        wind.textContent =
            `${current.wind_speed_10m} km/h`;

        // Detect weather condition
        const code = current.weather_code;

        let weatherText = "";
        let icon = "";

        if (code === 0) {
            weatherText = "Clear Sky";
            icon = current.is_day ? "☀️" : "🌙";
        }
        else if (code <= 3) {
            weatherText = "Partly Cloudy";
            icon = "⛅";
        }
        else if (code <= 48) {
            weatherText = "Foggy";
            icon = "🌫️";
        }
        else if (code <= 57) {
            weatherText = "Drizzle";
            icon = "🌦️";
        }
        else if (code <= 67) {
            weatherText = "Rainy";
            icon = "🌧️";
        }
        else if (code <= 77) {
            weatherText = "Snowy";
            icon = "❄️";
        }
        else if (code <= 82) {
            weatherText = "Rain Showers";
            icon = "🌦️";
        }
        else if (code <= 86) {
            weatherText = "Snow Showers";
            icon = "🌨️";
        }
        else {
            weatherText = "Thunderstorm";
            icon = "⛈️";
        }

        condition.textContent = weatherText;
        weatherIcon.textContent = icon;

    }
    catch (error) {

        errorMessage.textContent =
            "Something went wrong. Please try again.";

        console.log(error);

    }
}