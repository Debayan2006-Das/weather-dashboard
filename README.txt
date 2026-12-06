ASYNCHRONOUS JAVASCRIPT & RESTFUL APIs
======================================

PROJECT: Atmos — Real-time Weather Dashboard

FOLDER STRUCTURE
----------------
index.html       Dashboard structure
css/style.css    Responsive visual design
js/script.js     Fetch API, async/await, JSON parsing and rendering

HOW TO RUN
----------
1. Extract the ZIP.
2. Keep the css and js folders beside index.html.
3. Open index.html in a browser with an internet connection.
4. Search for a city to view current weather and a 5-day outlook.

FEATURES COVERED
----------------
- Fetch API with async/await
- Public REST API requests and JSON response parsing
- City search using Open-Meteo Geocoding API
- Weather data using Open-Meteo Forecast API
- Current temperature, feels-like temperature, humidity, wind and pressure
- 5-day forecast rendered dynamically from JSON
- Loading state, empty result handling and network/API error handling
- Responsive layout for desktop, tablet and mobile

API NOTES
---------
This project uses Open-Meteo public APIs and does not require an API key.
Geocoding: https://geocoding-api.open-meteo.com/v1/search
Forecast:  https://api.open-meteo.com/v1/forecast
Data provider: https://open-meteo.com/

A live internet connection is required for weather data. If the browser blocks
requests when opening the file directly, run it using VS Code Live Server or
publish the folder with GitHub Pages.
