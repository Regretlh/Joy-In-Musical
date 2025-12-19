import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";

function CommentPage() {
  const location = useLocation();
  const userId = location.state?.userId;

  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");
  const [musical, setMusical] = useState("");
  const [loading, setLoading] = useState(false);

  const [username, setUsername] = useState("");

  const DEFAULT_USERID = userId;
  const DEFAULT_USERNAME = username;

  const [page, setPage] = useState(1);
  const size = 5; // 每页条数
  const [total, setTotal] = useState(0);

  //获取用户名信息
  useEffect(() => {
    if (userId) {
      fetch(`http://localhost:8000/userinfo?userid=${userId}`)
        .then((res) => {
          if (!res.ok) {
            throw new Error("无法获取用户信息");
          }
          return res.json();
        })
        .then((data) => {
          setUsername(data.username);
        })
        .catch((error) => {
          console.error("获取用户名失败:", error);
        });
    }
  }, [userId]);

  // 拉取评论列表
  useEffect(() => {
    fetchComments();
  }, [page]);

  const fetchComments = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/comment/getall?page=${page}&size=${size}`);
      if (!res.ok) throw new Error("获取评论失败");
      const data = await res.json();
      setComments(data.results || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.log(err.message)
      alert("查询失败！");
    }
  };

  // 提交评论
  const handleSubmit = async () => {
    if (!content.trim() || !musical.trim()) {
      alert("请填写音乐剧名称和评论内容");
      return;
    }

    setLoading(true);

    const newComment = {
      user: { id: DEFAULT_USERID, name: DEFAULT_USERNAME },
      content,
      musical,
      date: new Date().toISOString(),
    };

    try {
      const res = await fetch("http://127.0.0.1:8000/comment/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newComment),
      });

      if (!res.ok) throw new Error("评论提交失败");

      // 提交后刷新评论列表
      setPage(1);
      setContent("");
      setMusical("");

      const refreshed = await fetch(`http://127.0.0.1:8000/comment/getall?page=1&size=${size}`);
      if (refreshed.ok) {
        const data = await refreshed.json();
        setComments(data.results || []);
        setTotal(data.total || 0);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }

  };

  const totalPages = Math.ceil(total / size);

  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: 20 }}>
      <h2 style={{color:"black"}}>评论区</h2>
      <div>
        <input
          placeholder="音乐剧名称"
          value={musical}
          onChange={(e) => setMusical(e.target.value)}
          style={{ width: "100%", padding: 8, marginBottom: 8 }}
        />
        <textarea
          placeholder="请输入你的评论"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          style={{ width: "100%", padding: 8, height: 100, marginBottom: 8 }}
        />
        <button className = "comment-submit" onClick={handleSubmit} disabled={loading} style={{backgroundColor:"#08519c"}}>
          {loading ? "提交中..." : "提交评论"}
        </button>
      </div>

      <hr />

      <h3>最新评论</h3>
      {comments.length === 0 && <p>暂无评论</p>}
      {comments.map((c, idx) => (
        <div key={idx} style={{ marginBottom: 12, borderBottom: "1px solid #ddd", paddingBottom: 8 }}>
          <b>{c.user.name}</b> 在 <i>{c.musical}</i> 说：
          <p className="content">{c.content}</p>
          <small>{new Date(c.date).toLocaleString()}</small>
        </div>
      ))}
      <div style={{ marginTop: 20, textAlign: "center" }}>
        <button
          onClick={() => setPage((p) => Math.max(p - 1, 1))}
          disabled={page <= 1}
          style={{ marginRight: 10 ,backgroundColor:"#08519c",width:"120px",borderRadius:"5px",borderWidth:"0",color:"white",height:"40px"}}
        >
          上一页
        </button>
        <span>
          第 {page} 页 / 共 {totalPages} 页
        </span>
        <button
          onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
          disabled={page >= totalPages}
          style={{ marginLeft: 10 ,backgroundColor:"#08519c",width:"120px",borderRadius:"5px",borderWidth:"0",color:"white",height:"40px"}}
        >
          下一页
        </button>
      </div>
    </div>
  );
}

export default CommentPage;
