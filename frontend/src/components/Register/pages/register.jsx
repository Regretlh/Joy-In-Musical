import React, { useState } from 'react';
import './register.css';
import { useNavigate } from 'react-router-dom';

const RegisterForm = () => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    phone_number: '',
    password: '',
    account: '' 
  });
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});

  const togglePanel = () => {
    setFormData({
      username: '',
      email: '',
      phone_number: '',
      password: '',
      account: ''
    });
    setErrors({});
    setMessage('');
    setIsLogin(!isLogin);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setErrors({});
  };

  const validateForm = () => {
    const newErrors = {};

    if (isLogin) {
      const account = formData.account?.trim();
      if (!account) {
        newErrors.account = "请输入邮箱或手机号";
      } else if (!/^\d{11}$/.test(account) && !/.*@.*/.test(account)) {
        newErrors.account = "请输入正确的邮箱或手机号";
      }

      if (!formData.password) {
        newErrors.password = "请输入密码";
      }
    } else {
      const username = formData.username.trim();
      if (username.length < 3 || username.length > 50) {
        newErrors.username = "用户名为3-50个字符";
      } else if (!/^\w+$/.test(username)) {
        newErrors.username = "用户名必须是字母、数字或者下划线";
      }

      if (!formData.email.includes('@')) {
        newErrors.email = "邮箱格式不正确";
      }

      const password = formData.password;
      if (password.length < 8) {
        newErrors.password = "密码不少于8位";
      } else if (!/[A-Z]/.test(password)) {
        newErrors.password = "密码必须包含一个大写字母";
      } else if (!/\d/.test(password)) {
        newErrors.password = "密码必须包含一个数字";
      }

      if (!/^\d+$/.test(formData.phone_number)) {
        newErrors.phone_number = "电话号码必须全部为数字";
      }else if(!/^\d{11}$/.test(formData.phone_number)){
        newErrors.phone_number = "电话号码为11位";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    let submitData = { ...formData };

    if (isLogin) {
      const account = formData.account.trim();
      submitData = {
        account: account,  // 修正字段名
        password: formData.password
      };
    }

    try {
      const url = isLogin
        ? 'http://127.0.0.1:8000/login'
        : 'http://127.0.0.1:8000/register';
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(submitData)
      });

      const data = await res.json();

      if (res.ok) {
        setMessage(isLogin ? '登录成功！' : '注册成功！');
        if (isLogin) {
          navigate('/main', { state: { userId: data.user_id } });
        }
      } else {
        setMessage(data.detail || (isLogin ? '登录失败' : '注册失败'));
      }
    } catch (error) {
      console.error('请求失败:', error);
      setMessage('网络错误，请稍后重试');
    }
  };

  return (
    <div className='full-page'>
    <div className="container1" style={{ padding: '20px' }}>
      <div className="form-group">
        <h2>{isLogin ? '用户登录' : '用户注册'}</h2>
        <form onSubmit={handleSubmit}>
          {isLogin ? (
            <>
              <div className="form-group">
                <p className='input-info'>邮箱/手机号</p>
                <input
                  type="text"
                  name="account"
                  value={formData.account}
                  onChange={handleChange}
                />
                {errors.account && <div className="error-message">{errors.account}</div>}
              </div>

              <div className="form-group">
                <p className='input-info'>密码</p>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                />
                {errors.password && <div className="error-message">{errors.password}</div>}
              </div>
            </>
          ) : (
            <>
              <div className="form-group">
                <p className='input-info'>用户名</p>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder = "请输入3-20个字符"
                />
                {errors.username && <div className="error-message">{errors.username}</div>}
              </div>

              <div className="form-group">
                <p className='input-info'>邮箱</p>
                <input
                  type="text"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                />
                {errors.email && <div className="error-message">{errors.email}</div>}
              </div>

              <div className="form-group">
                <p className='input-info'>手机号</p>
                <input
                  type="text"
                  name="phone_number"
                  value={formData.phone_number}
                  onChange={handleChange}
                  placeholder = "请输入11位号码"
                />
                {errors.phone_number && <div className="error-message">{errors.phone_number}</div>}
              </div>

              <div className="form-group">
                <p className='input-info'>密码</p>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder = "请输入8位以上密码，至少包含一个大写字母"
                />
                {errors.password && <div className="error-message">{errors.password}</div>}
              </div>
            </>
          )}

          <div style={{ marginTop: '15px' }}>
            <button className='login-button'>{isLogin ? '登录' : '注册'}</button>
          </div>
        </form>

        <button className="switch-button" onClick={togglePanel} style={{ marginTop: '10px' }}>
          {isLogin ? '没有账号？点此注册' : '已有账号？点此登录'}
        </button>

        {message && <p style={{ marginTop: '10px', color: 'white' }}>{message}</p>}
      </div>
    </div>
    </div>
  );
};

export default RegisterForm;
