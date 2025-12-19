import { BrowserRouter as Router, Routes, Route ,useLocation } from 'react-router-dom';
import './Register.css'
import RegisterForm from './components/Register/pages/register';
import App from './App';
import Chatbot from './Chatbot';


function LayoutWithConditionalChatbot() {
  const location = useLocation();
  const showChatbot = location.pathname == '/main'; // 只有在 /main 显示

  return (
    <>
      {showChatbot && <Chatbot />}
      <Routes>
        <Route path="/" element={<RegisterForm />} />
        <Route path="/main" element={<App />} />
      </Routes>
    </>
  );
}

function Register() {
  return (
    <Router>
      <LayoutWithConditionalChatbot />
    </Router>
  );
}

export default Register;
