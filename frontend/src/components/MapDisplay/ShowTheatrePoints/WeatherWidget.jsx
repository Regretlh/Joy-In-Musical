// WeatherWidget.jsx
import React, { useState, useEffect } from 'react';
import cityList from '../data/cityList.json';

const iconMap = {
    Clear: './assets/sunny.png',
    Clouds: './assets/cloudy.png',
    Rain: './assets/rainny.png',
    default: './assets/otherweather.png'
};

const WeatherWidget = ({ city }) => {
    const [weather, setWeather] = useState({
        temp: '--℃',
        condition: '加载中',
        icon: './assets/otherweather.png',
        description: ''
    });

    // 获取城市坐标
    const getCoordinatesFromCityName = (cityName) => {
        if (cityName == "全部城市") {
            return null;
        }
        const trimmedCityName = cityName.replace(/市$/, '');
        let foundCity = cityList.find(c => c.name.replace(/市$/, '') === trimmedCityName);

        if (foundCity && foundCity.centerPoint) {
            const [lon, lat] = foundCity.centerPoint.split(',').map(Number);
            return { lat, lon };
        }

        console.warn(`未找到城市: ${cityName}，请检查拼写或是否存在于 cityList`);
        return null;
    };

    useEffect(() => {
        if (!city || city === "全部城市" || city === "未知城市") return;

        const fetchWeather = async () => {
            const coordinates = getCoordinatesFromCityName(city);
            if (!coordinates) {
                console.error("未找到城市的坐标");
                return;
            }

            const { lat, lon } = coordinates;
            const API_KEY = "79abdfc2f4d7d8c3373b8c34d7a887bf";

            try {
                const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}&lang=zh_cn`);
                const data = await res.json();

                const iconKey = iconMap[data.weather[0].main] ? data.weather[0].main : 'default';
                const iconUrl = iconMap[iconKey];

                setWeather({
                    temp: `${data.main.temp}℃`,
                    condition: data.weather[0].main,
                    description: data.weather[0].description,
                    icon: iconUrl
                });
            } catch (error) {
                console.error('获取天气失败:', error);
                setWeather({
                    temp: '--℃',
                    condition: '失败',
                    description: '',
                    icon: '/icons/other.png'
                });
            }
        };

        fetchWeather();
    }, [city]);

    return (
        <div
            style={{
                position: 'absolute',
                left: `50px`,   // 固定位置
                width:'200px',
                top: `100px`,
                background: '#08519c',
                padding: '10px',
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
                zIndex: 1000,
                cursor: 'default',
                display: 'flex',
                alignItems: 'center',
                color: 'white'
            }}
        >
            <img
                src={weather.icon}
                alt="天气图标"
                style={{ width: '55px', height: '55px' ,marginLeft: '15px'}}
                onError={(e) => e.target.src = '附件/other.png'}
            />
            <div style={{ marginLeft: '30px' }}>
                <h3>{city}</h3>
                <p>{weather.condition}</p>
                <p><strong>{weather.temp}</strong></p>
            </div>
        </div>
    );
};

export default WeatherWidget; 