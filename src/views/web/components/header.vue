<template>
  <div class="head">
    <div class="navbox" ref="navboxRef" id="navbox">
      <!-- Navbox content -->
      <div class="top" :class="{ 'top-active': isTopActive }">
        <div class="logo-list">
          <a href="javascript:void(0)" @click="toggleMobileNav" style="display: block;padding: 5px">
            <img src="@/assets/web/firstpage/img/index/icon.png" id="navicon" class="icon1"/>
          </a>
          <div style="margin: -20px auto;display: flex;justify-content: center" @click="handleNavClick(0)">
            <a href="javascript:void(0)" class="logoBox"><img src="@/assets/web/firstpage/img/publicc/wx.png"
                                                              class="logo1"/></a>
            <a href="javascript:void(0)" class="logoBox"><img src="@/assets/web/firstpage/img/index/logo.png"
                                                              class="logo2"/></a>
            <a href="javascript:void(0)" class="titlebox">
              <span>中重开诚AI开放平台</span>
            </a>
          </div>

        </div>
        <div class="navList" ref="navList">
          <a href="javascript:void(0)" class="navli" :class="{'navcheck': navActiveIndex===0}"
             @click="handleNavClick(0)">首页</a>
          <a href="javascript:void(0)" class="navli" :class="{'navcheck': navActiveIndex===1}"
             @click="handleNavClick(1)">AI训练</a>
          <a href="javascript:void(0)" class="navli" :class="{'navcheck': navActiveIndex===4}"
             @click="handleNavClick(4)">效果展示</a>
          <a href="javascript:void(0)" class="navli" :class="{'navcheck': navActiveIndex===2}"
             @click="handleNavClick(2)">成功案例</a>
          <a href="javascript:void(0)" class="navli" :class="{'navcheck': navActiveIndex===3}"
             @click="handleNavClick(3)">资源中心</a>

          <!--        <a><img src="@/assets/web/firstpage/img/publicc/phone.png" alt="" class="phone"></a>-->
          <a href=""></a>
          <div v-if="isLogin">
            <div class="kc-nav_hello">
              <span class="username">欢迎，{{ nickname }}</span>
              <div class="dropdown">
                <a href="javascript:void(0)" @click="doLogout" class="dropdown-item">
                  <i class="iconfont icon-logout"></i>
                  退出</a>
                <a href="javascript:void(0)" @click="redirectTo('/kc/index')" class="dropdown-item">
                  <i class="iconfont icon-menu_kongzhitai"></i>
                  控制台</a>
                <a href="#" class="dropdown-item"></a>
              </div>
            </div>
            <div class="backendBtn" @click="redirectTo('/kc/index')">
              <i class="iconfont icon-yunshangchuan"></i>
              资源上传
            </div>
          </div>
          <div v-else class="navli train" @click="handleNavClick(5)">登录</div>

        </div>
        <div class="phoneNav" ref="phoneNav">
          <div class="phonePanel">
            <a href="#" class="navliphone" @click="handleNavClick(0)">首页</a>
            <a href="#" class="navliphone" @click="handleNavClick(1)">AI训练</a>
            <a href="#" class="navliphone" @click="handleNavClick(4)">效果展示</a>
            <a href="#" class="navliphone" @click="handleNavClick(2)">成功案例</a>
            <a href="#" class="navliphone" @click="handleNavClick(3)">资源中心</a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import * as path from 'path'
import {mapActions} from 'vuex'

export default {
  data() {
    return {
      isLogin: false,
      isTopActive: false,
      navActiveIndex: 0,
      nickname: ''
    }
  },

  methods: {
    doLogout() {
      this.$confirm('确定注销并退出系统吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$store.dispatch('LogOut').then(() => {
          location.href = '/index';
        })
      }).catch(() => {});
    },
    redirectTo(path) {
      this.$router.push(path)
    },
    handleLogin() {
      let token = this.$store.getters.token
      if (token != null || token != undefined) {
        let name = this.$store.getters.name
        this.isLogin = true
        this.nickname = name
      }
    },
    handleNavClick: function (index) {
      this.navActiveIndex = index
      // 在这里处理导航项点击事件，例如路由跳转等
      sessionStorage.setItem('navActiveIndex', index)
      if (index === 0) {
        if (this.$route.path !== '/') {
          this.$router.push('/').then(() => {
            setTimeout(() => {
              window.scrollTo({
                top: 0,
                behavior: 'smooth'
              })
            }, 500)
          })
        } else {
          window.scrollTo({
            top: 0,
            behavior: 'smooth'
          })
        }
      }
      if (index === 1) {

        this.autoScrollTo('mach-high')

      }
      if (index === 2) {
        this.autoScrollTo('mach-scenario')
      }
      if (index === 3) {
        if (this.$route.path !== '/download') {
          this.$router.push('/download')
        }
      }
      if (index === 4) {
        this.autoScrollTo('mach-swiper')
      }
      if (index === 5) {
        if (this.$route.path !== '/user/login?redirect=%2F') {
          this.navActiveIndex = 0
          sessionStorage.setItem('navActiveIndex', '0')
          this.$router.push('/user/login?redirect=%2F')
        }
      }
    },
    /**
     * 距离头部的距离
     * @param top
     */
    autoScrollTo(id) {
      console.log(id)
      //获取nav高度 用于滚动
      // let navHeight = this.$refs.navboxRef.getBoundingClientRect().bottom;
      let navHeight = document.getElementById('navbox').getBoundingClientRect().bottom;
      if (this.$route.path !== '/') {
        this.$router.push('/').then(() => {
          //获取父组件中的Id所以用原生js
          let section = document.getElementById(id)
          let y = section.getBoundingClientRect().y
          //动态计算高度
          let top = window.scrollY + y - navHeight
          setTimeout(() => {
            window.scrollTo({
              top: top,
              behavior: 'smooth'
            })
          }, 300)
        })
      } else {
        //获取父组件中的Id所以用原生js
        let section = document.getElementById(id)
        let y = section.getBoundingClientRect().y
        //动态计算高度
        let top = window.scrollY + y - navHeight
        window.scrollTo({
          top: top,
          behavior: 'smooth'
        })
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
    // handleScroll() {
    //   let top = window.scrollY
    //   // console.log(top)
    //   let designSize = 1920
    //   let html = document.documentElement
    //   let wW = html.clientWidth
    //   if (wW < 1024) {
    //     designSize = 750
    //   } else {
    //     if (top >= 790) {
    //       this.setNavBackground('rgba(0, 0, 0, 0.5)')
    //     } else {
    //       this.setNavBackground('rgba(0, 0, 0, 0.2)')
    //     }
    //   }
    // },
    // setNavBackground(color) {
    //   setTimeout(() => {
    //     this.$nextTick(() => {
    //       this.$refs.navboxRef.style.backgroundColor = color
    //     })
    //   }, 1000)
    // },
    handleScroll() {
      let top = window.scrollY;
      // console.log(top)
      let designSize = 1920;
      let html = document.documentElement;
      let wW = html.clientWidth;
      if (wW < 1024) {
        designSize = 750;
      }
      const color = top >= 790 ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.2)';
      this.setNavBackground(color);
    },
    setNavBackground(color) {
      this.$refs.navboxRef.style.backgroundColor = color;
    },
    handleNavIconClick() {
      this.navflag = !this.navflag
      if (this.navflag) {
        this.$refs.phoneNav.style.left = '0'
      } else {
        this.$refs.phoneNav.style.left = '-100%'
      }
    },
    clearSessionStorage() {
      let ac = sessionStorage.getItem('navActiveIndex')
      if (ac === '0' || ac === '1' || ac === '2') {
        sessionStorage.setItem('navActiveIndex', '0')
      }
      // 清空
    }
  },
  mounted() {
    this.setNavBackground('rgba(0, 0, 0, 0.2)') // 初始化背景颜色
    // 在页面刷新前清空 sessionStorage
    window.addEventListener('beforeunload', this.clearSessionStorage)
    window.addEventListener('scroll', this.handleScroll)
  },
  beforeDestroy() {
    window.removeEventListener('scroll', this.handleScroll)
    // 移除事件监听，防止内存泄漏
    window.removeEventListener('beforeunload', this.clearSessionStorage)
  },
  created() {
    // if (this.$route.path === '/')  sessionStorage.setItem("navActiveIndex","0")
    this.handleLogin()
    this.navActiveIndex = sessionStorage.getItem('navActiveIndex') ? parseInt(sessionStorage.getItem('navActiveIndex')) : 0
  }
}
</script>

<style>
.backendBtn {
  display: inline-block;
  color: #ffffff;
  cursor: pointer;
  padding: 20px 15px;
}

.kc-nav_hello {
  color: #ffffff;
  position: relative;
  display: inline-block;
  margin: 10px;
}

.username {
  cursor: pointer;
  display: inline-block;
  padding: 10px 0;
}

.dropdown {
  display: none;
  position: absolute;
  top: 35px;
  right: -10px;
  background-color: #f1f1f1;
  min-width: 100px;
  border: 1px solid #ccc;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

.kc-nav_hello .dropdown a:hover {
  color: #3c80ff;
}

.kc-nav_hello:hover .dropdown {
  display: block;
}

.dropdown-item {
  padding: 8px 12px;
  text-decoration: none;
  color: #333;
  display: block;
}

.dropdown-item:hover {
  background-color: #ddd;
}

/* Your component's styles */
.top-active {
  /* Styles for the active top state */
}

a {
  text-decoration: none;
}

/* strong, strong span{
    font-weight: 800;
} */
@media screen and (max-width: 1470px) {
  .navbox .top .navList {
    margin-left: 0rem !important;
  }

  .username {
    display: none;
  }
}

@media screen and (min-width: 1024px) {
  .navbox {
    width: 100%;
    box-sizing: border-box;
    height: 0.84rem;
    position: fixed;
    z-index: 9999;
  }

  .navbox .top {
    width: 100%;
    height: 0.84rem;
    display: flex;
    justify-content: space-between;
    padding: 0.22rem 0;
    padding-left: 1.2rem;
    padding-right: 0.8rem;
    box-sizing: border-box;
  }

  .navbox .top .logo-list span {
    display: none;
  }

  .navbox .top .logo-list .icon1 {
    display: none;
  }

  .navbox .top .logo-list .logo1 {
    /* width: 3.61rem; */
    height: 0.7rem;
  }

  .navbox .top .logo-list .logo2 {
    display: none;
  }

  .navbox .top .logo-list .logo3 {
    width: 2.61rem;
    height: 0.4rem;
    display: none;
  }

  .navbox .top .navList {
    width: 50%;
    margin-left: 1.5rem;
    display: flex;
    justify-content: center;
    align-items: center;
    justify-content: space-around;
  }

  .navbox .top .navList .navli {
    width: 1.2rem;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-size: 0.2rem;
    cursor: pointer;
  }

  .navbox .top .navList .navcheck {
    padding: 0.1rem 0;
    box-sizing: border-box;
    background: rgba(255, 255, 255, 0.8);
    border-radius: 0.2rem;
    color: #000000;
  }

  .navbox .top .navList a:nth-child(n+9) {
    width: 1.82rem;
    height: 0.3rem;
  }

  .navbox .top .navList a:nth-child(n+9) .phone {
    width: 100%;
    height: 100%;
  }

  .navbox .top .navList a:last-child {
    display: none;
  }

  .navbox .top .navList a:last-child .phone1 {
    width: 100%;
    height: 100%;
  }

  .navli.train {
    padding: 8px 10px;
    background: rgba(60, 128, 255, 0.8);
    border-radius: 0.1rem;
    color: #ffffff;
  }

  .navbox .top-active {
    width: 19.2rem;
    height: 0.84rem;
    background: #ffffff;
    box-shadow: 0rem 0.02rem 0.08rem 0rem rgba(183, 179, 179, 0.16);
  }

  .navbox .top-active .logo-list .logo1 {
    display: none;
  }

  .navbox .top-active .logo-list .logo3 {
    display: block;
  }

  .navbox .top-active .navList {
    width: 100%;
    margin-left: 2.25rem;
    display: flex;
    justify-content: center;
    align-items: center;
    justify-content: space-between;
  }

  .navbox .top-active .navList .navli {
    display: flex;
    align-items: center;
    justify-content: center;
    color: #333333;
    font-size: 0.16rem;
    cursor: pointer;
  }

  .navbox .top-active .navList .navcheck {
    width: 1rem;
    height: 0.4rem;
    background: #3c80ff;
    border-radius: 0.2rem;
    color: #ffffff;
  }

  .navbox .top-active .navList a:nth-child(n+9) {
    width: 1.82rem;
    height: 0.3rem;
    display: none;
  }

  .navbox .top-active .navList a:nth-child(n+9) .phone {
    width: 100%;
    height: 100%;
  }

  .navbox .top-active .navList a:last-child {
    display: block;
  }

  .navbox .top-active .navList a:last-child .phone1 {
    width: 100%;
    height: 100%;
  }

  .phonePanel {
    display: none;
  }

}

.kc-nav_hello {
  cursor: pointer;
}

/* -----media */

</style>
