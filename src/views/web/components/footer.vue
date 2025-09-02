<template>
  <div class="foot">
    <div class="footcontent">
      <div class="top-content">
        <div class="top-content-left">
          <img src="@/assets/web/firstpage/img/publicc/wx.png" alt="">
          <!-- <span>联系我们</span> -->
          <!-- <h1>023-67747548</h1> -->
          <p>地址：河北省唐山市高新技术开发区学院北路1686号</p>
        </div>
        <div class="top-content-right">
          <div class="right-item">
            <span>关于我们</span>
            <ul>
              <li><a href="javascript:void(0)">公司简介</a></li>
              <li><a href="javascript:void(0)">公司文化</a></li>
              <li><a href="javascript:void(0)">加入我们</a></li>
              <li><a href="javascript:void(0)">联系我们</a></li>

            </ul>
          </div>
          <div class="right-item">
            <span>产品与服务</span>
            <ul>
              <li><a href="javascript:void(0)">产品中心</a></li>
              <li><a href="javascript:void(0)">行业案例</a></li>
              <li><a href="javascript:void(0)">解决方案</a></li>

            </ul>
          </div>
          <div class="right-item">
            <span>伙伴加盟</span>
            <ul>
              <li><a href="javascript:void(0)">合作加盟</a></li>
              <li><a href="javascript:void(0)">开发平台</a></li>
            </ul>
          </div>
          <div class="right-item">
            <span>新闻资讯</span>
            <ul>
              <li><a href="javascript:void(0)">公司动态</a></li>
              <li><a href="javascript:void(0)">媒体报道</a></li>
              <li><a href="javascript:void(0)">官方新闻</a></li>
            </ul>
          </div>
        </div>
      </div>
      <div class="bottom-content">
        <span>中信重工开诚智能装备有限公司版权所有</span>
        <span><a target="_blank" href="https://beian.miit.gov.cn">备案号：冀ICP备09049134号-1</a></span>
      </div>
    </div>
    <div class="footcontent-phone">
      <div class="left">
        <span><a href="https://beian.miit.gov.cn">备案号：冀ICP备09049134号-1</a> </span>
        <span>版权所有：中信重工开诚智能装备有限公司</span>
        <span>地址：河北省唐山市高新技术开发区学院北路1686号</span>
      </div>
      <div class="right">
        <img src="@/assets/web/firstpage/img/index/logo.png" class="logo" />
        <span>中重开诚AI开放平台</span>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  name: 'FirstPageFooter',
  data() {
    return {
      isTopActive: false
    }
  },
  methods: {
    handleNavClick(index) {
      console.log('Clicked on nav item:', index)
      // 在这里处理导航项点击事件，例如路由跳转等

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
    handleScroll() {
      let top = window.scrollY
      let designSize = 1920
      let html = document.documentElement
      let wW = html.clientWidth
      if (wW < 1024) {
        designSize = 750
      } else {
        designSize = 1920
      }
      let scale = wW / designSize
      if (top > 0) {
        this.isTopActive = true
      } else {
        this.isTopActive = false
      }
    }
  },
  mounted() {
    window.addEventListener('scroll', this.handleScroll)
  },
  destroyed() {
    window.removeEventListener('scroll', this.handleScroll)
  }
}
</script>
<style>

</style>
