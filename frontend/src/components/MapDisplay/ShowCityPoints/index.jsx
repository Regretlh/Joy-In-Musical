/* eslint-disable react-hooks/exhaustive-deps */
import { Button } from "antd";
import { useRef, useEffect, useState } from "react";
import { Cartesian3, Color, VerticalOrigin } from "cesium";
import * as Cesium from "cesium";

// 导入 cityList.json 数据
import cityList from '../data/cityList.json';

function ShowCityPoints({ viewerRef }) {
    const cityPointsRef = useRef([]); // 存储所有城市实体
    const [isCitiesShown, setIsCitiesShown] = useState(false);
    const [apiData, setApiData] = useState(null); // 存储接口返回的数据
    const [loading, setLoading] = useState(false);

    // 请求远程城市数据
    useEffect(() => {
        const fetchRemoteData = async () => {
            setLoading(true);
            try {
                const response = await fetch("http://localhost:8000/api/city");
                if (!response.ok) throw new Error("网络响应失败");

                const data = await response.json();

                const formatted = data.map(item => ({
                    pk: item.pk,
                    name: item.name || "未知",
                    seq: item.seq || 0,
                }));

                setApiData(formatted);
            } catch (error) {
                console.error("请求失败:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchRemoteData();
    }, []);

    // 获取颜色：seq越小 → 红色；越大 → 白色
    const getColorBySeq = (seq) => {
        // 假设最大最小值用于归一化
        const minSeq = Math.min(...apiData.map(d => d.seq));
        const maxSeq = Math.max(...apiData.map(d => d.seq));

        const normalized = (seq - minSeq) / (maxSeq - minSeq || 1); // 避免除零
        const red = 1 - normalized;
        const green = 1 - normalized;
        const blue = 1;

        return Color.fromCssColorString(`rgba(${red * 255}, ${green * 255}, ${255}, 1)`);
    };

    // 显示所有匹配的城市点
    const handleShowCities = () => {
        if (!apiData) {
            alert("正在加载城市数据，请稍后再试");
            return;
        }

        if (cityPointsRef.current.length > 0) {
            viewerRef.current.flyTo(viewerRef.current.entities);
            return;
        }

        const entities = [];

        apiData.forEach(apiCity => {
            const matchedCities = cityList.filter(city =>
                city.name.startsWith(apiCity.name.slice(0, 2))
            );

            matchedCities.forEach(city => {
                const center = city.centerPoint.split(",").map(Number);
                const position = Cartesian3.fromDegrees(center[0], center[1]);

                const color = getColorBySeq(apiCity.seq);

                const entity = viewerRef.current.entities.add({
                    position: position,
                    point: {
                        pixelSize: 16,
                        color: color,
                    },
                    label: {
                        text: `${city.name}\n演出量: ${apiCity.seq}`,
                        font: "12px sans-serif",
                        fillColor: Color.WHITE,
                        outlineColor: Color.BLACK,
                        outlineWidth: 1,
                        verticalOrigin: VerticalOrigin.BOTTOM,
                        pixelOffset: new Cartesian3(0, -20, 0),
                        show: false, // 默认不显示 label
                    },    
                });

                entities.push(entity);
            });
        });

        cityPointsRef.current = entities;

        // 添加点击事件监听器
        const viewer = viewerRef.current;
        const clickHandler = viewer.screenSpaceEventHandler;
        clickHandler.setInputAction((movement) => {
        const pickedObject = viewer.scene.pick(movement.position);
        if (pickedObject && pickedObject.id && pickedObject.id.label) {
            const selectedEntity = pickedObject.id;
            // 关闭其他 label
            cityPointsRef.current.forEach((entity) => {
            if (entity.label) {
                entity.label.show = entity === selectedEntity;
            }
            });
        }
        }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

        viewerRef.current.flyTo(viewerRef.current.entities);
        setIsCitiesShown(true);
    };

    // 清除所有城市点
    const handleResetView = () => {
        if (viewerRef.current && cityPointsRef.current.length > 0) {
        cityPointsRef.current.forEach((entity) => {
            viewerRef.current.entities.remove(entity);
        });
        cityPointsRef.current = [];
        }
        viewerRef.current.camera.flyHome(1);
        setIsCitiesShown(false);
    };

    // 组件卸载时清理
    useEffect(() => {
        return () => {
        if (viewerRef.current && cityPointsRef.current.length > 0) {
            cityPointsRef.current.forEach((entity) => {
            viewerRef.current.entities.remove(entity);
            });
            cityPointsRef.current = [];
        }
        };
    }, []);

    return (
        <Button
        type="primary"
        style={{ 
            position: "absolute", 
            right: 50, 
            top: 50,
            width: 120,
            zIndex: 1000,
        }}
        onClick={isCitiesShown ? handleResetView : handleShowCities}
        loading={loading}
        >
        {isCitiesShown ? "隐藏城市热力值" : "显示城市热力值"}
        </Button>
    );
    }

    export default ShowCityPoints;