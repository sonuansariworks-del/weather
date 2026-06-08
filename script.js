/* =========================================
                WEATHER API KEY
========================================= */

const API_KEY = "34e837f08a584af8a1441949260806";

/* =========================================
                SELECT ELEMENTS
========================================= */

const searchInput =
  document.querySelector(".search-box input");

const searchBtn =
  document.querySelector(".search-btn");

const locationBtn =
  document.querySelector(".location-btn");

const cityName =
  document.querySelector(".city-info h2");

const currentDate =
  document.querySelector(".city-info p");

const temperature =
  document.querySelector(".temperature h1");

const weatherCondition =
  document.querySelector(".temperature p");

const weatherIcon =
  document.querySelector(".weather-icon");

const extraBoxes =
  document.querySelectorAll(".extra-box p");

const detailCards =
  document.querySelectorAll(".detail-card p");

const loader =
  document.querySelector(".loader-container");

const errorMessage =
  document.querySelector(".error-message");

const hourlyContainer =
  document.querySelector(".forecast-container");

const weeklyContainer =
  document.querySelector(".weekly-container");

const themeBtn =
  document.querySelector(".theme-btn");

/* =========================================
                MAP INITIALIZATION
========================================= */

const map = L.map("map").setView([28.6139, 77.2090], 5);

/* =========================================
                MAP TILE
========================================= */

L.tileLayer(
  "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  {
    attribution:
      "&copy; OpenStreetMap Contributors"
  }
).addTo(map);

/* =========================================
                MARKER
========================================= */

let marker =
  L.marker([28.6139, 77.2090]).addTo(map);

/* =========================================
                GET WEATHER
========================================= */

async function getWeather(city) {

  try {

    showLoader();

    hideError();

    const url =
      `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${city}&days=7&aqi=yes&alerts=no`;

    const response = await fetch(url);

    if (!response.ok) {

      throw new Error("City not found");

    }

    const data = await response.json();

    console.log(data);

    updateCurrentWeather(data);

    updateHourlyForecast(
      data.forecast.forecastday[0].hour
    );

    updateWeeklyForecast(
      data.forecast.forecastday
    );

    updateMap(
      data.location.lat,
      data.location.lon,
      data.location.name
    );

    changeBackground(
      data.current.condition.text
    );

    hideLoader();

  }

  catch (error) {

    console.log(error);

    hideLoader();

    showError();

  }

}

/* =========================================
                UPDATE CURRENT WEATHER
========================================= */

function updateCurrentWeather(data) {

  cityName.innerText =
    `${data.location.name}, ${data.location.country}`;

  currentDate.innerText =
    data.location.localtime;

  temperature.innerText =
    `${Math.round(data.current.temp_c)}°C`;

  weatherCondition.innerText =
    data.current.condition.text;

  weatherIcon.innerHTML =
    `
        <img
        src="https:${data.current.condition.icon}"
        alt="weather icon">
    `;

  /* EXTRA INFO */

  extraBoxes[0].innerText =
    `${data.current.humidity}%`;

  extraBoxes[1].innerText =
    `${data.current.wind_kph} km/h`;

  extraBoxes[2].innerText =
    `${data.current.pressure_mb} mb`;

  extraBoxes[3].innerText =
    `${data.current.vis_km} km`;

  /* DETAILS */

  detailCards[0].innerText =
    `${data.current.feelslike_c}°C`;

  detailCards[1].innerText =
    data.current.uv;

  detailCards[2].innerText =
    data.forecast.forecastday[0].astro.sunrise;

  detailCards[3].innerText =
    data.forecast.forecastday[0].astro.sunset;

  detailCards[4].innerText =
    "Good";

  detailCards[5].innerText =
    `${data.current.cloud}%`;

}

/* =========================================
                UPDATE HOURLY FORECAST
========================================= */

function updateHourlyForecast(hours) {

  hourlyContainer.innerHTML = "";

  const currentHour =
    new Date().getHours();

  const nextHours =
    hours.slice(currentHour, currentHour + 6);

  nextHours.forEach((hour) => {

    const time =
      hour.time.split(" ")[1];

    const card =
      `
            <div class="forecast-card">

                <p>${time}</p>

                <img
                src="https:${hour.condition.icon}"
                alt="weather icon">

                <h3>
                    ${Math.round(hour.temp_c)}°C
                </h3>

            </div>
        `;

    hourlyContainer.innerHTML += card;

  });

}

/* =========================================
                UPDATE WEEKLY FORECAST
========================================= */

function updateWeeklyForecast(days) {

  weeklyContainer.innerHTML = "";

  days.forEach((day) => {

    const date =
      new Date(day.date);

    const dayName =
      date.toLocaleDateString(
        "en-US",
        {
          weekday: "short"
        }
      );

    const card =
      `
            <div class="day-card">

                <h3>${dayName}</h3>

                <img
                src="https:${day.day.condition.icon}"
                alt="weather icon">

                <p>

                    ${Math.round(day.day.maxtemp_c)}°
                    /

                    ${Math.round(day.day.mintemp_c)}°

                </p>

            </div>
        `;

    weeklyContainer.innerHTML += card;

  });

}

/* =========================================
                UPDATE MAP
========================================= */

function updateMap(lat, lon, city) {

  map.setView([lat, lon], 10);

  map.removeLayer(marker);

  marker =
    L.marker([lat, lon]).addTo(map);

  marker
    .bindPopup(
      `
            <b>${city}</b>
            <br>
            Live Weather Location
        `
    )
    .openPopup();

}

/* =========================================
                DYNAMIC BACKGROUND
========================================= */

function changeBackground(condition) {

  condition =
    condition.toLowerCase();

  if (condition.includes("sun")) {

    document.body.style.background =
      "linear-gradient(135deg,#f59e0b,#fb923c,#facc15)";

  }

  else if (condition.includes("cloud")) {

    document.body.style.background =
      "linear-gradient(135deg,#334155,#64748b,#94a3b8)";

  }

  else if (condition.includes("rain")) {

    document.body.style.background =
      "linear-gradient(135deg,#0f172a,#1d4ed8,#1e40af)";

  }

  else if (condition.includes("snow")) {

    document.body.style.background =
      "linear-gradient(135deg,#dbeafe,#93c5fd,#60a5fa)";

  }

  else {

    document.body.style.background =
      "linear-gradient(135deg,#0f172a,#172554,#1e3a8a)";

  }

}

/* =========================================
                SEARCH BUTTON
========================================= */

searchBtn.addEventListener("click", () => {

  const city =
    searchInput.value.trim();

  if (city !== "") {

    getWeather(city);

  }

});

/* =========================================
                ENTER KEY SEARCH
========================================= */

searchInput.addEventListener("keypress", (e) => {

  if (e.key === "Enter") {

    const city =
      searchInput.value.trim();

    if (city !== "") {

      getWeather(city);

    }

  }

});

/* =========================================
                CURRENT LOCATION
========================================= */

locationBtn.addEventListener("click", () => {

  navigator.geolocation.getCurrentPosition(

    async (position) => {

      const lat =
        position.coords.latitude;

      const lon =
        position.coords.longitude;

      try {

        showLoader();

        const url =
          `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${lat},${lon}&days=7&aqi=yes&alerts=no`;

        const response =
          await fetch(url);

        const data =
          await response.json();

        updateCurrentWeather(data);

        updateHourlyForecast(
          data.forecast.forecastday[0].hour
        );

        updateWeeklyForecast(
          data.forecast.forecastday
        );

        updateMap(
          lat,
          lon,
          data.location.name
        );

        changeBackground(
          data.current.condition.text
        );

        hideLoader();

      }

      catch (error) {

        console.log(error);

        hideLoader();

        showError();

      }

    },

    () => {

      alert(
        "Location access denied"
      );

    }

  );

});

/* =========================================
                THEME BUTTON
========================================= */

let darkMode = true;

themeBtn.addEventListener("click", () => {

  darkMode = !darkMode;

  if (!darkMode) {

    document.body.style.color =
      "#111";

    themeBtn.innerHTML = "☀️";

  }

  else {

    document.body.style.color =
      "#fff";

    themeBtn.innerHTML = "🌙";

  }

});

/* =========================================
                SHOW LOADER
========================================= */

function showLoader() {

  loader.style.display = "flex";

}

/* =========================================
                HIDE LOADER
========================================= */

function hideLoader() {

  loader.style.display = "none";

}

/* =========================================
                SHOW ERROR
========================================= */

function showError() {

  errorMessage.style.display = "block";

}

/* =========================================
                HIDE ERROR
========================================= */

function hideError() {

  errorMessage.style.display = "none";

}

/* =========================================
                DEFAULT WEATHER
========================================= */

getWeather("Karnal");
