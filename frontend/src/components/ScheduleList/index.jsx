import { useState, useEffect } from 'react';
import axios from 'axios';
import './index.css';

const ScheduleList = () => {
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const [city, setCity] = useState('');
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(false);

  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [musical, setMusical] = useState('');
  const [theatre, setTheatre] = useState('');

  const [mode, setMode] = useState('day');
  const toggleMode = () => {
    setMode(prev => (prev === 'day' ? 'range' : 'day'));
  };

  const fetchSchedule = async () => {
    if (!date) return alert('请选择日期！');
    const url = `http://localhost:8000/api/schedule?date=${date}${city ? `&city=${city}` : ''}`;
    setLoading(true);
    try {
      const res = await axios.get(url);
      setSchedules(res.data.show_list || []);
    } catch (err) {
      alert('查询失败！');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRangeSchedule = async () => {
    if (!startDate || !endDate) return alert('请选择起止日期！');
    const params = new URLSearchParams();
    params.append('start_date', startDate);
    params.append('end_date', endDate);
    if (city) params.append('city', city);
    if (musical) params.append('musical', musical);
    if (theatre) params.append('theatre', theatre);

    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:8000/schedule/search?${params.toString()}`);
      setSchedules(res.data || []);
    } catch (err) {
      alert('查询失败！');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedule();
  }, []);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    if (isNaN(date)) return '';
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  };

  return (
    <div className="app-container">
      <div className="app-header">
        <h1 className="title">最新演出排期</h1>
        <button onClick={toggleMode} id="switch-button">
          切换为{mode === 'day' ? '时间范围查询' : '单日查询'}
        </button>

        <div className="search-bar">
          {mode === 'day' ? (
            <>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} />
              <input type="text" value={city} onChange={e => setCity(e.target.value)} placeholder="可选:城市 (如:上海)" />
              <button onClick={fetchSchedule}>查询</button>
            </>
          ) : (
            <>
              <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
              <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
              <input type="text" value={city} onChange={e => setCity(e.target.value)} placeholder="可选：城市" />
              <input type="text" value={musical} onChange={e => setMusical(e.target.value)} placeholder="可选：完整剧名" />
              <input type="text" value={theatre} onChange={e => setTheatre(e.target.value)} placeholder="可选：完整剧院名" />
              <button onClick={fetchRangeSchedule}>查询</button>
            </>
          )}
        </div>
      </div>

      <div className="scroll-content">
        {loading ? (
          <div className="loading-spinner">加载中,请耐心等待...</div>
        ) : schedules.length === 0 ? (
          <p>暂无演出信息。</p>
        ) : (
          schedules.map((item, index) => (
            <div key={index} className="schedule-card">
              <div className="card-header">
                <div className="musical-title">
                  <span>{item.musical}</span>
                </div>
                <div className="time-theatre">
                  {item.date && <span style={{ marginRight: '8px' }}>{formatDate(item.date)}</span>}
                  {item.time} {item.theatre}
                </div>
              </div>
              {item.cast && item.cast.length > 0 && (
                <div
                  className="grid gap-y-1 mt-2"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${item.cast.length}, minmax(0, 1fr))`,
                  }}
                >
                  {item.cast.map((c, i) => (
                    <div key={`role-${i}`} className="role-text">
                      {c.role}
                    </div>
                  ))}
                  {item.cast.map((c, i) => (
                    <div key={`artist-${i}`} className="artist-text">
                      {c.artist}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ScheduleList;
