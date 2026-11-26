
document.addEventListener("DOMContentLoaded", function () {

    const cityInput = document.getElementById("cityInput");
    const searchBtn = document.getElementById("searchBtn");
    const message = document.getElementById("message");

    const weatherCodes = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Cloudy", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Foggy", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Drizzle", "🌦️"],
        55: ["Heavy Drizzle", "🌧️"],
        61: ["Light Rain", "🌧️"],
        63: ["Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        71: ["Light Snow", "🌨️"],
        73: ["Snow", "❄️"],
        75: ["Heavy Snow", "❄️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Rain Showers", "🌧️"],
        82: ["Heavy Showers", "⛈️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm", "⛈️"],
        99: ["Heavy Thunderstorm", "⛈️"]
    };

    function getWeatherInfo(code) {
        return weatherCodes[code] || ["Unknown", "🌡️"];
    }

    // Get weather data for a city
    async function getWeather(city) {

        if (!city.trim()) {
            message.textContent = "Please enter a city name.";
            return;
        }

        searchBtn.disabled = true;
        searchBtn.textContent = "Loading...";
        message.textContent = "Fetching weather information...";

        try {

            
            const geoURL =
                "https://geocoding-api.open-meteo.com/v1/search?name=" +
                encodeURIComponent(city) +
                "&count=1&language=en&format=json";

            const geoResponse = await fetch(geoURL);

            if (!geoResponse.ok) {
                throw new Error("Unable to search for the city.");
            }

            const geoData = await geoResponse.json();

            if (!geoData.results || geoData.results.length === 0) {
                throw new Error("City not found. Try another city.");
            }

            const place = geoData.results[0];

            
            const weatherURL =
                "https://api.open-meteo.com/v1/forecast?" +
                "latitude=" + place.latitude +
                "&longitude=" + place.longitude +
                "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m" +
                "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
                "&forecast_days=5&timezone=auto";

            const weatherResponse = await fetch(weatherURL);

            if (!weatherResponse.ok) {
                throw new Error("Unable to get weather information.");
            }

            const weatherData = await weatherResponse.json();

            displayWeather(place, weatherData);

            message.textContent = "";

        } catch (error) {

            message.textContent = error.message;

        } finally {

            searchBtn.disabled = false;
            searchBtn.textContent = "Search";

        }
    }

    
    function displayWeather(place, data) {

        const current = data.current;
        const info = getWeatherInfo(current.weather_code);

        document.getElementById("cityName").textContent =
            place.name + (place.country ? ", " + place.country : "");

        document.getElementById("currentDate").textContent =
            new Date().toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            });

        document.getElementById("weatherIcon").textContent = info[1];

        document.getElementById("temperature").textContent =
            Math.round(current.temperature_2m) + "°C";

        document.getElementById("weatherDescription").textContent =
            info[0];

        document.getElementById("feelsLike").textContent =
            Math.round(current.apparent_temperature) + "°C";

        document.getElementById("humidity").textContent =
            current.relative_humidity_2m + "%";

        document.getElementById("windSpeed").textContent =
            current.wind_speed_10m + " km/h";

        displayForecast(data.daily);
    }

    
    function displayForecast(daily) {

        const forecastContainer =
            document.getElementById("forecastContainer");

        forecastContainer.innerHTML = "";

        for (let i = 0; i < daily.time.length; i++) {

            const info = getWeatherInfo(daily.weather_code[i]);

            const card = document.createElement("div");
            card.className = "forecast-card";

            const day = document.createElement("h4");
            const date = new Date(daily.time[i] + "T12:00:00");

            day.textContent = date.toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric"
            });

            const icon = document.createElement("div");
            icon.className = "forecast-icon";
            icon.textContent = info[1];

            const description = document.createElement("p");
            description.textContent = info[0];

            const maxTemp = document.createElement("p");
            maxTemp.className = "max-temp";
            maxTemp.textContent =
                Math.round(daily.temperature_2m_max[i]) + "°C";

            const minTemp = document.createElement("p");
            minTemp.className = "min-temp";
            minTemp.textContent =
                Math.round(daily.temperature_2m_min[i]) + "°C";

            card.append(day, icon, description, maxTemp, minTemp);

            forecastContainer.appendChild(card);
        }
    }
    searchBtn.addEventListener("click", function () {
        getWeather(cityInput.value);
    });

    
    cityInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            getWeather(cityInput.value);
        }
    });

    
    getWeather("New Delhi");

});
