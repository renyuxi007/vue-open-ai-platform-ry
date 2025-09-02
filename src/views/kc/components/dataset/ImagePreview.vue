<template>
  <!-- 根据 loading 状态决定是否显示加载动画 -->
  <el-card v-if="pageLoading">
    <div style="margin: 0;min-height: 790px;" v-loading="true"></div>
  </el-card>
  <el-card v-else :bordered="false">
    <!-- 操作按钮区域 -->
    <div class="table-operator">
      <!--      <span-->
      <!--        style="font-weight: bold; font-size: 18px;">{{ dataset.datasetName-->
      <!--        }} > 图片集</span>-->
      <div>
        <el-button @click="selectFile" type="primary" :loading="loading">上传图片</el-button>
        <el-button @click="handleRuleRename" type="primary">批量重命名</el-button>
        <el-button @click="selectImportDataset" type="primary" :loading="dsImportLoading">数据集导入</el-button>
        <el-button @click="exportDataset" type="primary" :loading="dsExportLoading">数据集导出</el-button>
        <el-button @click="emptyPictures" type="primary">清空</el-button>
      </div>
    </div>
    <input ref="importDataSetFile" style="display: none;" type="file" accept=".zip"
           @change="handleImportDataset"/>
    <input style="display: none;"
           ref="inputFile"
           type="file"
           accept=".jpg,.jpeg, .png, .zip,.mp4"
           @change="handleUploadPicture"
           multiple
    />
    <div class="datasetStatus">
      <el-alert v-if="dsStatusData.satisfy" type="success" :closable="false">
        <i class="el-icon-success"></i> <span>{{ alertMsg.success }}</span>
      </el-alert>
      <el-alert v-else type="warning" :closable="false">
        <i class="el-icon-warning"></i> <span>{{ alertMsg.warn }}</span>
      </el-alert>
    </div>
    <div class="fileManager">
      <template v-for="(item, index) in fileList">
        <div :key="index" @contextmenu="contextMenuShow($event,index)">
          <div class="pic" :style="{'background-image':`url(${domianURL}${item.picturePath})`}"
               @click="handlePreview(item)">
          </div>
          <div :class="['fileName', {ok: item.classes}]">{{ item.pictureName }}</div>
        </div>
      </template>
      <vue-context-menu :contextMenuData="contextMenuData" @filerename="handleFileRename()"
                        @filedelete="handleDelete()"></vue-context-menu>
    </div>
    <el-dialog
        title="标注"
        append-to-body
        fullscreen
        :visible.sync="showPreviewModal"
        :before-close="handleCancel"
    >
      <component v-bind:is="currentComponent" :file-list="fileList" :init-index="currentIndex"></component>
    </el-dialog>

        <el-dialog
          title="视频截图设置"
          width="500px"
          :visible.sync="showVideoModal"
          :modal="false"
         >
          <div>
            <el-form layout="inline" style="margin-bottom:24px;">
              <el-form-item label="间隔帧数" style="margin-left:20px;">
                <el-input
                  min="1"
                  max="1000"
                  v-model="frameNum"
                  style="width: 217px"
                  type="number"
                />
              </el-form-item>
              <el-form-item label="处理引擎" style="margin-left:20px;">
                <el-select
                  v-model="engineSelect"
                >
                  <el-option value="1" label="JavaCV">JavaCV</el-option>
                  <el-option value="2" label="JCodeC">JCodeC</el-option>
                </el-select>
              </el-form-item>
            </el-form>
          </div>
          <span slot="footer" class="dialog-footer">
        <el-button @click="showVideoModal = false">取 消</el-button>
        <el-button type="primary" @click="videoProcessOk">确 定</el-button>
      </span>
        </el-dialog>
        <el-dialog
          title="导入选项"
          width="600px"
          :modal="false"
          :visible.sync="showImportModal"
          >
          <div>
            <el-form layout="inline" style="margin-bottom:24px;">
              <el-form-item label="格式选择" style="margin-left:20px;">
                <el-select
                  style="width: 400px"
                  v-model="selectVal"
                  value-key="key"
                  @change="onSelectChange"
                >
                  <el-option v-for="(item,index) in options" :key="index" :value="item.key" :label="item.value">{{ item.value }}
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="标签数组" v-show="showArrayFormItem" style="margin-left:20px;" prop="arrayVal">
                <el-input
                  type="textarea"
                  v-model="arrayVal"
                  style="width:400px"></el-input>
                <el-tag type="danger" style="margin-left: 68px"><b>示例：</b>"标签1","标签2"... <b>或者</b> 标签1，标签2...</el-tag>
              </el-form-item>
            </el-form>
          </div>
          <div slot="footer" class="dialog-footer">
            <el-button  @click="showImportModal = false">取 消</el-button>
            <el-button type="primary" @click="importProcessOk">确 定</el-button>
          </div>
        </el-dialog>
    <el-dialog
        :title="fileRenameConfig.modalTitle"
        :visible.sync="fileRenameConfig.showModal"
        :confirm-loading="fileRenameConfig.confirmLoading"
        :modal="false"
        :close-on-click-modal="false"
        :close-on-press-escape="false"
        destroy-on-close
        width="600px"
        :key="fileRenameKey"
    >
      <file-rename ref="fileRenameComponent" :file="fileRenameConfig.file" :onSubmit="handleFileRenameOk"/>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="handleFileRenameOk">确 定</el-button>
      </div>
    </el-dialog>

    <el-dialog
        width="600px"
        :title="ruleRenameConfig.modalTitle"
        :visible.sync="ruleRenameConfig.showModal"
        v-loading="ruleRenameConfig.confirmLoading"
        destroy-on-close
        :modal="false"
        ref="fileRenameDialog"
    >
      <rule-rename ref="fileRenameComponent" :data="ruleRenameConfig.data" :onSubmit="handleRuleRenameOk"/>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="handleRuleRenameOk">确 定</el-button>
      </div>
    </el-dialog>
    <el-dialog
        :title="kcProgress.title"
        :visible.sync="kcProgress.show"
        width="300px"
        :modal="false"
        center>
      <div style="text-align: center">
        <el-progress :width="80" type="circle" :percentage="downloadPercentage"></el-progress>
      </div>
    </el-dialog>
  </el-card>
</template>
<script>
import {listAllDataset, listDataset, satisfyNeed} from '@/api/kc/dataset'
import {delDsPicture, getDatasetPictureList} from '@/api/kc/datasetpicture'
import {
  validateInDs,
  validateOutDs,
  emptyDatasetPicture,
  exportDatasetZip,
  importDatasetZip,
  uploadDatasetVideo,
  uploadDatasetPicture,
  uploadDatasetZip
} from '@/api/kc/file'
import {downloadTypeBlob, downloadTypeBlobWithProgress, downloadTypeNativeResponse} from "@/utils/request";
import SplitCallouts from '@/views/kc/components/labeltools/SplitCallouts.vue'
import TargetCallouts from '@/views/kc/components/labeltools/TargetCallouts.vue'
import FileRename from '@/views/kc/components/dataset/FileRename.vue'
import RuleRename from '@/views/kc/components/dataset/RuleRename.vue'
import ClassificationCallouts from '@/views/kc/components/labeltools/ClassificationCallouts.vue'
import OcrCallouts from '@/views/kc/components/labeltools/OcrCallouts.vue'
import KeyPointCallouts from '@/views/kc/components/labeltools/KeyPointCallouts.vue'

export default {
  components: {FileRename, RuleRename},
  props: ['dataset'],
  data() {
    return {
      kcProgress:{
        show:false,
        title:'下载进度'
      },
      fileRenameKey: 0,
      contextMenuKey: 0,
      downloadPercentage: 0,
      domianURL: this.globalConfig.baseUrl,
      pageLoading: true,
      showPreviewModal: false,
      currentComponent: null,
      fileList: [],
      currentIndex: null,
      suffixLength: 5,
      fileRenameConfig: {
        showModal: false,
        file: null,
        modalTitle: '',
        confirmLoading: false
      },
      ruleRenameConfig: {
        showModal: false,
        data: null,
        modalTitle: '',
        confirmLoading: false
      },
      loading: false,
      selectedFile: null,
      //ryx start
      contextMenuData: {
        axis: {
          x: 11,
          y: 11
        },
        // Menu options (菜单选项)
        menulists: [
          {
            fnHandler: "filerename", // Binding events(绑定事件)
            btnName: "重命名" // The name of the menu option (菜单名称)
          },
          {
            fnHandler: "filedelete",
            btnName: "删除"
          }
        ]
      },
      dsImportLoading: false,
      dsExportLoading: false,
      allowedFileTypes: ['png', 'jpg', 'jpeg', 'zip', 'mp4'], // 允许的文件类型
      frameNum: '100',
      videoUploadEvent: '',
      datasetZipUploadEvent: '',
      engineSelect: "1",
      showVideoModal: false,
      showImportModal: false,
      showArrayFormItem: false,
      //导入选项中数组的值
      arrayVal: '',
      //选中导入格式的值
      selectVal: '',
      importDefaultType: '1',
      options: [],
      targetDetection: [
        {key: '1', value: 'xml+pic'},
        {key: '2', value: 'txt+pic'}
      ],
      instanceSegmentation: [
        {key: '3', value: 'json+pic'}
      ],
      dsStatusData: {},
      alertMsg: {
        warn: '',
        success: ''
      },
      rightClickIndex: 0,
      //ryx end
    }
  },
  created() {
    window.vue = this
    this.loadData()
    this.loadSatisfyData()
    // 模拟数据加载，假设是异步操作
    setTimeout(() => {
      // 加载完成后设置 pageLoading 为 false
      this.pageLoading = false;
    }, 500); //延迟2秒显示
  },
  methods: {
    contextMenuShow(e, index) {
      console.log(index)
      this.rightClickIndex = index
      e.preventDefault();
      var x = e.clientX;
      var y = e.clientY;
      // Get the current location
      this.contextMenuData.axis = {
        x,
        y
      }
    },

    //renyuxi start
    //判断数据集是否满足训练需求
    loadSatisfyData() {
      satisfyNeed(this.dataset).then(res => {
        if (res.success) {
          console.log(res)
          this.dsStatusData = res.data
          if (this.dsStatusData.satisfy) {
            this.alertMsg.success = "当前数据集已经满足训练需求！"
          } else {
            this.alertMsg.warn = "当前数据集未满足训练需求！"
            if (this.dsStatusData.distinctClassNum) {
              if (!this.dsStatusData.distinctClassNum.isSatisfy) {
                this.alertMsg.warn += ' ' + this.dsStatusData.distinctClassNum.needDescription + '\t当前数:' + this.dsStatusData.distinctClassNum.currentVal
              }
            }
            if (this.dsStatusData.minNum) {
              if (!this.dsStatusData.minNum.isSatisfy) {
                this.alertMsg.warn += ' ' + this.dsStatusData.minNum.needDescription + '\t当前数:' + this.dsStatusData.minNum.currentVal
              }
            }
            if (this.dsStatusData.pictureNum) {
              if (!this.dsStatusData.pictureNum.isSatisfy) {
                this.alertMsg.warn += ' ' + this.dsStatusData.pictureNum.needDescription + '\t当前数:' + this.dsStatusData.pictureNum.currentVal
              }
            }
          }
        } else {
          console.log(res.data)
        }
      })
    },
    onSelectChange(value) {
      //将选中的值赋值给变量selectVal
      this.selectVal = value
      //判断选中的是否为txt+pic 上传的是不是文本文件
      if (value === '2') {
        this.showArrayFormItem = true
      } else {
        this.showArrayFormItem = false
        this.arrayVal = ''
      }
    },
    handleImportDataset(e) {
      //判断上传的文件是否为zip文件
      const extName = e.target.files[0].name.split('.')[1]
      if (extName !== 'zip') {
        this.$message.error('目前只支持导入zip文件')
        return
      }
      this.datasetZipUploadEvent = e
      this.showImportModal = true
      //下边是判断导入的压缩包内容是什么 比如是xml+pic还是txt+pic
      if (['2'].includes(this.dataset.taskType)) {
        this.options = this.targetDetection
        this.importDefaultType = '1'
        this.selectVal = '1'
      }
      //还是json+pic
      if (['1', '3', '4', '5', '6', '7'].includes(this.dataset.taskType)) {
        this.options = this.instanceSegmentation
        this.importDefaultType = '3'
        this.selectVal = '3'
      }
    },
    initImportParamsInfo() {
      //导入选项中数组的值
      this.arrayVal = ''
      //选中导入格式的值
      this.selectVal = ''
      this.importDefaultType = '1'
    },
    importProcessOk: function () {
      console.log(this.selectVal)
      let formData = this.getFormDataForImportDataset(this.datasetZipUploadEvent)
      //如果选择的是txt+pic 需要输入数组，来当做数据集图片的标签
      if (this.selectVal === '2') {
        if (this.arrayVal === '' || this.arrayVal === undefined || this.arrayVal === null || this.arrayVal === '[]' || this.arrayVal === '[""]') {
          this.$message.error('标签数组不能为空')
          return
        }
        formData.append('arrayVal', this.arrayVal)
      }
      validateInDs(formData).then(res => {
        if (res.success) {
          this.doImport(formData);
        } else {
          this.showImportModal = false
          this.$confirm('当前数据集未标注完，可能无法进行训练，确定要导入吗？', '确认提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.doImport(formData)
            // 确定操作
          })
        }
      })
    },
    //导入数据集操作
    doImport(formData) {
      importDatasetZip(formData, (e) => {
        this.kcProgress.show = true
        this.kcProgress.title='导入进度'
        this.downloadPercentage = Math.ceil(((e.loaded / e.total) * 100))
        if (e.loaded === e.total) {
          setTimeout(() => {
            this.kcProgress.show = false
          }, 2000)
        }
      }).then(res => {
        if (res.success) {
          this.loadData()
          this.loadSatisfyData()
        } else {
          console.log(res)
          this.$message.error(res.msg)
        }
      })
      setTimeout(() => {
        this.kcProgress.show = false
      }, 2000)//关闭进度条
      this.showImportModal = false
      //初始化操作过的参数
      this.initImportParamsInfo()
    },
    selectImportDataset() {
      this.showArrayFormItem = false
      this.arrayVal = ''
      this.$refs.importDataSetFile.value = ''
      this.$refs.importDataSetFile.click()
    },
    getFormDataForImportDataset(e) {
      let file = e.target.files[0]
      const prefix = Date.now().toString().substring(0, 10)
      let formData = new FormData()
      formData.append('datasetId', this.dataset.id)
      //用于判断当前选中的多个文件中是否有不支持的文件类型
      const ext = file.name.split('.')[1]
      formData.append('datasetZipFile', file, `${prefix}_${'0'.padStart(this.suffixLength, '0')}.${ext}`)
      formData.append('selectVal', this.selectVal)
      return formData
    },
    /**
     * 数据集导出功能
     */
    doExport() {
      this.dsExportLoading = true
      listAllDataset({
        datasetId: this.dataset.id
      }).then(res => {
        console.log(res)
        if (res.success) {
          if (res.data.length > 0) {
            // 发起请求，获取文件流
            let params = {datasetId: this.dataset.id}
            downloadTypeBlobWithProgress('/kc/download/export', params,(e)=>{
              this.kcProgress.show = true
              this.kcProgress.title='导出进度'
              this.downloadPercentage = Math.ceil(((e.loaded / e.total) * 100))
              if (e.loaded === e.total) {
                setTimeout(() => {
                  this.kcProgress.show = false
                }, 2000)
              }
              }).then((data) => {
              if (!data) {
                this.dsExportLoading = false
                this.$message.warning('数据集导出失败！')
                setTimeout(() => {
                  this.kcProgress.show = false
                }, 2000)
                this.dsExportLoading = false
                return
              }
              if(data.size===0){
                this.$message.warning('当前数据集为空，导出失败！')
                this.dsExportLoading = false
                return
              }
              let url = window.URL.createObjectURL(new Blob([data], { type: 'application/octet-stream' }))
              let link = document.createElement('a')
              link.style.display = 'none'
              link.href = url
              link.setAttribute('download', `dataset_${this.dataset.id}.zip`)
              document.body.appendChild(link)
              link.click()
              document.body.removeChild(link) //下载完成移除元素
              window.URL.revokeObjectURL(url) //释放掉blob对象
              setTimeout(() => {
                this.kcProgress.show = false
              }, 2000)
              this.dsExportLoading = false
            })

          }
        }
      })
    },
    exportDataset() {
      validateOutDs({datasetId: this.dataset.id})
          .then(res => {
            if (res.success) {
              this.doExport()
            } else {
              this.$confirm('当前数据集未标注完，可能无法进行训练，确定要导出吗？', '确认提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
              }).then(() => {
                this.doExport()
              })
            }
          })
    },
    //renyuxi end
    loadData() {
      getDatasetPictureList({
        datasetId: this.dataset.id
      }).then(res => {
        console.log(res)
        if (res.success) {
          const fileDetails = []
          const {data} = res
          data.forEach(item => {
            fileDetails.push(item)
          })
          this.fileList = fileDetails
        }
      })
    },
    getCalloutsComponent() {
      if (['1'].includes(this.dataset.taskType)) {
        return ClassificationCallouts
      }
      if (['2'].includes(this.dataset.taskType)) {
        return TargetCallouts
      }
      if (['3', '4'].includes(this.dataset.taskType)) {
        return SplitCallouts
      }
      if (['5'].includes(this.dataset.taskType)) {
        return OcrCallouts
      }
      if (['6', '7'].includes(this.dataset.taskType)) {
        return KeyPointCallouts
      }
      return null
    },
    selectFile() {
      this.$refs.inputFile.value = ''
      this.$refs.inputFile.click()
    },
    // ruleRename() {
    //   this.$refs.inputFile.value = ''
    //   this.$refs.inputFile.click()
    // },
    handleCancel() {
      // 在关闭对话框时，清空component信息和重新加载key
      this.currentComponent = null;
      this.showPreviewModal = false
      this.loadSatisfyData()
    },
    handleChange(e) {
      if (e.file.status === 'uploading') {
        console.log('uploading')
      }
    },
    handleRuleRename() {
      this.ruleRenameConfig.modalTitle = '批量重命名'
      this.ruleRenameConfig.data = {
        dataset: this.dataset
      }
      this.ruleRenameConfig.showModal = true
    },
    /** 开启重命名对话框 */
    handleRuleRenameOk() {
      this.ruleRenameConfig.confirmLoading = true
      this.$refs['fileRenameComponent'].submit()
          .then((value) => {
            console.log(value)
            this.loadData()
            this.ruleRenameConfig.confirmLoading = false
            this.ruleRenameConfig.showModal = false
          })
          .catch((err) => {
            console.log(err)
            this.ruleRenameConfig.confirmLoading = false
          })
    },
    handleFileRename() {
      this.fileRenameKey++
      this.fileRenameConfig.modalTitle = '重命名'
      this.fileRenameConfig.file = this.fileList[this.rightClickIndex]
      this.fileRenameConfig.showModal = true
    },
    handleFileRenameOk() {
      this.fileRenameConfig.confirmLoading = true
      this.$refs['fileRenameComponent'].submit()
          .then((value) => {
            console.log(value)
            this.loadData()
            this.fileRenameConfig.confirmLoading = false
            this.fileRenameConfig.showModal = false
          })
          .catch((err) => {
            console.log(err)
            this.fileRenameConfig.confirmLoading = false
          })
    },
    handlePreview(file) {
      this.currentIndex = this.fileList.findIndex(o => o === file)
      //当前选中的文件
      console.log(this.currentIndex)
      this.currentComponent = this.getCalloutsComponent()
      this.showPreviewModal = true
    },
    paramsToDefault() {
      this.frameNum = 100
      this.videoUploadEvent = ''
      this.engineSelect = '1'
    },
    videoProcessOk() {
      let uploadFunc = uploadDatasetVideo
      let fileParamsName = 'videoFile'
      let formData = this.getFormData(this.videoUploadEvent, fileParamsName, true)
      this.fileUpload(uploadFunc, formData)
      this.showVideoModal = false
      setTimeout(() => {
        this.paramsToDefault()
      }, 1000)
    },
    handleUploadPicture(e) {
      const extName = e.target.files[0].name.split('.')[1].toLowerCase()
      console.log(extName)
      const files = e.target.files
      let uploadFunc, fileParamsName
      if (extName === 'mp4') {
        this.engineSelect= '1'
        this.frameNum = '100'
        if (files.length > 1) {
          this.$message.error('不允许上传多个MP4文件，请逐个上传！')
          return
        }
        this.videoUploadEvent = e
        this.showVideoModal = true
        return
      } else if (extName === 'zip') {
        if (files.length > 1) {
          this.$message.error('不允许上传多个ZIP文件，请逐个上传！')
          return
        }
        uploadFunc = uploadDatasetZip
        fileParamsName = 'zipFile'
      } else {
        uploadFunc = uploadDatasetPicture
        fileParamsName = 'pictureFiles'
      }
      console.log(e)
      let formData = this.getFormData(e, fileParamsName)
      this.fileUpload(uploadFunc, formData)
    },
    //e应该是上传事件
    //fileParamsName 是文件路径名
    getFormData(e, fileParamsName, isMp4 = false) {
      const prefix = Date.now().toString().substr(0, 10)
      let formData = new FormData()
      formData.append('datasetId', this.dataset.id)
      //用于判断当前选中的多个文件中是否有不支持的文件类型
      let isFileTypeAllow = true
      Object.values(e.target.files).forEach((file, index) => {
        const extName = file.name.split('.')[1].toLowerCase()
        if (!this.allowedFileTypes.includes(extName)) {
          isFileTypeAllow = false
          this.$message.error('不支持 ' + file.name.split('.')[1] + ' 格式')
        }
        const ext = file.name.split('.')[1]
        formData.append(fileParamsName, file, `${prefix}_${index.toString().padStart(this.suffixLength, '0')}.${ext}`)
        if (isMp4) {
          formData.append('frameNum', this.frameNum)
          formData.append('engineSelect', this.engineSelect)
        }
      })
      //如果包含不支持文件类型直接return
      if (!isFileTypeAllow) return
      return formData
    },
    //uploadFunc 上传具体接口
    //formData 上传文件信息
    fileUpload(uploadFunc, formData) {
      uploadFunc(formData, (e) => {
        this.kcProgress.show = true
        this.kcProgress.title='上传进度'
        this.downloadPercentage = Math.ceil(((e.loaded / e.total) * 100))
        if (e.loaded === e.total) {
          setTimeout(() => {
            this.kcProgress.show = false
          }, 2000)
        }
      }).then(res => {
        if (res.success) {
          this.loadData()
          this.loadSatisfyData()
        } else {
          this.$message.error(res.message)
        }
      }).catch(err => {
        this.$message.error(err.message)
      })
      setTimeout(() => {
        this.kcProgress.show = false
      }, 2000)
    },
    handleDelete(index) {
      this.$confirm('确认要删除这张图片吗？').then(() => {
        const file = this.fileList[this.rightClickIndex]
        delDsPicture(file.id).then(res => {
          if (res.success) {
            const i = this.fileList.findIndex(o => o.id === file.id)
            this.fileList.splice(i, 1)
          }
        })
      }).catch(err => {
        console.log(err)
      })
    },
    emptyPictures() {
      this.$confirm("确定清空当前数据集吗？", '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then((d) => {
        console.log(d)
        emptyDatasetPicture({
          datasetId: this.dataset.id
        }).then(res => {
          console.log(res)
          if (res.success) {
            this.loadData()
            this.loadSatisfyData()
          } else {
            this.loadData()
            this.$message.error(res.message)
          }
        })
      }).catch(err => {
        console.log(err)
      })
    }
  }
}
</script>
<style>
.el-upload-select-picture-card i {
  font-size: 32px;
  color: #999;
}

.pageLoading {
  height: 100%;
  display: flex;
  justify-content: center; /* 水平居中 */
  align-items: center; /* 垂直居中 */
}

.fileManager .vue-contextmenu-listWrapper {
  padding: 0 3px;
}

.fileManager .context-menu-list {
  padding: 5px 0;
}

.fileManager .no-child-btn.btn-wrapper-simple {
  height: 20px;
  line-height: 20px;
}

.fileManager .vue-contextmenu-listWrapper.vue-contextmenuName-demo .context-menu-list .nav-name-right {
  margin: 0 10px;
}

.datasetStatus {
  margin-top: 10px;
}

.el-dialog__body {
  height: calc(100% - 54px);
}
</style>
