
/* =========================
   GLOBAL VARIABLES
========================= */

var allCountries = [];
var visibleCountries = [];

/* =========================
   LOAD COUNTRIES
========================= */

function loadCountries() {

    var url = "https://restcountries.com/v3.1/all?fields=name,flags,population,region,subregion,capital,currencies,languages,cca2,capitalInfo,area,timezones";

    var message = document.getElementById("message");

    message.textContent = "Loading countries from the API...";

    fetch(url)
    .then(res => {
        if (!res.ok) {
            throw new Error("Failed to load country data. Status: " + res.status);
        }

        return res.json();
    })
    .then(data => {
        allCountries = data;

        connect();

        message.textContent = "";
    })
    .catch(error => {
        message.textContent = "Could not load countries. Please check your internet connection.";
        message.classList.add("error-message");

        console.log("Country API Error:", error);
    });
}

/* =========================
   SEARCH AND FILTER
========================= */

function connect() {

    var searchTerm = document.getElementById("searchBox").value.trim().toLowerCase();

    var selectedRegion = document.getElementById("regionFilter").value;

    var message = document.getElementById("message");

    message.textContent = "";

    message.classList.remove("error-message");

    visibleCountries = allCountries.filter(country => {

        var countryName = country.name.common.toLowerCase();

        var officialName = country.name.official.toLowerCase();

        var matchesSearch =
            countryName.includes(searchTerm) ||
            officialName.includes(searchTerm);

        var matchesRegion =
            selectedRegion === "" ||
            country.region === selectedRegion;

        return matchesSearch && matchesRegion;

    });

    display(visibleCountries);

    document.getElementById("countryCount").textContent =
        visibleCountries.length;

    if (visibleCountries.length === 0) {
        message.textContent = "No countries found. Try another search.";
    }
}

/* =========================
   DISPLAY COUNTRY CARDS
========================= */

function display(data) {

    var oldContent = document.getElementById("displayArea");

    oldContent.innerHTML = "";

    for (var i = 0; i < data.length; i++) {

        var country = data[i];

        var newDiv = document.createElement("div");

        newDiv.classList.add("innerStyle");

        var countryName = country.name.common;

        var countryFlag = country.flags.svg || country.flags.png;

        var countryCapital = country.capital
            ? country.capital.join(", ")
            : "No capital";

        var countryRegion = country.region || "N/A";

        var countrySubregion = country.subregion || "N/A";

        var countryPopulation = country.population
            ? country.population.toLocaleString()
            : "N/A";

        var countryArea = country.area
            ? country.area.toLocaleString() + " km²"
            : "N/A";

        var countryCurrency = country.currencies
            ? Object.values(country.currencies)
                .map(currency => currency.name)
                .join(", ")
            : "N/A";

        var countryLanguages = country.languages
            ? Object.values(country.languages).join(", ")
            : "N/A";

        var countryTimezones = country.timezones
            ? country.timezones.join(", ")
            : "N/A";

        newDiv.innerHTML = `

            <div class="flag-container">

                <img
                    src="${escapeHTML(countryFlag)}"
                    alt="${escapeHTML(countryName)} flag"
                    loading="lazy"
                >

            </div>

            <div class="card-content">

                <span class="region-badge">
                    ${escapeHTML(countryRegion)}
                </span>

                <h3>${escapeHTML(countryName)}</h3>

                <div class="card-info">

                    <div class="info-row">
                        <span>Capital</span>
                        <span>${escapeHTML(countryCapital)}</span>
                    </div>

                    <div class="info-row">
                        <span>Population</span>
                        <span>${escapeHTML(countryPopulation)}</span>
                    </div>

                    <div class="info-row">
                        <span>Subregion</span>
                        <span>${escapeHTML(countrySubregion)}</span>
                    </div>

                    <div class="info-row">
                        <span>Area</span>
                        <span>${escapeHTML(countryArea)}</span>
                    </div>

                    <div class="info-row">
                        <span>Currency</span>
                        <span>${escapeHTML(countryCurrency)}</span>
                    </div>

                    <div class="info-row">
                        <span>Languages</span>
                        <span>${escapeHTML(countryLanguages)}</span>
                    </div>

                    <div class="info-row">
                        <span>Timezone</span>
                        <span>${escapeHTML(countryTimezones)}</span>
                    </div>

                </div>

                <button
                    class="weather-btn"
                    onclick="showWeather(this, ${i})"
                >
                    🌤 More Details / Weather
                </button>

                <div
                    class="weather-details"
                    id="weather-${i}"
                    hidden
                ></div>

            </div>
        `;

        oldContent.appendChild(newDiv);
    }
}

/* =========================
   HTML SAFETY HELPER
========================= */

function escapeHTML(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


function getWeatherDescription(code) {

    var weatherCodes = {

        0: "Clear Sky",

        1: "Mainly Clear",
        2: "Partly Cloudy",
        3: "Overcast",

        45: "Fog",
        48: "Depositing Rime Fog",

        51: "Light Drizzle",
        53: "Moderate Drizzle",
        55: "Dense Drizzle",

        56: "Light Freezing Drizzle",
        57: "Dense Freezing Drizzle",

        61: "Slight Rain",
        63: "Moderate Rain",
        65: "Heavy Rain",

        66: "Light Freezing Rain",
        67: "Heavy Freezing Rain",

        71: "Slight Snow",
        73: "Moderate Snow",
        75: "Heavy Snow",

        77: "Snow Grains",

        80: "Slight Rain Showers",
        81: "Moderate Rain Showers",
        82: "Violent Rain Showers",

        85: "Slight Snow Showers",
        86: "Heavy Snow Showers",

        95: "Thunderstorm",

        96: "Thunderstorm with Slight Hail",
        99: "Thunderstorm with Heavy Hail"

    };

    return weatherCodes[code] || "Unknown Weather";
}

/* =========================
   WEATHER ICON
========================= */

function getWeatherIcon(code) {

    if (code === 0) {
        return "☀️";
    }

    if (code === 1 || code === 2) {
        return "🌤️";
    }

    if (code === 3) {
        return "☁️";
    }

    if (code === 45 || code === 48) {
        return "🌫️";
    }

    if (code >= 51 && code <= 67) {
        return "🌧️";
    }

    if (code >= 71 && code <= 77) {
        return "❄️";
    }

    if (code >= 80 && code <= 82) {
        return "🌦️";
    }

    if (code >= 85 && code <= 86) {
        return "🌨️";
    }

    if (code >= 95) {
        return "⛈️";
    }

    return "🌡️";
}

/* =========================
   MORE DETAILS / WEATHER
========================= */

async function showWeather(button, index) {

    var country = visibleCountries[index];

    var weatherArea = document.getElementById("weather-" + index);

    if (!country) {
        return;
    }

    // Toggle weather panel
    if (!weatherArea.hidden && weatherArea.dataset.loaded === "true") {

        weatherArea.hidden = true;

        button.textContent = "🌤 More Details / Weather";

        return;
    }

    weatherArea.hidden = false;

    button.disabled = true;

    button.textContent = "Loading Weather...";

    weatherArea.innerHTML = `
        <h4>🌦 Weather in ${escapeHTML(country.name.common)}</h4>
        <p>Fetching live weather data...</p>
    `;

    try {

        var coordinates = country.capitalInfo &&
            country.capitalInfo.latlng;

        var latitude;
        var longitude;

        // Use capital coordinates from REST Countries
        if (coordinates && coordinates.length === 2) {

            latitude = coordinates[0];

            longitude = coordinates[1];

        } else {

            // Fallback: find capital coordinates
            if (!country.capital || !country.capital[0]) {
                throw new Error("Capital coordinates are unavailable.");
            }

            var geoURL =
                `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(country.capital[0])}&count=10&language=en&format=json`;

            var geoResponse = await fetch(geoURL);

            if (!geoResponse.ok) {
                throw new Error("Could not find capital coordinates.");
            }

            var geoData = await geoResponse.json();

            var capitalMatch = geoData.results &&
                geoData.results.find(place =>
                    place.country_code === country.cca2
                );

            if (!capitalMatch && geoData.results) {
                capitalMatch = geoData.results[0];
            }

            if (!capitalMatch) {
                throw new Error("Capital location was not found.");
            }

            latitude = capitalMatch.latitude;

            longitude = capitalMatch.longitude;
        }

        // Open-Meteo Weather API
        var weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=3&timezone=auto`;

        var weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Weather API request failed.");
        }

        var weatherData = await weatherResponse.json();

        displayWeather(weatherData, country, weatherArea);

        weatherArea.dataset.loaded = "true";

        button.textContent = "Hide Weather ▲";

    } catch (error) {

        weatherArea.innerHTML = `
            <h4>Weather Unavailable</h4>
            <p>${escapeHTML(error.message)}</p>
            <p>Please try again later.</p>
        `;

        console.log("Weather API Error:", error);

        button.textContent = "🔄 Retry Weather";

    } finally {

        button.disabled = false;

    }
}


function displayWeather(data, country, weatherArea) {

    var current = data.current;

    var daily = data.daily;

    var description = getWeatherDescription(
        current.weather_code
    );

    var icon = getWeatherIcon(
        current.weather_code
    );

    var temperature = current.temperature_2m;

    var feelsLike = current.apparent_temperature;

    var humidity = current.relative_humidity_2m;

    var windSpeed = current.wind_speed_10m;

    var precipitation = current.precipitation;

    var weatherTime = current.time.replace("T", " ");

    var forecastHTML = "";

    for (var i = 0; i < daily.time.length; i++) {

        var date = new Date(daily.time[i] + "T12:00:00");

        var dayName = date.toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric"
        });

        var forecastIcon = getWeatherIcon(
            daily.weather_code[i]
        );

        var minTemp = daily.temperature_2m_min[i];

        var maxTemp = daily.temperature_2m_max[i];

        forecastHTML += `
            <div class="forecast-row">

                <span>${escapeHTML(dayName)}</span>

                <span>${forecastIcon}</span>

                <strong>
                    ${maxTemp}°C / ${minTemp}°C
                </strong>

            </div>
        `;
    }

    weatherArea.innerHTML = `

        <h4>
            🌦 Weather in ${escapeHTML(country.capital ? country.capital[0] : country.name.common)}
        </h4>

        <div class="weather-main">

            <div class="weather-icon">
                ${icon}
            </div>

            <div class="weather-temp">
                ${temperature}°C
            </div>

            <div class="weather-description">
                ${escapeHTML(description)}
            </div>

            <p class="weather-description">
                Updated: ${escapeHTML(weatherTime)}
            </p>

        </div>

        <div class="weather-metrics">

            <div class="weather-metric">
                <span>Feels Like</span>
                <strong>${feelsLike}°C</strong>
            </div>

            <div class="weather-metric">
                <span>Humidity</span>
                <strong>${humidity}%</strong>
            </div>

            <div class="weather-metric">
                <span>Wind Speed</span>
                <strong>${windSpeed} km/h</strong>
            </div>

            <div class="weather-metric">
                <span>Precipitation</span>
                <strong>${precipitation} mm</strong>
            </div>

        </div>

        <div class="weather-forecast">

            <h5>📅 3-Day Forecast</h5>

            ${forecastHTML}

        </div>

    `;
}

/* =========================
   START WEBSITE
========================= */

loadCountries();
