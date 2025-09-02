<template>
  <div>
    <!-- 导航 -->
    <first-page-header></first-page-header>
    <!-- 背景 -->
    <div class="mach-bg">
    </div>
    <div class="mach-high" id="mach-high">
      <div class="high-title">
        <h1>AI模型训练</h1>
        <p>
          AI开放平台提供图像目标检测、实例分割、语义分割、分类、关键点、姿态检测、字符定位与识别测等训练模块。</p>
      </div>
      <div class="high-content">
        <div v-for="(item,index) in taskTypeList" :key="index" :style="{ backgroundImage: 'url('+item.bgUrl+')' }"
             class="content-item" onclick="goto()">
          <div class="show">
            <img :src="item.iconUrl" alt="">
            <span>{{ item.title }}</span>
          </div>
          <a href="javascript:void(0)" @click="redirectToDataset" class="hide">
            <h1>{{ item.title }}</h1>
            <p>{{ item.content }}</p>
          </a>
        </div>
      </div>
    </div>
    <!-- 轮播区域 -->
    <div class="mach-swiper" id="mach-swiper">
      <div class="swiper-title">
        <h1>煤矿场景AI模型识别效果</h1>
      </div>
      <div class="swiper-content">
        <div class="content-menu">
          <ul id="swtich-menu">
            <li
              v-for="(item, index) in menuItems"
              :key="index"
              @click="menuItemClick(index)"
              :class="{ 'li-active': index === activeMenuIndex }"
            >
              {{ item.name }}
            </li>
          </ul>
        </div>
        <div class="content-swiper">
          <div class="swiper">
            <div class="swiper-wrapper">
              <div class="swiper-slide" v-for="(item,index) in swiperList" :key="index">
                <img :src="item.img" alt="">
                <div class="content">
                  <h1>{{ item.title }}</h1>
                  <!-- <span>人脸检测、五官定位、分析、识别</span> -->
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 应用场景 -->
    <div class="mach-scenario" id="mach-scenario" style="background-color: #f6f7f8;">
      <div class="scenario-title">
        <h1>煤矿应用案例</h1>
      </div>
      <div class="scenario-content">
        <div class="title">
          <!-- <h1>安防</h1> -->
          <!-- <img src="img/jjsj/title.jpg" alt=""> -->
        </div>
        <div class="main" v-for="(caseItem,id) in caseList" :key="id">
          <div class="item" v-for="(item,index) in caseItem.itemList" :key="index">
            <!-- <img src="img/jjsj/af1.jpg" alt=""> -->
            <video class="kc-video" :src="item.src" preload="auto" autoplay loop muted></video>
            <span>{{ item.title }}</span>
          </div>
        </div>
      </div>
    </div>
    <!-- 页脚 -->
    <first-page-footer></first-page-footer>
  </div>

</template>
<script>


import FirstPageHeader from '@/views/web/components/header.vue'
import FirstPageFooter from '@/views/web/components/footer.vue'
import Swiper from 'swiper'
import * as url from 'url'
import Data from '@/views/web/datasource/data.js'

export default {
  name: 'IndexPage',
  computed: {
    url() {
      return url
    }
  },
  components: {
    FirstPageHeader,
    FirstPageFooter,
    Swiper,
  },
  data() {
    return {
      activeMenuIndex: 0,
      swiper: null,
      designSize: 1920,
      navflag: false,
      taskTypeList: [
        {
          iconUrl: require('@/assets/web/firstpage/img/jjsj/txfl.jpg'),
          bgUrl: require('@/assets/web/firstpage/img/jjsj/txfg-b.jpg'),
          title: '图像分类',
          content: '对图片中物体进行类别判断'
        }, {
          iconUrl: require('@/assets/web/firstpage/img/jjsj/mbjc.jpg'),
          bgUrl: require('@/assets/web/firstpage/img/jjsj/zflx-b.jpg'),
          title: '目标检测',
          content: '判断图片中出现的物业的类别并预测其位置'
        }, {
          iconUrl: require('@/assets/web/firstpage/img/jjsj/txfg.jpg'),
          bgUrl: require('@/assets/web/firstpage/img/jjsj/txfl-b.jpg'),
          title: '语义分割',
          content: '预测图片中各类缺项的位置，并以热度图的方式呈现出来'
        }, {
          iconUrl: require('@/assets/web/firstpage/img/jjsj/slfg.jpg'),
          bgUrl: require('@/assets/web/firstpage/img/jjsj/mbjc-b.jpg'),
          title: '实例分割',
          content: '判断物体类别并预测其轮廓位置'
        }, {
          iconUrl: require('@/assets/web/firstpage/img/jjsj/zflx.jpg'),
          bgUrl: require('@/assets/web/firstpage/img/jjsj/zflx-b.jpg'),
          title: '文本识别',
          content: '包括文本定位与字符识别，分别用以预测图片中文本的位置和图片中文本的真值'
        }, {
          iconUrl: require('@/assets/web/firstpage/img/jjsj/txjs.jpg'),
          bgUrl: require('@/assets/web/firstpage/img/jjsj/txjs-b.jpg'),
          title: '姿态检测',
          content: '在指定图像数据集中搜索与输入图像有相似特征的图像'
        }, {
          iconUrl: require('@/assets/web/firstpage/img/jjsj/ycjc.jpg'),
          bgUrl: require('@/assets/web/firstpage/img/jjsj/ycjc-b.jpg'),
          title: '关键点检测',
          content: '根据政策样本推理图像中对象的异常位置并以热度图的形式呈现'
        }
      ],
      menuItems:[],
      swiperList: [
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
      ],
      caseList:[]
    }
  },
  mounted() {
    this.initAllData()
    this.initSwiper()
    this.refreshRem()
    window.addEventListener('resize', this.refreshRem)
    window.addEventListener('pageshow', this.handlePageShow)
    window.addEventListener('scroll', this.handleScroll)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.refreshRem)
    window.removeEventListener('pageshow', this.handlePageShow)
    window.removeEventListener('scroll', this.handleScroll)
  },
  methods: {
    redirectToDataset(){
      this.$router.push('/kc/dataset')
    },
    initAllData() {
      this.menuItems = Data.menuItems
      this.caseList = Data.caseList
    },
    initSwiper() {
      this.swiper = new Swiper('.swiper', {
        direction: 'vertical',
        // autoplay: {
        //   delay: 5000,  // 自动播放的延迟时间（单位：毫秒）
        //   disableOnInteraction: false  // 用户操作后是否禁止自动播放
        // },
        autoplay:false,
        slidesPerView: 'auto', // 设置为 auto
        on: {
          slideChangeTransitionEnd: this.slideChangeHandler
        }
      })
    },
    menuItemClick(index) {
      console.log(index)
      this.activeMenuIndex = index
      this.swiper.slideTo(index)
    },
    slideChangeHandler() {
      const index = this.swiper.activeIndex
      this.activeMenuIndex = index
      this.menuItems.forEach((item, i) => {
        this.$set(this.menuItems, i, { ...item, active: i === index })
      })
    },
    refreshRem() {
      let designSize = 1920
      let html = document.documentElement
      let wW = html.clientWidth
      if (wW < 1024) {
        designSize = 750
      }
      let rem = (wW * 100) / designSize
      html.style.fontSize = rem + 'px'
      this.swiper.update()
    },
    handlePageShow(e) {
      if (e.persisted) {
        this.refreshRem()
      }
    },
    handleNavClick(index) {
      console.log('Clicked on nav item:', index)
      // 在这里处理导航项点击事件，例如路由跳转等
      if (index === 5) {
        this.$router.push('/kc/project')
      }

    },
    toggleMobileNav() {
      if (this.$refs.phoneNav.style.left === '0px') {
        this.$refs.phoneNav.style.left = '-100%'
        return
      } else {
        this.$refs.phoneNav.style.left = '0'
      }
      console.log('点击了')
    },

  },
  handleNavIconClick() {
    this.navflag = !this.navflag
    if (this.navflag) {
      this.$refs.phoneNav.style.left = '0'
    } else {
      this.$refs.phoneNav.style.left = '-100%'
    }
  }

}
</script>
<style lang="css">
  @import '~@/assets/web/firstpage/css/base.css';
  @import '~@/assets/web/firstpage/css/case.css';
  @import '~@/assets/web/firstpage/css/machineVision.css';
  @import '~@/assets/web/firstpage/css/publicBottom.css';
  @import '~@/assets/web/firstpage/css/reset.css';
  @import "~@/assets/web/iconfont/iconfont.css";
  .el-popup-parent--hidden .navbox{
    width: calc(100% - 6px)!important;
  }
</style>
