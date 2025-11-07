let apikey = "a3d91beb2d0e814131836738ccfb2a7b";  // put your OpenWeatherMap key here

const city = document.getElementById("search-input");
const search_btn = document.getElementById("search-btn");
const timeEI = document.getElementById("time");
const dayEI = document.querySelector(".day");
const dateEI = document.querySelector(".date");
const timezoneEI = document.getElementById("time-zone");
const cityEI = document.getElementById("city");

const imagedesEI = document.querySelector(".img-des");
const daynighttempEI = document.querySelector(".day-night-temp");
const humidityEI = document.getElementById("humidity");
const pressureEI = document.getElementById("pressure");
const wind_speedEI = document.getElementById("wind-speed");
const sunriseEI = document.getElementById("sunrise");
const sunsetEI = document.getElementById("sunset");
const moonriseEI = document.getElementById("moonrise");
const moonsetEI = document.getElementById("moonset");

const hourlyForecastEI = document.querySelector(".hourly-forecast");
const dailyForecastEI = document.querySelector(".daily-forecast");

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
let clearC;

// get current location weather
geolocationWeatherData();

function geolocationWeatherData() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(onSuccess, onError);
    } else {
        alert("Your browser does not support geolocation api");
    }
}

function onSuccess(position) {
    let { latitude, longitude } = position.coords;
    fetchWeatherByCoords(latitude, longitude);
}

function onError(error) {
    alert(error.message);
}

// search by city
search_btn.addEventListener("click", () => {
    if (city.value != "") {
        fetchWeatherByCity(city.value);
    } else {
        alert("Please enter a city");
    }
});

// fetch current weather by city
function fetchWeatherByCity(cityName) {
    let api = `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&units=metric&appid=${apikey}`;
    fetch(api)
        .then(res => res.json())
        .then(data => {
            if (data.cod == "404") {
                alert("City not found");
                return;
            }
            cityEI.innerHTML = data.name;
            fetchForecast(data.coord.lat, data.coord.lon);
            showCurrentWeather(data);
        });
}

// fetch current weather by coordinates
function fetchWeatherByCoords(lat, lon) {
    let api = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apikey}`;
    fetch(api)
        .then(res => res.json())
        .then(data => {
            cityEI.innerHTML = data.name;
            fetchForecast(lat, lon);
            showCurrentWeather(data);
        });
}

// fetch forecast
function fetchForecast(lat, lon) {
    let api = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apikey}`;
    fetch(api)
        .then(res => res.json())
        .then(data => showForecast(data));
}

// show current weather
function showCurrentWeather(data) {
    timezoneEI.innerHTML = data.name;
    let dt = data.dt;

    clearInterval(clearC);
    clearC = setInterval(() => {
        const month = new Date(dt * 1000).getMonth();
        const year = new Date(dt * 1000).getFullYear();
        const date = new Date(dt * 1000).getDate();
        const day = new Date(dt * 1000).toLocaleDateString("en-US", { weekday: "long" });
        timeEI.innerHTML = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        dayEI.innerHTML = day + ",";
        dateEI.innerHTML = date + " " + months[month] + " " + year;
    }, 1000);

    const { description, icon } = data.weather[0];
    imagedesEI.innerHTML = `
        <img src="http://openweathermap.org/img/wn/${icon}@2x.png" alt="Weather Icon">
        <div class="des">${description}</div>
    `;

    daynighttempEI.innerHTML = `
        <div class="temp">
            <div class="heading">Temperature</div>
            ${data.main.temp}°C
        </div>
    `;

    humidityEI.innerHTML = data.main.humidity;
    pressureEI.innerHTML = data.main.pressure;
    wind_speedEI.innerHTML = data.wind.speed;
    sunriseEI.innerHTML = new Date(data.sys.sunrise * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    sunsetEI.innerHTML = new Date(data.sys.sunset * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    moonriseEI.innerHTML = "--";
    moonsetEI.innerHTML = "--";
}

// show forecast
function showForecast(data) {
    // hourly forecast (next 8 steps)
    let hourlyforecast = "";
    data.list.slice(0, 8).forEach(item => {
        hourlyforecast += `
            <div class="card">
                <div class="time">${new Date(item.dt * 1000).toLocaleTimeString([], { hour: "2-digit" })}</div>
                <img src="http://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png">
                <div class="temp">${item.main.temp}°C</div>
            </div>
        `;
    });
    hourlyForecastEI.innerHTML = hourlyforecast;

    // daily forecast (5 days at 12:00)
    let dailyforecast = "";
    let days = {};
    data.list.forEach(item => {
        let date = new Date(item.dt * 1000);
        if (date.getHours() === 12 && !days[date.toDateString()]) {
            days[date.toDateString()] = item;
        }
    });

    Object.values(days).slice(0, 5).forEach(day => {
        dailyforecast += `
            <div class="card">
                <div class="time">${new Date(day.dt * 1000).toLocaleDateString("en-US", { weekday: "long" })}</div>
                <img src="http://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png">
                <div class="temp">${day.main.temp}°C</div>
            </div>
        `;
    });

    dailyForecastEI.innerHTML = dailyforecast;
}
