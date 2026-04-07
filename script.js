async function getAgriWeather() {
    const city = document.getElementById('cityInput').value;
    const weatherDisplay = document.getElementById('weatherDisplay');
    
    if (!city) {
        alert("Pahala city ekak type karanna machan!");
        return;
    }

    try {
        // 1. First, get coordinates (Lat/Lon) using Geocoding API (Free)
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=en&format=json`;
        const geoResponse = await fetch(geoUrl);
        const geoData = await geoResponse.json();

        if (!geoData.results) {
            alert("City eka hoyaganna baha. Spelling poddak check karanna.");
            return;
        }

        const { latitude, longitude, name } = geoData.results[0];

        // 2. Fetch Weather Data using Open-Meteo (No API Key Needed)
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&timezone=auto`;
        
        const response = await fetch(weatherUrl);
        const data = await response.json();

        // UI Update logic
        weatherDisplay.classList.remove('display-none');
        document.getElementById('cityName').innerText = name;
        document.getElementById('temp').innerText = Math.round(data.current.temperature_2m) + "°C";
        
        // Weather Code ekata adalawa Description ekak hadamu
        const weatherDesc = getWeatherDescription(data.current.weather_code);
        document.getElementById('description').innerText = weatherDesc;
        
        document.querySelector('.humidity').innerText = data.current.relative_humidity_2m + "%";
        document.querySelector('.wind').innerText = data.current.wind_speed_10m + " km/h";
        
        // Weather Icon ekath auto set karamu
        const iconUrl = data.current.is_day ? "https://img.icons8.com/fluency/96/sun.png" : "https://img.icons8.com/fluency/96/moon.png";
        document.getElementById('weatherIcon').src = iconUrl;

        updateIrrigationAdvice(data.current);

    } catch (error) {
        console.error("Error fetching weather:", error);
        alert("Connection error ekak awa. Poddak check karanna.");
    }
}

// Weather Codes manually handle kirima (Open-Meteo standard)
function getWeatherDescription(code) {
    const codes = {
        0: "Clear Sky",
        1: "Mainly Clear", 2: "Partly Cloudy", 3: "Overcast",
        45: "Foggy", 61: "Slight Rain", 63: "Rainy", 95: "Thunderstorm"
    };
    return codes[code] || "Cloudy";
}

function updateIrrigationAdvice(current) {
    const adviceTitle = document.getElementById('adviceTitle');
    const adviceText = document.getElementById('adviceText');
    const alertBox = document.getElementById('irrigationAlert');
    
    const rain = current.precipitation;
    const temp = current.temperature_2m;
    const hum = current.relative_humidity_2m;

    if (rain > 0) {
        adviceTitle.innerText = "No Irrigation Needed!";
        adviceText.innerText = "Wessa thiyena nisa ada wathura danna ona naha.";
        alertBox.className = "alert-box alert-success";
    } else if (temp > 30 && hum < 50) {
        adviceTitle.innerText = "Watering Required Now!";
        adviceText.innerText = "Godak rasne nisa danma wathura danna.";
        alertBox.className = "alert-box alert-warning";
    } else {
        adviceTitle.innerText = "Standard Maintenance";
        adviceText.innerText = "Kala gunaya hodayi. Normal widiyata wada karanna.";
        alertBox.className = "alert-box";
    }
}