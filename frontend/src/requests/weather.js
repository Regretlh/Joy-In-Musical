import axios from 'axios';

const API_KEY = "929f64a92fafa36ea67f0b0553d1da80";

export async function getWeatherData(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=zh_cn`;
  const response = await axios.get(url);
  return response.data;
}
