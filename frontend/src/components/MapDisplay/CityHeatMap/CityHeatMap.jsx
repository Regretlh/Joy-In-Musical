// src/components/MapDisplay/HeatMapChart/index.jsx

import React, { useRef, useEffect, useState } from 'react';
import chinaMap from '../../../assets/china.json'; // 中国地图 GeoJSON 文件


const HeatMapChart = () => {
    const chartRef = useRef(null);
    const [chartData, setChartData] = useState([]);

    // 请求远程城市数据
    useEffect(() => {
        const fetchRemoteData = async () => {
            try {
                const response = await fetch("http://localhost:8000/api/city");
                if (!response.ok) throw new Error("网络响应失败");

                const data = await response.json();

                const formatted = data.map(item => ({
                    name: item.name || "未知",
                    value: item.seq || 0,
                }));

                setChartData(formatted);
            } catch (error) {
                console.error("请求失败:", error);
            }
        };

        fetchRemoteData();
    }, []);

    // 注册中国地图
    useEffect(() => {
        if (!chartRef.current || !chartData.length) return;

        const chart = echarts.init(chartRef.current);

        echarts.registerMap('china', chinaMap);

        console.log(chinaMap.features.map(f => f.properties.name));

        const option = {
            title: {
                text: '城市演出热力图',
                left: 'center',
                top: '15px', // ✅ 正确的位置配置（单位 px 或 'top'/'center'/'bottom'）
                textStyle: {
                    fontSize: 24,
                    color: '#333',
                    fontWeight: 'bold'
                }
            },
            tooltip: {
                trigger: 'item'
            },
            visualMap: {
                min: 0,
                max: Math.max(...chartData.map(d => d.value), 1),
                inRange: {
                    color: ['#e0f3f8', '#abd9e9', '#74add1', '#4575b4', '#313695']
                },
                text: ['高热度', '低热度'],
                calculable: true,
                bottom: '8%',
                left:"8%"
            },
            series: [{
                name: '演出量',
                type: 'map',
                map: 'china',
                roam: false,
                label: {
                    show: false
                },
                layoutCenter: ['50%', '50%'],  // 地图居中
                layoutSize: '80%',
                data: chartData.map(item => ({
                    name: item.name + '市',
                    value: item.value
                }))
            }]
        };

        chart.setOption(option);

        // 导出按钮点击事件
        window.exportHeatMap = () => {
            const link = document.createElement('a');
            link.href = chart.getDataURL({
                type: 'png',
                pixelRatio: 2,
                backgroundColor: '#fff'
            });
            link.download = 'city_heatmap.png';
            link.click();
        };

        return () => {
            chart.dispose();
        };
    }, [chartData]);

    return (
        <div style={{ position: 'relative', width: '500px', height: '500px' }}>
            <div ref={chartRef} style={{ width: '100%', height: '100%' }}></div>

            {/* 导出按钮 */}
            <button
                onClick={() => window.exportHeatMap()}
                style={{
                    position: 'fixed',
                    bottom: '40px',
                    left: '250px',
                    zIndex: 100000,
                    padding: '6px 12px',
                    backgroundColor: '#08519c',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                }}
            >
                导出热力图为 PNG
            </button>
        </div>
    );
};

export default HeatMapChart;