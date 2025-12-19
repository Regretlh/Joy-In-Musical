import React, { useState, useEffect} from "react";
import "./search_page.css"

const DEFAULT_USERNAME = "guestUser"; //与用户登录界面链接
const DEFAULT_USERID = "10000000"; //与用户登录界面链接

function SearchPage() {
  const [userid,setUserID] = useState("")
  const [username,setUserName] = useState("")
  const [musical,setMusical] = useState("")
  const [text,setText] = useState("")
  const [startdate,setStartdate] = useState("")
  const [enddate,setEnddate] = useState("")
  const [results,setResults] = useState([])
  const [loading,setLoading] = useState(false)

  const handleSearch = async() =>{
    setLoading(true);

    const queryParams = new URLSearchParams();

    if(userid.trim()) queryParams.append("user_id",userid);
    if(username.trim()) queryParams.append("user_name",username);
    if(musical.trim()) queryParams.append("musical",musical);
    if(text.trim()) queryParams.append("text",text);
    if(startdate.trim()) queryParams.append("start_date",startdate);
    if(enddate.trim()) queryParams.append("end_date",enddate);

    try {
      const res = await fetch(`http://127.0.0.1:8000/comment/search?${queryParams.toString()}`);
      if (!res.ok) throw new Error("获取评论失败");
      const data = await res.json();
      setResults(data);
      console.log(data);
    } catch (err) {
      console.log(err.message)
      alert("查询失败！");
      setResults([]);
    } finally{
      setLoading(false);
    }
  }
  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: 20 }}>
      <h2 style={{color:"black"}}>查询评论</h2>
      <div>
        <input
          placeholder="用户名称（可选）"
          value={username}
          onChange={(e) => setUserName(e.target.value)}
          className="input-box"
        />
        <input
          placeholder="用户ID（可选）"
          value={userid}
          onChange={(e) => setUserID(e.target.value)}
          className="input-box"
        />
        <input
          placeholder="音乐剧名称（可选）"
          value={musical}
          onChange={(e) => setMusical(e.target.value)}
          className="input-box"
        />
        <input
          placeholder="评论关键词（可选）"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="input-box"
        />
        {/*<div style={{ display: "flex", alignItems: "center", marginBottom: 8 }}>
          <label>
            <span className="date-label">开始日期（可选）：</span>
            <input
              className="input-box"
              type="date"
              value={startdate}
              onChange={(e) => setStartdate(e.target.value)}
            />
          </label>
        </div>
        <div style={{ display: "flex", alignItems: "center", marginBottom: 8 }}>
          <label>
            <span className="date-label">结束日期（可选）：</span>
            <input
              className="input-box"
              type="date"
              value={enddate}
              onChange={(e) => setEnddate(e.target.value)}
            />
          </label>
        </div>*/}

        <div style={{ display: "flex", alignItems: "center", marginBottom: 8 ,gap:"18px"}}>
          <div style={{ display: "flex", alignItems: "center", marginBottom: 8 }}>
            <label>
              <span className="date-label">开始日期（可选）：</span>
              <input
                className="input-box"
                type="date"
                value={startdate}
                onChange={(e) => setStartdate(e.target.value)}
              />
            </label>
          </div>
          <div style={{ display: "flex", alignItems: "center", marginBottom: 8 }}>
            <label>
              <span className="date-label">结束日期（可选）：</span>
              <input
                className="input-box"
                type="date"
                value={enddate}
                onChange={(e) => setEnddate(e.target.value)}
              />
            </label>
          </div>
        </div>

        <button onClick={handleSearch} style={{ padding: "8px 16px", backgroundColor: "#08519c", color: "white", border: "none", borderRadius: "4px" }}>
        {loading ? "查询中..." : "查询"}
        </button>
      </div>

      <hr />
      <h3>相关评论</h3>
      {results.length === 0 && <p className="content">无相关评论</p>}
      {results.map((c, idx) => (
        <div key={idx} style={{ marginBottom: 12, borderBottom: "1px solid #ddd", paddingBottom: 8 }}>
          <b>{c.user.name}</b> 在 <i>{c.musical}</i> 说：
          <p className="content">{c.content}</p>
          <small>{new Date(c.date).toLocaleString()}</small>
        </div>
      ))}
    </div>
  );
}

export default SearchPage;
