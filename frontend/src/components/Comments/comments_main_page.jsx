import React, { useState } from "react";
import CommentPage from "./comment.jsx";
import SearchPage from "./search_comment.jsx";
import './comments_main_page.css';

function Com() {
  const [currentPage, setCurrentPage] = useState("comment");

  return (
    <div style = {{ fontFamily: "Arial", padding: "20px", position: "relative" }}>
      <div className="comment-switch-buttons">
        <button
          onClick={() => setCurrentPage("comment")}
          style={{
            marginRight: "10px",
            padding: "10px 20px",
            backgroundColor: currentPage === "comment" ? "#08519c" : "#ccc",
            color: "white",
            border: "none",
            borderRadius: "5px",
          }}
        >
          评论区
        </button>
        <button
          onClick={() => setCurrentPage("search")}
          style={{
            marginRight: "10px",
            padding: "10px 20px",
            backgroundColor: currentPage === "search" ? "#08519c" : "#ccc",
            color: "white",
            border: "none",
            borderRadius: "5px",
          }}
        >
          查询评论
        </button>
      </div>
      {currentPage === "comment" ? <CommentPage /> : <SearchPage />}
    </div>
  )

}

export default Com;
