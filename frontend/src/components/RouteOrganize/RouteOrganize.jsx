import React, { useState } from 'react';
import axios from 'axios';
import './RouteOrganize.css';

function RouteOrganize() {
  const [mode, setMode] = useState('crosscity');
  const [formData, setFormData] = useState({
    from_city: '',
    to_city: '',
    theatre_id: '',
    date: new Date().toISOString().split('T')[0],
    start_time: '00:00',
    end_time: '23:59',
    city: '',
    from_place: '',
    to_theatre: '',
  });
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      let url, params;

      if (mode === 'crosscity') {
        url = 'http://localhost:8000/crosscity';
        params = {
          from_city: formData.from_city,
          to_city: formData.to_city,
          theatre_id: formData.theatre_id,
          date: formData.date,
          start_time: formData.start_time,
          end_time: formData.end_time,
        };
      } else {
        url = 'http://localhost:8000/innercity_commute';
        params = {
          city: formData.city,
          from_place: formData.from_place,
          to_theatre: formData.to_theatre,
        };
      }

      const { data } = await axios.get(url, { params });
      setResults(data);
    } catch (err) {
      console.error('API Error:', err);
      setError(`请求失败: ${err.response?.data?.detail || err.message}`);
      setResults(null);
    } finally {
      setIsLoading(false);
    }
  };


  const formatTransitPlan = (segments) => {
    if (!segments || !Array.isArray(segments)) {
      console.log('Invalid segments:', segments);
      return [];
    }
    
    const steps = [];
    
    segments.forEach((segment, segIndex) => {
      console.log(`Segment ${segIndex}:`, segment);
      

      if (segment.walking && segment.walking.steps) {
        const walkingSteps = segment.walking.steps;
        if (Array.isArray(walkingSteps) && walkingSteps.length > 0) {
          const totalDistance = walkingSteps.reduce((sum, step) => sum + (parseInt(step.distance) || 0), 0);
          steps.push({
            type: 'walking',
            description: `步行 ${totalDistance}米`,
            details: walkingSteps.map(step => step.instruction || step.road).filter(Boolean).join(' → ')
          });
        } else if (segment.walking.distance) {
          steps.push({
            type: 'walking',
            description: `步行 ${segment.walking.distance}米`,
            details: ''
          });
        }
      }
      

      if (segment.bus && segment.bus.buslines && Array.isArray(segment.bus.buslines)) {
        segment.bus.buslines.forEach((busline, busIndex) => {
          console.log(`Busline ${busIndex}:`, busline);
          
          let transportType = 'bus';
          let icon = '🚌';
          

          if (busline.type === '1' || busline.name?.includes('地铁') || busline.name?.includes('号线')) {
            transportType = 'metro';
            icon = '🚇';
          }
          
          const fromStop = busline.departure_stop?.name || busline.start_stop || '起点';
          const toStop = busline.arrival_stop?.name || busline.end_stop || '终点';
          const viaInfo = busline.via_num ? `经过${busline.via_num}站` : '';
          
          steps.push({
            type: transportType,
            icon: icon,
            description: `乘坐 ${busline.name || '公交'}`,
            from: fromStop,
            to: toStop,
            via: viaInfo,
            duration: busline.duration ? `约${Math.ceil(busline.duration / 60)}分钟` : ''
          });
        });
      }
      

      if (segment.railway && segment.railway.spaces) {
        segment.railway.spaces.forEach(space => {
          steps.push({
            type: 'railway',
            icon: '🚄',
            description: `乘坐 ${space.name}`,
            from: space.start_name || '起点',
            to: space.end_name || '终点',
            duration: space.cost?.duration ? `${Math.ceil(space.cost.duration / 60)}分钟` : ''
          });
        });
      }
    });
    
    return steps;
  };


 const formatInnerCityPlan = (plan) => {
  if (!plan || !Array.isArray(plan)) {
    console.log('Invalid inner city plan:', plan);
    return [];
  }

  const steps = [];

  plan.forEach((segment, segIndex) => {
    console.log(`--- Segment ${segIndex} ---`, segment);


    if (segment.walking) {
      const walk = segment.walking;

      if (walk.distance) {
        steps.push({
          type: 'walking',
          icon: '🚶',
          description: `步行 ${walk.distance} 米`,
    
          details: null
        });
      }


      if (Array.isArray(walk.steps) && walk.steps.length > 0) {
        walk.steps.forEach((stepDetail, detailIdx) => {
          steps.push({
            type: 'walking-detail',
            icon: '🔹',

            description: stepDetail.instruction || `${stepDetail.distance || ''} 米`,
            details: stepDetail.road || ''  
          });
        });
      }
    }


    if (segment.bus && Array.isArray(segment.bus.buslines)) {
      segment.bus.buslines.forEach((busline, busIdx) => {
        console.log(`=== Busline ${busIdx} ===`, busline);


        let transportType = 'bus';
        let icon = '🚌';
        if (
          busline.type === '地铁线路' ||
          busline.name?.includes('地铁') ||
          busline.name?.includes('号线')
        ) {
          transportType = 'metro';
          icon = '🚇';
        }

        const fromStop = busline.departure_stop?.name || busline.start_stop || '起点';
        const toStop   = busline.arrival_stop?.name   || busline.end_stop   || '终点';
        const viaInfo  = busline.via_num
                          ? `经过 ${busline.via_num} 站`
                          : '';


        steps.push({
          type: transportType,
          icon: icon,
          description: `乘坐 ${busline.name || '公交/地铁'}`,
          from: fromStop,
          to: toStop,
          via: viaInfo,
          duration: busline.duration
                      ? `约 ${Math.ceil(busline.duration / 60)} 分钟`
                      : ''
        });


        if (Array.isArray(busline.via_stops) && busline.via_stops.length > 0) {
          busline.via_stops.forEach((via, viaIdx) => {
            steps.push({
              type: 'bus-stop',
              icon: '📍',
              description: `途径 ${via.name}`,
              details: ''
            });
          });
        }
      });
    }


    if (segment.railway && Array.isArray(segment.railway.spaces)) {
      segment.railway.spaces.forEach((space, rIdx) => {
        console.log(`>>> Railway space ${rIdx} >>>`, space);
        steps.push({
          type: 'railway',
          icon: '🚄',
          description: `乘坐 ${space.name || '火车'}`,
          from: space.start_name || '起点',
          to: space.end_name   || '终点',
          duration: space.cost?.duration
                      ? `约 ${Math.ceil(space.cost.duration / 60)} 分钟`
                      : ''
        });
      });
    }


    if (segment.taxi && segment.taxi.distance) {
      steps.push({
        type: 'taxi',
        icon: '🚕',
        description: `打车 ${segment.taxi.distance || ''} 米`,
        duration: segment.taxi.drivetime
                    ? `约 ${Math.ceil(parseInt(segment.taxi.drivetime) / 60)} 分钟`
                    : '',
        details: segment.taxi.price
                    ? `费用约 ¥${segment.taxi.price}`
                    : ''
      });
    }
  });

  return steps;
};
  // 格式化座位信息
  const formatSeats = (seats) => {
    if (!seats || !Array.isArray(seats)) return '';
    
    const availableSeats = seats.filter(seat => seat.left && seat.left !== '0' && seat.left !== 0);
    if (availableSeats.length === 0) return '无余票';
    
    return availableSeats.map(seat => 
      `${seat.type}: ¥${seat.price} (余${seat.left})`
    ).join(' | ');
  };


  const estimateTotalTime = (segments) => {
    if (!segments || !Array.isArray(segments)) return 0;
    
    let totalMinutes = 0;
    
    segments.forEach(segment => {

      if (segment.walking && segment.walking.distance) {
        const walkingMinutes = Math.ceil(parseInt(segment.walking.distance) / 80);
        totalMinutes += walkingMinutes;
      }
      

      if (segment.bus && segment.bus.buslines && Array.isArray(segment.bus.buslines)) {
        segment.bus.buslines.forEach(busline => {
          if (busline.duration) {
            totalMinutes += Math.ceil(busline.duration / 60);
          } else {

            const viaStops = parseInt(busline.via_num) || 0;
            totalMinutes += (viaStops + 1) * 2 + 3;
          }
        });
      }
    });
    
    return totalMinutes || 0;
  };

  return (
    <div className="container">
      <div className="main-content">
        <div className="form-section">
          <div className="form-group">
            <label htmlFor="mode">选择模式</label>
            <select
              id="mode"
              value={mode}
              onChange={(e) => setMode(e.target.value)}
            >
              <option value="crosscity">跨城出行</option>
              <option value="innercity">城内剧院路线</option>
            </select>
          </div>
          
          {mode === 'crosscity' && (
            <div className="form-group">
              <form onSubmit={handleSubmit}>
                <div className="form-grid">
                  <div className="row1"> 
                    <div className="form-group">
                      <label htmlFor="from_city">出发城市</label>
                      <input
                        id="from_city"
                        name="from_city"
                        placeholder="如杭州"
                        value={formData.from_city}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="date">出发日期</label>
                      <input
                        id="date"
                        name="date"
                        type="date"
                        min={new Date().toISOString().split('T')[0]}
                        value={formData.date}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="row2">
                    <div className="form-group">
                      <label htmlFor="to_city">到达城市</label>
                      <input
                        id="to_city"
                        name="to_city"
                        placeholder="如上海"
                        value={formData.to_city}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="start_time">出发时间窗</label>
                      <input
                        id="start_time"
                        name="start_time"
                        type="time"
                        value={formData.start_time}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="row3">
                    <div className="form-group">
                      <label htmlFor="theatre_id">目标剧院</label>
                      <input
                        id="theatre_id"
                        name="theatre_id"
                        placeholder="如上海大剧院"
                        value={formData.theatre_id}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="end_time">结束时间</label>
                      <input
                        id="end_time"
                        name="end_time"
                        type="time"
                        value={formData.end_time}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                </div>
                <button type="submit" disabled={isLoading}>
                  {isLoading ? '规划中...' : '规划跨城路线'}
                </button>
              </form>
            </div>
          )}
          
          {mode === 'innercity' && (
            <div className="form-group">
              <form onSubmit={handleSubmit}>
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="city">所在城市</label>
                    <input
                      id="city"
                      name="city"
                      placeholder="如上海"
                      value={formData.city}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="from_place">起始地点</label>
                    <input
                      id="from_place"
                      name="from_place"
                      placeholder="如人民广场"
                      value={formData.from_place}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="to_theatre">目标剧院</label>
                    <input
                      id="to_theatre"
                      name="to_theatre"
                      placeholder="如上海大剧院"
                      value={formData.to_theatre}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                <button type="submit" disabled={isLoading}>
                  {isLoading ? '规划中...' : '规划城内路线'}
                </button>
              </form>
            </div>
          )}
        </div>
        
        <div className="results-section">
          {isLoading && <p className="loading">规划中，请稍候…</p>}
          {error && <p className="error">{error}</p>}
          
          {results && (
            <div className="results-container">
              <h2>规划结果</h2>
              

              {mode === 'crosscity' && (
                <div>
                  <div className="summary-info">
                    <p><strong>推荐到达站:</strong> {results.best_station || '未知'}</p>
                    <p><strong>到剧院耗时:</strong> {
                      results.station_travel_min || 
                      estimateTotalTime(results.transit_plan) || 
                      '计算中'
                    } 分钟</p>
                  </div>
                  
                  <h3>🚄 最快到达 TOP 5</h3>
                  {results.fastest_trains && results.fastest_trains.length > 0 ? (
                    <div className="trains-container">
                      {results.fastest_trains.map((train, index) => (
                        <div key={index} className="train-card">
                          <div className="train-header">
                            <span className="train-code">{train.train_code}</span>
                            <span className="train-duration">
                              {(() => {
                                const [h, m] = train.duration.split(':');
                                const hour = parseInt(h, 10);
                                const minute = parseInt(m, 10);
                                return `${hour}h${minute}min`;
                              })()}
                            </span>
                          </div>
                          <div className="train-route">
                            <span className="station-time">
                              {train.depart_time} {train.dep_station}
                            </span>
                            <span className="arrow">→</span>
                            <span className="station-time">
                              {train.arrive_time} {train.arr_station}
                            </span>
                          </div>
                          <div className="train-seats">
                            {formatSeats(train.seats)}
                          </div>
                          <div className="train-price">
                            最低票价: ¥{train._min_price}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p>暂无最快到达的火车信息</p>
                  )}
                  
                  <h3>💰 最省钱 TOP 5</h3>
                  {results.cheapest_trains && results.cheapest_trains.length > 0 ? (
                    <div className="trains-container">
                      {results.cheapest_trains.map((train, index) => (
                        <div key={index} className="train-card">
                          <div className="train-header">
                            <span className="train-code">{train.train_code}</span>
                            <span className="train-duration">
                              {(() => {
                                const [h, m] = train.duration.split(':');
                                const hour = parseInt(h, 10);
                                const minute = parseInt(m, 10);
                                return `${hour}h${minute}min`;
                              })()}
                            </span>
                          </div>
                          <div className="train-route">
                            <span className="station-time">
                              {train.depart_time} {train.dep_station}
                            </span>
                            <span className="arrow">→</span>
                            <span className="station-time">
                              {train.arrive_time} {train.arr_station}
                            </span>
                          </div>
                          <div className="train-seats">
                            {formatSeats(train.seats)}
                          </div>
                          <div className="train-price">
                            最低票价: ¥{train._min_price}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p>暂无最便宜的火车信息</p>
                  )}
                  
                  <h3>🗺️ 出行方案 (从{results.best_station}到剧院)</h3>
                  {results.transit_plan && results.transit_plan.length > 0 ? (
                    <div className="transit-plan">
                      {formatTransitPlan(results.transit_plan).map((step, index) => (
                        <div key={index} className={`plan-step ${step.type}`}>
                          <div className="step-icon">
                            {step.icon || (step.type === 'walking' ? '🚶' : step.type === 'metro' ? '🚇' : '🚌')}
                          </div>
                          <div className="step-content">
                            <div className="step-description">
                              {step.description}
                              {step.duration && ` (${step.duration})`}
                            </div>
                            {step.from && step.to && (
                              <div className="step-route">
                                {step.from} → {step.to} {step.via && `(${step.via})`}
                              </div>
                            )}
                            {step.details && (
                              <div className="step-details">{step.details}</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div>
                      <p>暂无出行方案</p>
                      <pre style={{background: '#f0f0f0', padding: '10px', fontSize: '12px'}}>
                        {JSON.stringify(results.transit_plan, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              )}
              
              {mode === 'innercity' && (
                <div>
                  <div className="summary-info">
                    <p><strong>起始地点:</strong> {results.from || formData.from_place}</p>
                    <p><strong>目标剧院:</strong> {results.to || formData.to_theatre}</p>
                    <p><strong>行程时间:</strong> {
                      results.duration_min || 
                      estimateTotalTime(results.plan) || 
                      '未知'
                    } 分钟</p>
                  </div>
                  
                  <h3>🗺️ 出行方案</h3>
                  {results.plan && results.plan.length > 0 ? (
                    <div className="transit-plan">
                      {formatInnerCityPlan(results.plan).map((step, index) => (
                        <div key={index} className={`plan-step ${step.type}`}>
                          <div className="step-icon">
                            {step.icon}
                          </div>
                          <div className="step-content">
                            <div className="step-description">{step.description}</div>
                            {step.from && step.to && (
                              <div className="step-route">
                                {step.from} → {step.to} {step.via && `(${step.via})`}
                              </div>
                            )}
                            {step.details && (
                              <div className="step-details">{step.details}</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p>暂无出行方案</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default RouteOrganize;