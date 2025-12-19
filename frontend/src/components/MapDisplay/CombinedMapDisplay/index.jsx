// src/components/MapDisplay/CombinedMapDisplay/index.jsx

import React, { useRef, useEffect } from 'react';
import ShowCityPoints from '../ShowCityPoints';
import ShowTheatrePoints from '../ShowTheatrePoints/ShowTheatrePoints';
import CityHeatMap from '../CityHeatMap/CityHeatMap'; // 新增的热力地图组件
import * as Cesium from "cesium";
import { Viewer, Ion } from "cesium";
import { DEFAULT_ION_TOKEN, DEFAULT_VIEW_RECTANGLE } from "../../../config/config";
import HeatMapChart from '../CityHeatMap/CityHeatMap';

const CombinedMapDisplay = ({ viewerRef }) => {
    const cesiumContainer = useRef(null);

    useEffect(() => {
        let viewer = null;
        Cesium.Ion.defaultAccessToken = DEFAULT_ION_TOKEN;

        if (cesiumContainer.current && !viewerRef.current) {
            viewer = new Viewer(cesiumContainer.current, {
                baseLayerPicker: false,
                animation: false,
                fullscreenButton: false,
                geocoder: false,
                homeButton: false,
                sceneModePicker: false,
                timeline: false,
                navigationHelpButton: false,
                automaticallyTrackDataSourceClocks: true,
                automaticResize: true,
            });
            viewerRef.current = viewer;
            viewer.camera.setView({ destination: DEFAULT_VIEW_RECTANGLE });
            viewer._cesiumWidget._creditContainer.style.display = 'none';
        }

        return () => {
            if (viewerRef.current) {
                viewerRef.current.destroy();
                viewerRef.current = null;
            }
        };
    }, []);

    return (
        <div style={{ height: "100%", width: "100%", position: "relative" }}>
            <div style={{ position: "relative", height: "100%", width: "100%" }}>
                <div
                    ref={cesiumContainer}
                    className="container"
                    style={{
                        height: "100%",
                        width: "100%",
                        top: 0,
                        left: 0,
                        zIndex: 0,
                    }}
                ></div>

                {/* 使用新的热力地图组件 */}
                <HeatMapChart viewerRef={viewerRef} />

                {/* 其他子组件 */}
                <ShowCityPoints viewerRef={viewerRef} />
                <ShowTheatrePoints viewerRef={viewerRef} />
            </div>
        </div>
    );
};

export default CombinedMapDisplay;