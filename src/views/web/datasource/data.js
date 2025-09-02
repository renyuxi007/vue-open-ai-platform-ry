const menuItems= [
    { name: '穿戴检测' },
    { name: '异物检测' },
    { name: '人员聚集' },
    { name: '人员跨越皮带' },
    { name: '煤量流检测' },
    { name: '皮带跑偏检测' },
    { name: '人员跌倒' },
    { name: '区域入侵检测' },
    { name: '风门状态检测' },
    { name: '矿车设备检测' },
    { name: '人员统计' },
  ]// Your menu items here
  const swiperList= [
    {
      id: 0,
      img: require('@/assets/web/firstpage/img/jjsj/kc1.png'),
      title: '穿戴检测'
    }, {
      id: 1,
      img: require('@/assets/web/firstpage/img/jjsj/kc2.png'),
      title: '异物检测'
    }, {
      id: 2,
      img: require('@/assets/web/firstpage/img/jjsj/kc3.png'),
      title: '人员聚集'
    }, {
      id: 3,
      img: require('@/assets/web/firstpage/img/jjsj/kc4.png'),
      title: '人员跨越皮带'
    },
    {
      id: 4,
      img: require('@/assets/web/firstpage/img/jjsj/kc5.png'),
      title: '煤量流检测'
    },
    {
      id: 5,
      img: require('@/assets/web/firstpage/img/jjsj/kc6.png'),
      title: '皮带跑偏检测'
    },
    {
      id: 6,
      img: require('@/assets/web/firstpage/img/jjsj/kc7.png'),
      title: '人员跌倒'
    },
    {
      id: 7,
      img: require('@/assets/web/firstpage/img/jjsj/kc8.png'),
      title: '区域入侵检测'
    },
    {
      id: 8,
      img: require('@/assets/web/firstpage/img/jjsj/kc9.png'),
      title: '风门状态检测'
    },
    {
      id: 9,
      img: require('@/assets/web/firstpage/img/jjsj/kc10.png'),
      title: '矿车设备检测'
    },
    {
      id: 10,
      img: require('@/assets/web/firstpage/img/jjsj/kc11.png'),
      title: '人员统计'
    }
  ]
  const caseList= [
    {
      id: 0,
      itemList: [
        {
          index: 0,
          src: require('@/assets/web/firstpage/video/v13.webm'),
          title: '异物检测'
        }, {
          index: 1,
          src: require('@/assets/web/firstpage/video/v4.webm'),
          title: '堆煤检测'
        }, {
          index: 2,
          src: require('@/assets/web/firstpage/video/v5.webm'),
          title: '流煤检测(激光)'
        }
      ]
    },{
      id: 1,
      itemList: [
        {
          index: 0,
          src: require('@/assets/web/firstpage/video/v1.webm'),
          title: '人员跌倒检测'
        }, {
          index: 1,
          src: require('@/assets/web/firstpage/video/v2.webm'),
          title: '人员拥挤检测'
        }, {
          index: 2,
          src: require('@/assets/web/firstpage/video/v3.webm'),
          title: '人员跨越皮带'
        }
      ]
    },{
      id: 2,
      itemList: [
        {
          index: 0,
          src: require('@/assets/web/firstpage/video/v10.webm'),
          title: '风门检测'
        }, {
          index: 1,
          src: require('@/assets/web/firstpage/video/v11.webm'),
          title: '人员入侵检测'
        }, {
          index: 2,
          src: require('@/assets/web/firstpage/video/v12.webm'),
          title: '人员统计'
        }
      ]
    },
    {
      id: 3,
      itemList: [
        {
          index: 0,
          src: require('@/assets/web/firstpage/video/v14.webm'),
          title: '猴车人员姿态检测'
        }, {
          index: 1,
          src: require('@/assets/web/firstpage/video/v15.webm'),
          title: '人员轨迹检测'
        }, {
          index: 2,
          src: require('@/assets/web/firstpage/video/v6.webm'),
          title: '流煤检测(视觉)'
        }
      ]
    },{
      id: 4,
      itemList: [
        {
          index: 0,
          src: require('@/assets/web/firstpage/video/v7.webm'),
          title: '皮带跑偏检测'
        }, {
          index: 1,
          src: require('@/assets/web/firstpage/video/v8.webm'),
          title: '皮带启停检测'
        }, {
          index: 2,
          src: require('@/assets/web/firstpage/video/v16.webm'),
          title: '滴漏检测'
        }
      ]
    }
  ]
export default {
    caseList,
    swiperList,
    menuItems
}
