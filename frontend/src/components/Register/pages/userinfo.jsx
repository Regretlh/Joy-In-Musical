import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';  
import axios from 'axios';
import './userinfo.css';
import {useNavigate } from 'react-router-dom';


const PersonalHomepage = () => {
  const location = useLocation();
  const userId = location.state?.userId; 
  const [data, setData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedData, setEditedData] = useState({});
  const [errors, setErrors] = useState({}); 
  const navigate = useNavigate();
    useEffect(() => {
    if (!userId) return;

    async function fetchData() {
      try {
        const userRes = await axios.get(`http://localhost:8000/userinfo?userid=${userId}`);
        const userData = userRes.data;

        const commentRes = await axios.get(`http://localhost:8000/userinfo/getcomments?userid=${userId}`);
        const commentsData = commentRes.data.comments || [];

        setData({ ...userData, comments: commentsData });
        setEditedData(userData);
      } catch (error) {
        console.error(error);
      }
    }

    fetchData();
  }, [userId]);

  const handleChange = (field, value) => {
    setEditedData({ ...editedData, [field]: value });
    setErrors({ ...errors, [field]: '' }); 
  };
  const validateEditedData = () => {
    const newErrors = {};

    const username = editedData.username?.trim() || '';
    if (username.length < 3 || username.length > 50) {
      newErrors.username = "用户名为3-50个字符";
    } else if (!/^\w+$/.test(username)) {
      newErrors.username = "用户名必须是字母、数字或者下划线";
    }

    const email = editedData.email || '';
    if (!email.includes('@')) {
      newErrors.email = "邮箱格式不正确";
    }

    const phone = editedData.phone_number || '';
    if (!/^\d+$/.test(phone)) {
      newErrors.phone_number = "电话号码必须为纯数字";
    } else if (!/^\d{11}$/.test(phone)) {
      newErrors.phone_number = "电话号码应为11位数字";
    }

    setErrors(newErrors);
      const firstErrorKey = Object.keys(newErrors)[0];
        if (firstErrorKey) {
            alert(newErrors[firstErrorKey]);
            return false;
        }
    return true;
  };

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleSaveClick = () => {
    if (!validateEditedData()) return;
    const updatedPayload = {
      ...editedData,
      comments: data.comments || []  
    };
    axios.put(`http://localhost:8000/userinfo/update?userid=${userId}`, updatedPayload)
      .then(res => {
        setData(updatedPayload);
        setIsEditing(false);
      })
      .catch(err => {
        console.error(err);
        alert('更新失败');
      });
  };
  const handleOutClick = () =>{
    navigate('/');
  }

  if (!data) {
    return <div>加载中...</div>;
  }

  return (
    <div className="wrapper">
      <div className="container">
        <h3 className="personal-info">个人资料</h3>
        <div className="user-info">
          <div className="user-left">
            <img src="/f00312d66aaee517f0786dfd944a5cb2_1.jpg" alt="avatar" className="avatar" />
            {/*<button className="set-up-head">更换头像</button>*/}
          </div>
          <div className="user-right">
            {isEditing ? (
              <>
                <input
                  type="text"
                  value={editedData.username}
                  onChange={(e) => handleChange('username', e.target.value)}
                />
           
                <input
                  type="email"
                  value={editedData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                />

                <input
                  type="text"
                  value={editedData.phone_number}
                  onChange={(e) => handleChange('phone_number', e.target.value)}
                />

              </>
            ) : (
              <>
                <p className="username">{data.username}</p>
                <p className="email">邮箱 : {data.email}</p>
                <p className="phonenumber">手机号 : {data.phone_number}</p>
              </>
            )}
            <p className='id'>ID : {data.id}</p>
          </div>
          <div className='user-last'>
            {isEditing ? (
              <button className="set-up-info" onClick={handleSaveClick}>保存</button>
            ) : (
              <button className="set-up-info" onClick={handleEditClick}>修改信息</button>
              
            )}
            <button className="out-button" onClick={handleOutClick}>退出登录</button>
          </div>
        </div>

        <h3 className="personal-comment">个人评论</h3>
        <div className="user-comment">
          {data.comments && data.comments.length > 0 ? (
            data.comments.map((comment, index) => (
              <div key={index} className="comment-card">
                <p className='musical'><strong>剧目：{comment.musical}</strong></p>
                <p className='date'>日期：{comment.date}</p>
                <p className='comment'>评论：{comment.content}</p>
              </div>
            ))
          ) : (
            <p>暂无评论</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default PersonalHomepage;
