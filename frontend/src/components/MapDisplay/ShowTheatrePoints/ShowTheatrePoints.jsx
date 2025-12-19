import * as Cesium from "cesium";
import React, { useEffect, useState, useMemo } from "react";
import { Cascader } from "antd";
import jy_location from "../data/jy_location.json";
import theatre from "../data/theatre.json";
import cityList from "../data/cityList.json";
import stageList from "../data/stage.json";
import city from "../data/city.json";
import WeatherWidget from "./WeatherWidget";
import StageList from "./StageList";

// 构建 cityData：以 pk 为 key，保存城市名称（含“市”）
const cityData = {};
city.forEach(c => {
    const pk = parseInt(c.pk);
    cityData[pk] = c.name;
});

// 构建 theatreMap：以字符串形式的 city PK 为 key
const theatreMap = theatre.reduce((acc, theatreItem) => {
    const location = jy_location.find(loc => loc.pk === theatreItem.location);
    if (location) {
        const cityKey = String(theatreItem.city);
        if (!acc[cityKey]) acc[cityKey] = [];
        acc[cityKey].push({
            ...theatreItem,
            latitude: location.latitude,
            longitude: location.longitude,
        });
    }
    return acc;
}, {});

// 添加剧院点
function addTheatrePoints(viewer, theatres) {
    if (!viewer) return; // 👈 加上这句防止 viewer 未定义
    removeTheatreEntities(viewer); 
    theatres.forEach((theatre) => {
        viewer.entities.add({
            position: Cesium.Cartesian3.fromDegrees(theatre.longitude, theatre.latitude),
            /*point: {
                pixelSize: 14,
                color: Cesium.Color.YELLOW,
                heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
            },*/
            billboard: {
                image: '/site.svg', // 本地或 CDN 上的 SVG 路径
                width: 32,
                height: 32,
                heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
            },
            label: {
                text: theatre.name,
                font: "12px sans-serif",
                fillColor: Cesium.Color.YELLOW,
                style: Cesium.LabelStyle.FILL_AND_OUTLINE,
                verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
                pixelOffset: new Cesium.Cartesian2(0, -15),
                show: false,
            },
            description: `<div><strong>名称：</strong>${theatre.name}</div>
                          <div><strong>PK：</strong>${theatre.pk}</div>`,
            type: 'theatre'  // 添加类型标识
        });
    });
}

function removeTheatreEntities(viewer) {
    const entities = viewer.entities.values;
    for (let i = entities.length - 1; i >= 0; i--) {
        const entity = entities[i];
        if (entity.type === 'theatre') {
            viewer.entities.remove(entity);
        }
    }
}

// 飞到指定城市
function flyToCity(viewer, cityId) {
    if (!viewer) return;
    if (cityId === "all") {
        viewer.camera.flyHome(1.5);
        addTheatrePoints(viewer, Object.values(theatreMap).flat());
        return;
    }
    const theatresInCity = theatreMap[cityId];
    if (theatresInCity && theatresInCity.length > 0) {
        const center = theatresInCity[0];
        viewer.camera.flyTo({
            destination: Cesium.Rectangle.fromDegrees(
                center.longitude - 0.5,
                center.latitude - 0.5,
                center.longitude + 0.5,
                center.latitude + 0.5
            ),
        });
        addTheatrePoints(viewer, theatresInCity);
    }
}

function ShowTheatrePoints({ viewerRef }) {
    const [selectedCity, setSelectedCity] = useState("全部城市");
    const [selectedTheatre, setSelectedTheatre] = useState(null);
    const [stagePosition, setStagePosition] = useState({ top: 80, left: 10 });

    // 生成城市选项
    const options = useMemo(() => {
        const opts = Object.keys(theatreMap).map(cityId => {
            const cityName = cityData[parseInt(cityId)] || null;
            return {
                value: cityId,
                label: cityName ? cityName : `未知城市 ${cityId}`,
            };
        });
        opts.unshift({ value: "all", label: "全部城市" });
        return opts;
    }, []);

    // 监听城市选择
    const handleCityChange = (value) => {
        if (!viewerRef.current) return;
        if (value && value.length > 0) {
            const cityId = value[0];
            flyToCity(viewerRef.current, cityId);
            const name = cityId === 'all' ? '全部城市' : (cityData[parseInt(cityId)] || '未知城市');
            setSelectedCity(name);
            setSelectedTheatre(null); // 切换城市时关闭舞台弹窗
        }
    };

    // 初始化剧院点和点击事件（只绑定一次点击事件）
    useEffect(() => {
        if (!viewerRef.current) {
            console.log('Viewer is not initialized yet.');
            return;
        }
        const viewer = viewerRef.current;
        const clickHandler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
        clickHandler.setInputAction((click) => {
            const pickedObject = viewer.scene.pick(click.position);
            if (Cesium.defined(pickedObject) && pickedObject.id?.description) {
                const entity = pickedObject.id;
                const description = entity.description.getValue();
                const nameMatch = description.match(/名称：<\/strong>(.+?)</i);
                const pkMatch = description.match(/PK：<\/strong>(\d+)/i);
                const theatreData = {
                    name: nameMatch ? nameMatch[1].trim() : "未知剧院",
                    pk: pkMatch ? pkMatch[1] : null,
                };
                setStagePosition({
                    top: click.position.y + 10,
                    left: click.position.x + 10
                });
                setSelectedTheatre(theatreData);
                console.log('选中的剧院:', theatreData);
            }
        }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

        return () => {
            clickHandler.destroy();
        };
    }, [viewerRef.current]);

    const handleStageClose = () => {
        setSelectedTheatre(null);
    };
    
    // 渲染前
    if (selectedTheatre) {
        stageList.forEach(s => {
            console.log(
                `stage.theatre (${typeof s.theatre}):`, s.theatre,
                `selectedTheatre.pk (${typeof selectedTheatre.pk}):`, selectedTheatre.pk,
                `匹配?:`, String(s.theatre) === String(selectedTheatre.pk)
            );
        });

        const filtered = stageList.filter(stage => String(stage.theatre) === String(selectedTheatre.pk));
        console.log("匹配到的舞台:", filtered);
    }

    return (
        <>
            <Cascader
                options={options}
                placeholder="请选择城市"
                defaultValue={["all"]}
                onChange={handleCityChange}
                style={{
                    position: "absolute",
                    top: 50,
                    left: 50,
                    width: "138px",
                    zIndex: 1005,
                    height:"35px"
                }}
            />

            {/* 新增：清空按钮 */}
            <button
                onClick={() => {
                    if (viewerRef.current) {
                        removeTheatreEntities(viewerRef.current);
                    }
                }}
                style={{
                position: "absolute",
                top: 50,
                left: 200, // 放在 Cascader 右边
                zIndex: 1005,
                padding: "4px 8px",
                backgroundColor: "#f0f0f0",
                border: "1px solid #ccc",
                borderRadius: "4px",
                cursor: "pointer",
                height:"35px",
                width:"50px"
                }}
            >
                清空
            </button>
            
            <WeatherWidget
                city={selectedCity}
                style={{
                    position: "absolute",
                    top: 80,
                    left: 30,
                }}
            />
            {selectedTheatre && (
                <StageList
                    // 关键：用字符串比较，防止类型不一致导致匹配不到
                    stages={stageList.filter(stage => String(stage.theatre) === String(selectedTheatre.pk))}
                    theatreName={selectedTheatre.name}
                    position={stagePosition}
                    onClose={handleStageClose}
                />
            )}
        </>
    );
}

export default ShowTheatrePoints;