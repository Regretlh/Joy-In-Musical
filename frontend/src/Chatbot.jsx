import { useEffect } from 'react';

function Chatbot() {
  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'module';
    script.crossOrigin = '';
    script.src = 'https://g.alicdn.com/aliyun-documentation/web-chatbot-ui/0.0.24/index.js';

    script.onload = () => {
      window.CHATBOT_CONFIG = {
        endpoint: 'https://webchat-bot-zkq-vgvpjizfeo.cn-hangzhou.fcapp.run/chat',
        displayByDefault: false,
        title: 'AI 助手',
        draggable: true,
        aiChatOptions: {
          conversationOptions: {
            conversationStarters: [
              { prompt: '我怎么查看音乐剧排期？' },
              { prompt: '请介绍一下《歌剧魅影》这部音乐剧作品' },
              { prompt: '上海有什么好吃的' }
            ]
          },
          displayOptions: {
            height: 500,
            theme: {
              toolbar: {
                backgroundColor: '',
                textColor: '#ffffff'
              }
            }
          },
          personaOptions: {
            assistant: {
              name: '你好，我是你的 AI 助手',
              avatar: './robot-2-line.svg',
              tagline: '点击下方的快捷入口开启体验！我不仅懂音乐剧，还能推荐旅行美食，请开始体验！'
            }
          },
          messageOptions: {
            waitTimeBeforeStreamCompletion: 'never'
          }
        },
        dataProcessor: {
          rewritePrompt(prompt) {
            return prompt;
          }
        }
      };
    };

    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
      const bot = document.querySelector('web-chatbot-ui');
      if (bot) {
        bot.remove();
      }
    };
  }, []);

  return null;
}

export default Chatbot;
