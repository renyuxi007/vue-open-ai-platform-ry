<template>
  <div class="download-page">
    <first-page-header></first-page-header>
    <div class="kc-banner" :style="backgroundStyle">
      <div class="kc-search">
        <div class="kc-search-input">
          <input type="text"
                 v-model="queryParams.keyWord"
                 placeholder="请输入关键字"
                 @keydown.enter="queryByKeyword"
          >
          <span v-if="queryParams.keyWord" class="clear-icon" @click="clearInput">×</span>
        </div>
        <div class="kc-search-btn">
          <button @click="queryByKeyword">搜索</button>
        </div>
      </div>
    </div>
    <div class="kc-section">
      <div class="kc-content">
        <el-tabs v-model="activeKey" @tab-click="handleClick">
          <el-tab-pane v-for="(panel,index) in tabPanel" :key="index" :label="panel.tab" :name="panel.key">
            <div class="kc-pane-content">
              <div class="kc-search-classify">
                <div class="kc-search-group" v-for="(sub,index) in panel.subCate" :key="index">
                  <span>{{ sub.name }}：</span>
                  <a @click="searchBySubCate(null)" :class="{ 'kc-s-active': selectedSubCate === null }">全部</a>
                  <a
                      class="clickable-link"
                      :class="{ 'kc-s-active': selectedSubCate === subItem.name }"
                      v-for="(subItem,index) in sub.cates"
                      :key="index"
                      @click="searchBySubCate(subItem.name)"
                  >
                    {{ subItem.name }}
                  </a>
                </div>
                <!--                <div class="kc-search-group">-->
                <!--                  <span>模型类型：</span>-->
                <!--                  <a class="kc-s-active" href="#">全部</a>-->
                <!--                  <a href="#">目标检测</a>-->
                <!--                  <a href="#">实例分割</a>-->
                <!--                  <a href="#">语义分割</a>-->
                <!--                  <a href="#">分类</a>-->
                <!--                  <a href="#">关键点</a>-->
                <!--                  <a href="#">姿态检测</a>-->
                <!--                  <a href="#">字符定位与识别</a>-->
                <!--                </div>-->
              </div>
              <div class="kc-sort">
                <div class="kc-sort-left">
                  <a @click="defaultSort">默认排序</a> |
                  <a @click="downLoadSort">下载排序</a>
                </div>
                <div class="kc-sort-right">
                  <span>搜索到 <b>{{ total }}</b> 条结果</span>
                </div>
              </div>
              <div class="kc-item-group">
                <div class="kc-item" v-for="(item,index) in panel.datasource" :key="index">
                  <div class="kc-item-left">
                    <i class="iconfont " :class="getIconClassForExtension(item.fileSuffix)"></i>
                  </div>
                  <div class="kc-item-middle">
                    <div class="kc-item-title-box">
                      <div class="kc-item-title">{{ item.fileName }}</div>
                      <div class="kc-item-time">{{ item.createTime }}</div>
                    </div>
                    <p class="kc-item-content">
                      {{ truncateText(item.fileDescription, 120) }}
                    </p>
                  </div>
                  <div class="kc-item-right">
                    <div class="kc-item-btn">
                      <a @click="handleDownload(item.id,item.fileName+'.'+item.fileSuffix)"
                         type="button">下载</a>
                    </div>
                    <div class="download-num"><span>下载次数:</span>{{ item.downloadNum }}</div>
                  </div>
                </div>
              </div>
              <div style="margin-bottom: 20px;float: right">
                <pagination
                    v-show="total>0"
                    :total="total"
                    :page.sync="queryParams.pageNum"
                    :limit.sync="queryParams.pageSize"
                    @pagination="initData"
                />
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
    <first-page-footer></first-page-footer>
    <el-dialog
        style="margin-top: 60px"
        :title="kcProgress.title"
        :visible.sync="kcProgress.show"
        width="300px"
        :modal="false"
        center>
      <div style="text-align: center">
        <el-progress :width="80" type="circle" :percentage="downloadPercentage"></el-progress>
      </div>
    </el-dialog>
  </div>

</template>
<script>

// import '@/assets/firstPage/css/base.css'
// import '@/assets/firstPage/css/case.css'
// import '@/assets/firstPage/css/machineVision.css'
// import '@/assets/firstPage/css/publicBottom.css'
// import '@/assets/firstPage/css/reset.css'

import '@/assets/web/iconfont/iconfont.js'
import FirstPageHeader from '@/views/web/components/header.vue'
import FirstPageFooter from '@/views/web/components/footer.vue'
import {getResourceList} from "@/api/kc/center";
import {downloadTypeBlobWithProgress} from "@/utils/request";

export default {
  name: 'DownLoadCenter',
  components: {
    FirstPageFooter,
    FirstPageHeader
  },
  data() {
    return {
      kcProgress:{
        show:false,
        title:'下载进度'
      },
      downloadPercentage:0,
      activeKey: '1',
      description: '下载中心',
      backgroundImage: require('@/assets/web/banner-bg.png'), // 背景图片路径
      datasource: [],
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        fileName: null,
        fileCate: 1,
        fileSubcate: null,
        keyWord: null,
        orderByCreateTime:true,
        orderBydownloadNum:false
      },
      selectedSubCate: null, // 追踪当前选中的子分类
      total:0,
      tabPanel: [
        {
          key: "1",
          tab: '文档中心',
          datasource: [],
          subCate: [
            {
              name: '文档模型',
              cates: [
                {
                  name: '安装说明'
                },
                {
                  name: '用户手册'
                }
              ]
            }
          ]
        }, {
          key: '2',
          tab: '系统固件',
          datasource: []
        }, {
          key: '3',
          tab: '算法程序',
          datasource: []
        }, {
          key: '4',
          tab: '算法模型',
          datasource: []
        }
      ]
    }
  },
  computed: {
    backgroundStyle() {
      return {
        backgroundImage: `url(${this.backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center center'
      }
    }
  },
  created() {
    this.initData()
    window.addEventListener('resize', this.refreshRem)
    window.addEventListener('pageshow', this.handlePageShow)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.refreshRem)
    window.removeEventListener('pageshow', this.handlePageShow)
  },
  methods: {
    handleClick(tab) {
      this.activeKey = tab.name
      this.queryParams.fileCate = this.activeKey
      this.initData()
    },
    clearInput() {
      this.queryParams.keyWord=''
      this.initData()
    },
    truncateText(text, maxLength) {
      if (text.length > maxLength) {
        return text.slice(0, maxLength) + '...'
      }
      return text
    },
    getIconClassForExtension(extension) {
      // 根据文件后缀返回不同的图标类
      switch (extension.toLowerCase()) {
        case 'pdf':
          return 'icon-pdf'
        case 'doc':
        case 'docx':
          return 'icon-word '
        case 'xls':
        case 'xlsx':
          return 'icon-excel'
        case 'zip':
          return 'icon-zip'
        case 'jar':
          return 'icon-jar'
        case 'exe':
          return 'icon-EXE'
        case 'py':
          return 'icon-python'
        default:
          return 'icon-zu' // 默认图标类
      }
    },
    defaultSort() {
      console.log(222222222222222222)
      this.queryParams.orderByCreateTime = true
      this.queryParams.orderBydownloadNum=false
      this.initData()
    },
    downLoadSort() {
      console.log(11111111111111111111)
      this.queryParams.orderBydownloadNum = true
      this.queryParams.orderByCreateTime = false
      this.initData()
    },
    queryByKeyword() {
      this.queryParams.fileSubcate = ''
      this.queryParams.fileCate = this.activeKey
      this.initData()
    },
    searchBySubCate(fileSubcate) {
      console.log(fileSubcate)
      this.queryParams.fileCate = this.activeKey
      this.queryParams.fileSubcate = fileSubcate
      this.selectedSubCate = fileSubcate
      this.initData()
    },

    initData() {
      getResourceList(this.queryParams).then(res => {
        if (res.success) {
          this.tabPanel[parseInt(this.activeKey)- 1].datasource = res.rows
          this.total = res.total
        } else {
          this.$message.error(res.msg)
        }
      }).catch(err => {
        this.$message.error(err.message)
      })
    },
    handleDownload: function(id, fileName) {
      downloadTypeBlobWithProgress('/kc/center/download', { id: id },(e)=>{
        this.kcProgress.show = true
        this.kcProgress.title='下载进度'
        this.downloadPercentage = Math.ceil(((e.loaded / e.total) * 100))
        if (e.loaded === e.total) {
          setTimeout(() => {
            this.kcProgress.show = false
          }, 2000)
        }
      }).then((data) => {
        if (!data) {
          this.$message.warning('文件下载失败')
          return
        }
        this.initData()
        let url = window.URL.createObjectURL(new Blob([data], { type: 'application/octet-stream' }))
        let link = document.createElement('a')
        link.style.display = 'none'
        link.href = url
        link.setAttribute('download', fileName)
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link) //下载完成移除元素
        window.URL.revokeObjectURL(url) //释放掉blob对象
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
  }
}
</script>
<style scoped>
@import '~@/assets/web/firstpage/css/base.css';
@import '~@/assets/web/firstpage/css/case.css';
@import '~@/assets/web/firstpage/css/machineVision.css';
@import '~@/assets/web/firstpage/css/publicBottom.css';
@import '~@/assets/web/firstpage/css/reset.css';
@import '~@/assets/web/iconfont/iconfont.css';

.clear-icon {
  background: #22222222;
  position: absolute;
  top: 50%;
  right: 120px;
  transform: translateY(-50%);
  cursor: pointer;
  width: 15px;
  height: 15px;
  line-height: 12px;
  border-radius: 15px;
  font-size: 14px;
}
.download-num {
  text-align: center;
  margin-top: 10px;
  font-size: 14px;
  color: #999999;
}
.download-page a {
  color: #333;
  text-decoration: none;
}

.download-page a:hover {
  color: #2f72ff;
}

.download-page a.kc-s-active :hover {
  color: #ffffff;
}

.kc-search-group a.kc-s-active {
  padding: 3px 8px;
  background: #2f72ff;
  color: #ffffff;
}

.kc-banner {
  width: 100%;
  height: 400px;
  position: relative;

}

.kc-search-input {
  display: inline-block;
}

.kc-search-input input {
  position: absolute;
  left: 0;
  top: 0;
  width: 500px;
  height: 50px;
  border: none;
  padding: 0 20px;
  font-size: 16px;

}

.kc-search-btn {
  display: inline-block;
}

.kc-search-btn button {
  position: absolute;
  right: 0;
  top: 0;
  width: 100px;
  border: none;
  font-size: 18px;
  height: 50px;
  background: #2f72ff;
  color: #ffffff;
}

.ant-tabs-nav .ant-tabs-tab-active {
  color: #2f72ff;
  font-size: 16px;
}

.ant-tabs-ink-bar {
  background: #2f72ff;

}

.ant-tabs-nav .ant-tabs-tab:hover {
  color: #2f72ff;
}

.kc-section {
  width: 100%;

}

.kc-content {

  width: 1200px;
  height: 100%;
  margin: 0 auto;
}

.kc-search-group a {
  display: inline-block;
  margin-right: 20px;
  color: #333333;
}

.kc-search-group a:hover {
  color: #2f72ff;
}

.kc-search-group a.kc-s-active:hover {
  color: #ffffff;
}

.kc-search-group {
  margin-top: 15px;
}

.kc-search-classify {
  padding: 5px 15px;
}

.kc-sort {
  padding: 10px 16px;
  margin-top: 20px;
  background: rgba(47, 114, 255, .06);
  position: relative;
}

.kc-sort::after {
  content: '';
  display: block;
  clear: both;
}

.kc-sort-left {
  float: left;
}

.kc-sort-right {
  float: right;
}

.kc-item-title-box {
  display: flex;
  justify-content: space-between;
}

.kc-item-title {
  display: inline-block;
}

.kc-item-time {
  display: inline-block;
}

.kc-item {
  margin: 20px auto;
  width: 98%;
  box-shadow: 1px 2px 10px #eeeeee;
}

.kc-item:hover {
  box-shadow: 1px 2px 10px #dddddd;
}

.kc-item::after {
  content: '';
  display: block;
  clear: both;
}

.kc-item-left {
  margin-top: 5px;
  text-align: center;
  float: left;
  width: 100px;
  padding: 20px;
}

.kc-item-left i {
  font-size: 50px;
}

.kc-item-middle {
  float: left;
  width: 900px;
  padding: 20px;
}

.kc-item-title {
  margin-bottom: 10px;
  font-size: 17px;
  font-weight: bold;
}

.kc-item-time {
  font-size: 14px;
  color: #999999;
}

.kc-item-content {

}

.kc-item-right {
  float: right;
  width: 150px;
  padding: 20px 20px 20px 15px;
}

.kc-item-right a {
  display: inline-block;
  width: 100%;
  height: 40px;
  line-height: 40px;
  text-align: center;
  background: #2f72ff;
  color: #ffffff;
  border-radius: 5px;
}

.kc-item-right a:hover {
  color: #ffffff;
}

.ant-pagination-item-active a {
  color: #2f72ff;
}

.ant-pagination-item:focus, .ant-pagination-item:hover {
  border-color: #2f72ff;
}

@media screen and (min-width: 1024px) {
  .kc-search {
    text-align: center;
    height: 50px;
    width: 600px;
    position: absolute;
    bottom: 120px;
    left: calc(50% - 300px);
    line-height: 50px;
  }
}

@media screen and (max-width: 1023px) {
  .kc-content {
    width: 100%;
  }

  .kc-item-left {
    margin-top: 5px;
    text-align: center;
    float: left;
    width: 100%;
    padding: 20px;
  }

  .kc-item-left i {
    font-size: 50px;
  }

  .kc-item-middle {
    float: left;
    width: 100%;
    padding: 20px 50px;
  }

  .kc-item-title {
    margin-bottom: 10px;
    font-size: 17px;
    font-weight: bold;
  }

  .kc-item-time {
    font-size: 14px;
    color: #999999;
  }

  .kc-item-right {
    text-align: center;
    width: 100%;
    padding: 20px 50px;
  }

  .clickable-link {
    color: blue;
    text-decoration: underline;
    cursor: pointer;
  }
}
</style>
