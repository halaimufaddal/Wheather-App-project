// generate API key
const api = "edac600cbfb8be97089403ab8bc1d058";

// DOM elements
const cityName = document.querySelector("#search_city");
const search = document.querySelector("#search_img");
const weatherLeft = document.querySelector(".weather-left");
const weatherRight = document.querySelector(".weather-right");
const degreeConverter = document.querySelector("#unit_selector");

// search button click
search.addEventListener("click", () => {
  const cityValue = cityName.value.trim();
  if (!cityValue) return alert("Please enter a city name");
  getData(cityValue);
});

async function getData(cityValue) {
  try {
    const unit = degreeConverter.value;

    // ---------- CURRENT WEATHER ----------
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${cityValue}&appid=${api}&units=${unit}`
    );
    if (!response.ok) throw new Error("City not found");
    const details = await response.json();
    console.log(details);

    // city
    const name = details.name;
    weatherLeft.querySelector(".city").textContent = name;

    // icon
    const icon = details.weather[0].icon;
    weatherLeft.querySelector("#icon").src =
      `https://openweathermap.org/img/wn/${icon}@2x.png`;

    // climate
    const climate = details.weather[0].description.toUpperCase();
    weatherLeft.querySelector(".climate").textContent = climate;

    // temperature
    const temp = Math.round(details.main.temp);
    weatherLeft.querySelector(".temp").textContent =
      unit === "metric" ? `${temp}°C` : `${temp}°F`;

    // feels like
    const feels_like = Math.floor(details.main.feels_like);
    weatherRight.querySelector("#feels_like").textContent =
      unit === "metric" ? `${feels_like}°C` : `${feels_like}°F`;

    // humidity
    const humidity = details.main.humidity;
    weatherRight.querySelector("#humidity").textContent =
      `Humidity ${humidity}%`;

    // wind speed
    const wind = details.wind.speed;
    weatherRight.querySelector("#wind").textContent =
      unit === "metric" ? `${wind} m/s` : `${wind} mph`;

    // pressure
    const pressure = details.main.pressure;
    weatherRight.querySelector("#pressure").textContent =
      `Pressure ${pressure} hPa`;

    // ---------- FORECAST ----------
    const forecastRes = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${cityValue}&appid=${api}&units=${unit}`
    );
    if (!forecastRes.ok) throw new Error("Forecast not available");
    const forecastData = await forecastRes.json();
    console.log(forecastData);

    const forecastContainer = document.querySelector(".forecast-cards");
    forecastContainer.innerHTML = "";

    // pick only 12:00 entries for each day
    const dailyForecast = {};
    forecastData.list.forEach((item) => {
      if (item.dt_txt.includes("12:00:00")) {
        const date = new Date(item.dt * 1000);
        const weekday = date.toLocaleDateString("en-US", { weekday: "short" });
        dailyForecast[weekday] = item;
      }
    });

    Object.values(dailyForecast).slice(0, 5).forEach((day) => {
      const date = new Date(day.dt * 1000);
      const weekday = date.toLocaleDateString("en-US", { weekday: "short" });
      const icon = day.weather[0].icon;
      const min = Math.round(day.main.temp_min);
      const max = Math.round(day.main.temp_max);

      const card = document.createElement("div");
      card.classList.add("forecast-card");
      card.innerHTML = `
        <p class="forecast-day">${weekday}</p>
        <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="icon">
        <p>${max}° / ${min}°</p>
      `;
      forecastContainer.appendChild(card);
    });
  } catch (err) {
    console.error(err);
    alert(err.message);
  }
}
