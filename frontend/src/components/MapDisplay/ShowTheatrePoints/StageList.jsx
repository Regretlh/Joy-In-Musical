import React from 'react';

function StageList({ stages = [], theatreName = null, position = { top: 80, left: 10 }, onClose }) {
    console.log('stageList:', stages.length);
    return (
        <div
            style={{
                position: 'absolute',
                top: `${position.top}px`,
                left: `${position.left}px`,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                padding: '10px',
                color: 'white',
                zIndex: 1005,
                maxHeight: '300px',
                overflowY: 'auto',
                maxWidth: '250px'
            }}
            onMouseLeave={onClose}
        >
             {theatreName ? (
                <>
                    <h3>【{theatreName}】的舞台列表</h3>
                    {stages.length === 1 ? (
                        // 如果只有一个舞台，只显示座位数
                        <p>座位数：{stages[0].seats}</p>
                    ) : (
                        // 否则显示完整列表
                        <ul>
                            {stages.length > 0 ? (
                                stages.map((stage) => (
                                    <li key={stage.pk}>
                                        舞台名称：{stage.name || '无名称'} - 座位数：{stage.seats}
                                    </li>
                                ))
                            ) : (
                                <li>暂无舞台信息</li>
                            )}
                        </ul>
                    )}
                </>
            ) : (
                <p>请先点击地图上的剧院点</p>
            )}
        </div>
    );
}

export default StageList;