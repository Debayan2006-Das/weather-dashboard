// Atmos Weather Dashboard
// Uses Open-Meteo Geocoding + Forecast REST APIs (no API key required).
const form = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchButton = document.getElementById("searchButton");
const statusText = document.getElementById("status");
const forecastGrid = document.getElementById("forecastGrid");

const weatherCodes = {
  0: ["Clear sky", "☀"], 1: ["Mainly clear", "🌤"], 2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁"], 45: ["Fog", "🌫"], 48: ["Depositing rime fog", "🌫"],
  51: ["Light drizzle", "🌦"], 53: ["Drizzle", "🌦"], 55: ["Dense drizzle", "🌧"],
  56: ["Freezing drizzle", "🌧"], 57: ["Freezing drizzle", "🌧"],
  61: ["Light rain", "🌦"], 63: ["Rain", "🌧"], 65: ["Heavy rain", "🌧"],
  66: ["Freezing rain", "🌧"], 67: ["Heavy freezing rain", "🌧"],
  71: ["Light snow", "🌨"], 73: ["Snow", "🌨"], 75: ["Heavy snow", "❄"],
  77: ["Snow grains", "❄"], 80: ["Rain showers", "🌦"], 81: ["Rain showers", "🌧"],
  82: ["Heavy showers", "⛈"], 85: ["Snow showers", "🌨"], 86: ["Heavy snow showers", "🌨"],
   drizzle: ["Drizzle", "🌦"], 95: ["Thunderstorm", "⛈"], 96: ["Thunderstorm with hail", "⛈"], 99: ["Thunderstorm with hail", "⛈"]
};

function weatherInfo(code) {
  return weatherCodes[code] || ["Weather conditions", "🌤"];
}
function setStatus(message, isError = false) {
  statusText.textContent = message;
  statusText.classList.toggle("error", isError);
}
function setLoading(isLoading) {
  searchButton.disabled = isLoading;
  searchButton.innerHTML = isLoading ? "Loading…" : 'Search <span aria-hidden="true">→</span>';
}
function safeNumber(value, digits = 0) {
  return Number.isFinite(value) ? Number(value).toFixed(digits) : "--";
}

async function getCoordinates(city) {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.search = new URLSearchParams({ name: city, count: "1", language: "en", format: "json" });
  const response = await fetch(url);
  if (!response.ok) throw new Error("The location service is unavailable. Please try again.");
  const data = await response.json();
  if (!data.results || data.results.length === 0) {
    throw new Error(`We couldn't find "${city}". Check the spelling and try again.`);
  }
  return data.results[0];
}

async function getWeather(latitude, longitude) {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.search = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,pressure_msl,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,uv_index_max",
    timezone: "auto",
    forecast_days: "5"
  });
  const response = await fetch(url);
  if (!response.ok) throw new Error("Weather data could not be loaded. Please try again shortly.");
  return response.json();
}

function renderCurrent(place, data) {
  const current = data.current;
  const [description, icon] = weatherInfo(current.weather_code);
  document.getElementById("cityName").textContent = place.name;
  const area = [place.admin1, place.country].filter(Boolean).join(", ");
  document.getElementById("locationLine").textContent = area || "Selected location";
  document.getElementById("weatherIcon").textContent = icon;
  document.getElementById("temperature").innerHTML = `${safeNumber(current.temperature_2m)}<span>°</span>`;
  document.getElementById("condition").textContent = description;
  document.getElementById("feelsLike").textContent = `Feels like ${safeNumber(current.apparent_temperature)}°C`;
  document.getElementById("humidity").innerHTML = `${safeNumber(current.relative_humidity_2m)}<small>%</small>`;
  document.getElementById("wind").innerHTML = `${safeNumber(current.wind_speed_10m, 1)}<small> km/h</small>`;
  document.getElementById("pressure").innerHTML = `${safeNumber(current.pressure_msl)}<small> hPa</small>`;
  document.getElementById("uv").textContent = safeNumber(data.daily.uv_index_max?.[0], 1);
  const time = current.time ? new Date(current.time).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "Just now";
  document.getElementById("updatedAt").textContent = `Updated ${time}`;
}

function renderForecast(daily) {
  forecastGrid.replaceChildren();
  daily.time.forEach((date, index) => {
    const [description, icon] = weatherInfo(daily.weather_code[index]);
    const card = document.createElement("article");
    card.className = "forecast-card";
    const day = document.createElement("div");
    day.className = "forecast-day";
    day.textContent = index === 0 ? "Today" : new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { weekday: "short" });
    const symbol = document.createElement("div");
    symbol.className = "forecast-icon";
    symbol.textContent = icon;
    const temperatures = document.createElement("div");
    temperatures.className = "forecast-temp";
    temperatures.textContent = `${safeNumber(daily.temperature_2m_max[index])}°`;
    const low = document.createElement("span");
    low.className = "forecast-low";
    low.textContent = `${safeNumber(daily.temperature_2m_min[index])}°`;
    temperatures.append(low);
    const note = document.createElement("div");
    note.className = "forecast-desc";
    note.textContent = description;
    card.append(day, symbol, temperatures, note);
    forecastGrid.append(card);
  });
}

async function searchWeather(city) {
  setLoading(true);
  setStatus(`Finding weather for ${city}…`);
  try {
    // First REST request resolves the city name to coordinates.
    const place = await getCoordinates(city);
    // Second REST request fetches current conditions and daily forecast.
    const weather = await getWeather(place.latitude, place.longitude);
    if (!weather.current || !weather.daily) throw new Error("The weather service returned incomplete data.");
    renderCurrent(place, weather);
    renderForecast(weather.daily);
    setStatus(`Showing live weather for ${place.name}.`);
  } catch (error) {
    console.error("Weather request failed:", error);
    setStatus(error instanceof TypeError ? "Network error. Check your internet connection and try again." : error.message, true);
  } finally {
    setLoading(false);
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const city = cityInput.value.trim();
  if (!city) {
    setStatus("Please enter a city name.", true);
    cityInput.focus();
    return;
  }
  searchWeather(city);
});

// Load an initial city so the dashboard is populated on first visit.
cityInput.value = "Kolkata";
searchWeather("Kolkata");
