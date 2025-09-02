<template>
  <el-card :bordered="false">
    <el-col :span="24">
        <el-row style="display: flex;justify-content: left;flex-flow: wrap">
          <!-- 预览区域 -->
          <template>
            <div v-for="(fileDetail,index) in dataSource.fileDetails" :key="index">
              <div style="float: left;width:166px;margin-right: 10px;margin: 0 8px 8px 0;">
                <div style="width: 100%;height: 100%;position: relative;padding: 2px;border: 1px solid #d9d9d9;border-radius: 4px;">
                  <el-image style="width: 100%;" :src="fileDetail.imgUrl"  :preview-src-list="dataSource.fileDetails.map(item=>item.imgUrl)" >
                  </el-image>
                </div>
              </div>
            </div>
          </template>
        </el-row>
    </el-col>
  </el-card>
</template>
<script>


export default {
  name: 'ImagPreview',
  components: { },
  data() {
    return {
      description: '图片预览页面',
      spinning: false,
      //数据集
      url: {}
    }
  },
  props: {
    dataSource: {
      type: Object,
      default: () => {
        return {
          key: 0,
          fileDetails: [
            {
              imgUrl: 'https://static.jeecg.com/upload/test/3a4490d5d1cd495b826e528537a47cc1.jpg'
            },
            {
              imgUrl: 'https://static.jeecg.com/temp/国炬软件logo_1606575029126.png'
            }
          ]
        }
      }
    }
  },
  created() {
  },
  methods: {}
}
</script>
<style scoped>
.table-operator {
  margin-bottom: 10px
}
</style>
