import ScheduleList from './components/ScheduleList';
import Com from './components/Comments/comments_main_page';
import CombinedMapDisplay from './components/MapDisplay/CombinedMapDisplay';
import PageGuide from './components/PageGuide/PageGuide';
import PersonalHomepage from './components/Register/pages/userinfo';
import RouteOrganize from './components/RouteOrganize/RouteOrganize'

//仅引入用到的Ceisum类或函数
import { Viewer, Ion, Camera } from "cesium";
//引入用到的React钩子函数
import { useRef, useEffect, useState } from "react";

import { DEFAULT_ION_TOKEN, DEFAULT_VIEW_RECTANGLE } from "./config/config";
import {
    ProfileOutlined,AimOutlined,CalendarOutlined,CompassOutlined,CommentOutlined,UserOutlined,CloudFilled,MenuUnfoldOutlined,MenuFoldOutlined,
} from "@ant-design/icons";
import { Layout, Button, Menu, Flex, Typography, Divider } from "antd";
const { Content, Footer, Sider } = Layout;
const { Title } = Typography;
//引入CSS
import "./App.css";

const items = [
    {
        key: "0",
        icon: <ProfileOutlined />,
        label: "页面指南",
    },
    {
        key: "1",
        icon: <AimOutlined />,
        label: "剧院地图",
    },
    {
        key: "2",
        icon: <CalendarOutlined />,
        label: "最新排期",
    },
    {
        key: "3",
        label: "路线规划",
        icon: <CompassOutlined />,
    },
    {
        key: "4",
        icon: <CommentOutlined />,
        label: "评论区",
    },
    {
        key: "5",
        label: "个人主页",
        icon: <UserOutlined />,
    },
];

const generateComponent = (key, viewerRef) => {
    switch (key) {
        case "0":
            return <PageGuide viewerRef={viewerRef} />
        case "1":
            return <CombinedMapDisplay viewerRef={viewerRef} />;
        case "2":
            return <ScheduleList viewerRef={viewerRef} />;
        case "3":
            return <RouteOrganize viewerRef={viewerRef} />; 
        case "4":
            return <Com viewerRef={viewerRef} />;
        case "5":
            return <PersonalHomepage viewerRef={viewerRef} />;
        default:
            return null;
    }
};

function App() {
    //使用useRef()钩子函数，创建viewer的容器和viewer的回调对象
    const container = useRef(null);
    const viewerRef = useRef(null);
    // 设置一个collapsed状态，用于控制侧边栏的展开和收起
    const [collapsed, setCollapsed] = useState(false);
    // 设置一个activeKey状态，用于控制当前选中的菜单项
    const [activeKey, setActiveKey] = useState(null);

    
    //先默认进入个人主页
    useEffect(() => {
        if (activeKey === null) {
            setActiveKey("5");
        }
    }, [activeKey]);

    return (
        
        <Layout style={{ height: "100vh", width: "100vw", overflow: "hidden" }}>
            <Sider trigger={null} collapsible collapsed={collapsed} style={ { backgroundColor:"rgb(3, 43, 84)"}}>
                <Flex
                    justify={collapsed ? "center" : "normal"}
                    style={{
                        boxSizing: "border-box",
                        padding: 15,
                        paddingTop: 30,
                        height: 60,
                        position: "relative",
                        alignItems: "center",
                    }}
                >
                    <Title
                        level={3}
                        style={{
                            color: "white",
                            padding: 0,
                            margin: 0,
                            display: "flex",
                            gap: 6,
                            justifyContent: "center",
                            alignItems: "center",
                        }}
                    >
                        <CloudFilled />
                        {collapsed ? "" : "因樂聚"}
                    </Title>
                    <Button
                        type="text"
                        icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                        onClick={() => setCollapsed(!collapsed)}
                        style={{
                            fontSize: "16px",
                            position: "absolute",
                            color: "white",
                            right: collapsed ? -32 : 0,
                            width: 32,
                            height: 32,
                            zIndex: 2,
                        }}
                    />
                </Flex>
                <Divider
                    style={{
                        borderColor: "#ffffff5a",
                        margin: "15px 0 0",
                        boxSizing: "border-box",
                    }}
                />
                <Menu
                    theme="dark"
                    style={{ background:"rgb(3, 43, 84)" }}
                    mode="inline"
                    items={items}
                    multiple={true}
                    selectedKeys={activeKey ? [activeKey] : []}
                    onDeselect={() => {
                        setActiveKey(null);
                    }}
                    onSelect={(e) => {
                        setActiveKey(e.key);
                    }}
                />
            </Sider>
            <Layout>
                <Content
                    style={{
                        overflowY: "auto",
                        flex: 1,           
                        width: "100%",
                        alignItems: "stretch",
                        justifyContent: "center",
                    }}
                    >
                    {!['1'.includes(activeKey)] && (
                        <div ref={container} className="container"></div>
                    )}
                    {activeKey ? generateComponent(activeKey, viewerRef) : null}
                </Content>
            </Layout>
        </Layout>
    );
}

export default App;
