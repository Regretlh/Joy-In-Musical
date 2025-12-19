import React from 'react';
import './page_guide.css';

const PageGuide = () => {
  return (
    <div className="guide-container">
      <div className="guide-header">
        页面指南
        <div className="guide-divider" />
      </div>


      <div className="guide-card-container">
        <div className='container-left'>

          <h2>剧院地图</h2>
          <div className="guide-card">
            <ul style={{ listStyleType: 'none' }}>
              <li>实时查询各城市音乐剧热力值并导出PNG</li>
              <li>显示各个城市剧院位置</li>
              <li>剧院具体信息及所在城市实时天气查询</li>
            </ul>
          </div>

          <h2>最新排期</h2>
          <div className="guide-card">
            <ul style={{ listStyleType: 'none' }}>
              <li>显示各个剧目演出信息</li>
              <li>根据特定日期、城市查询音乐剧排期</li>
              <li>根据特定时间段、剧目名称和城市查询剧目排期</li>
            </ul>
          </div>

          <h2>AI助手-音跃居</h2>
          <div className="guide-card">
            <ul style={{ listStyleType: 'none' }}>
              <li>给第一次使用网站的用户提供指引</li>
              <li>可以简单介绍用户想要了解的音乐剧</li>
              <li>可以推荐城市的旅游攻略和当地美食</li>
            </ul>
          </div>
        </div>
        
        <div className='container-right'>
          <h2>路线规划</h2>
          <div className="guide-card">
            <ul style={{ listStyleType: 'none' }}>
              <li>提供跨城出行或城市内出行方案</li>
              <li>提供高铁出行的票务信息</li>
            </ul>
          </div>

          <h2>评论区</h2>
          <div className="guide-card">
            <ul style={{ listStyleType: 'none' }}>
              <li>显示网站内最新评论</li>
              <li>可根据剧目名称发布评论</li>
              <li>可根据用户信息、剧目名称、关键词及时间范围搜索评论</li>
            </ul>
          </div>

          <h2>关于我们</h2>
          <div className="guide-card">
            <ul style={{ listStyleType: 'none' }}>
              <li>陈音琪：剧院地图  |  顾子琰：评论区</li>
              <li>刘桂心瑜：个人主页 AI  |  王诗雨：最新排期</li>
              <li>曾翔：路线规划（以上排名按首字母排序）</li>
            </ul>
          </div>
        
        </div>

        
        
      </div>
    </div>
  );
};

export default PageGuide;
