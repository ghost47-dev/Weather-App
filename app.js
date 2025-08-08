const apiKey = "a05275c9ce5a3d74e98ca5a9ed1bb270";

async function getWeather(cityName) {
    const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${cityName}&limit=1&appid=${apiKey}`;
    const geoResponse = await fetch(geoUrl);
    const geoData = await geoResponse.json();
    const { lat, lon } = geoData[0];
    getCurrentWeather(lat, lon);
    getForecast(lat, lon);
}

async function getCurrentWeather(lat, lon) {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
    
    const response = await fetch(url);
    const data = await response.json();

    console.log("Current Weather: ", data);
    displayLive(data);
}

async function getForecast(lat, lon) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;

    const response = await fetch(url);
    const data = await response.json();

    const daily = extractDailyForecast(data.list);
    console.log("4 days forecats: ", daily);

    displayForecast(daily);
}

function extractDailyForecast(forecastList) {
    const dailyForecast = [];
    const usedDates = new Set();

    for (const entry of forecastList) {
        const [date, time] = entry.dt_txt.split(' ');

        if (time === "12:00:00" && !usedDates.has(date)) {
            dailyForecast.push(entry);
            usedDates.add(date);
        }

        if (dailyForecast.length === 4) break;
    }
    return dailyForecast;
}

function displayLive(data) {
    const container = document.getElementById('live-details');
    container.querySelector('#city-name').textContent = document.getElementById('city').value || data.name;
    container.querySelector('img').src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
    container.querySelector('img').alt = data.weather[0].description;
    container.querySelector('#temp').textContent = `${Math.round(data.main.temp)}°C - ${data.weather[0].description}`;
    container.querySelector('#humidity').textContent = `Humidity: ${data.main.humidity}%`;
    container.querySelector('#wind-speed').textContent = `Wind: ${Math.round(data.wind.speed)} km/h`;
}

function displayForecast(dailyForecast) {
    dailyForecast.forEach((day, index) => {
        const date = new Date(day.dt_txt);
        const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

        const container = document.getElementById(`day-${index + 1}`);
        container.querySelector('.weekday').textContent = weekdays[date.getDay()];
        container.querySelector('img').src = `https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`;
        container.querySelector('img').alt = day.weather[0].description;
        container.querySelector('.min-max-temp').textContent = `${Math.round(day.main.temp_min)}°C / ${Math.round(day.main.temp_max)}°C`;
        container.querySelector('.desc').textContent = day.weather[0].description;
    })
}

function displayWeather() {
    event.preventDefault()
    const cityName = document.getElementById('city').value;
    getWeather(cityName);
}

function useCurrentLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            getCurrentWeather(lat, lon);
            getForecast(lat, lon);
        }, (error) => {
            console.error("Geolocation error: ", error);
            alert("Unable to get your location!");
        }
        );
    } else {
        alert("Geolocation is not supported or allowed by your browser!");
    }
}

document.getElementById("submit-btn").addEventListener("click", displayWeather);
document.getElementById("location-btn").addEventListener("click", useCurrentLocation);