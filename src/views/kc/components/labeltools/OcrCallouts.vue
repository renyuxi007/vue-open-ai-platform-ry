<template>
  <div>
    <el-row>
      <el-col :span="8">
        <el-checkbox @change="handleDefaultNameToggle" :checked="useDefaultName">
          使用默认名称
        </el-checkbox>
        <el-input style="width: 200px;margin-left: 15px" ref="defaultName" v-model="defaultName"/>
        <el-tag v-if="labelObj.labelVisible" class="el-label" >
          {{ labelObj.labelName }}
          <span style="margin-left: 8px;" @click="handleDelLabel">×</span>
        </el-tag>
      </el-col>
      <el-col :span="8" style="text-align: center; font-weight: bold;">
        <div style="width: 100%;height: 1px">{{ currentFile ? currentFile.name : "" }}</div>
      </el-col>
      <el-col :span="8" style="text-align: right;">
        <div style="display: inline-block">
          <el-popover
            title="小提示"
            trigger="hover"
            placement="left-end"
          >
            <ul style="margin: 0; padding-left: 12px;">
              <li>绘制标注：按住 ctrl(win)/⌘(mac)，点击鼠标左键</li>
              <li>上一张：↑/← 或 鼠标向上滚轮</li>
              <li>下一张：↓/→ 或 鼠标向下滚轮</li>
            </ul>
            <div slot="reference"><i style="font-size: 18px;" class="el-icon-question"></i></div>
          </el-popover>
        </div>
      </el-col>
    </el-row>

    <el-row style="margin-top: 12px;" >
      <el-col :span="20">
        <div id="canvasWrapper" ref="canvasWrapper" :style="'height:'+fileListHeight+'px'" >
          <canvas id="canvas" ref="canvas" @contextmenu.prevent>不支持Canvas</canvas>
        </div>
      </el-col>
      <el-col :span="4">
        <div class="fileListWrapper" :style="'height:'+fileListHeight+'px'">
          <ul v-for="(item, index) in fileList">

            <li :class="{'active':currentIndex===index,ok:item.classes}"
                :key="index"
                @click.left="currentIndex = index"
                @click.right="currentIndex = index">
              {{ item.pictureName }}
            </li>

          </ul>

        </div>
      </el-col>
    </el-row>

    <el-dialog
      :visible.sync="visible"
      title="请输入标注名称"
      append-to-body
      :modal="false"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      width="600px"
      :show-close="false"
    >

      <el-form
        ref="calloutsForm"
        :model="form"
        :rules="rules"
      >
        <el-form-item prop="newName">
          <el-input ref="newName" v-model="form.newName" @keydown.enter.prevent.native="handleOk"/>
        </el-form-item>
        <div v-if="this.historyLabels.length !== 0">
          <span style="color:#999999">历史标签：</span>
          <el-tag
            v-for="(item,index) in this.reversedHistoryLabels()"
            :key="index"
            :type="labelColor[index % 5]"
            @click="handleHistoryLabelClick(item)"
            style="margin-right: 5px;cursor: pointer"
          >
            {{ item }}
          </el-tag>
        </div>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleCancel">取 消</el-button>
        <el-button type="primary" @click="handleOk">确 定</el-button>
      </span>
    </el-dialog>

  </div>
</template>

<script>
import {mixin} from "@/views/kc/components/mixins/mixin";
import {deleteDatasetPictureById} from "@/api/kc/datasetpicture";

export default {
  name: 'OcrCallouts',
  mixins: [mixin],
  data() {
    return {
      calloutsTmpl: {
        'annotation': {
          'folder': '',
          'filename': '',
          'path': '',
          'source': {
            'database': 'Unknown'
          },
          'size': {
            'width': '',
            'height': '',
            'depth': ''
          },
          'segmented': '0',
          'object': [],
          'ocr': {
            'filename': '',
            'label': ''
          }
        }
      },
      labelObj: {
        labelVisible: false,
        labelName: ''
      },
      imageCalloutsJsonStr: '',
      imageCallouts: {},
      form: {
        newName: ''
      },
      rules: {
        newName: [
          { required: true, message: '标注名称不可为空', trigger: 'change' }
        ]
      }
    }
  },
  created() {
    window.vue = this
    window.addEventListener('keyup', (e) => {
      if (e.key === 'Delete') {
        this.deleteCallouts()
      }
    })
    window.addEventListener('resize', this.resize)
    // console.log(this.fileList)
    this.getHistories(this.currentFile.datasetId)
  },

  methods: {

    handleHistoryLabelClick(item) {
      // console.log(this.form.newName)
      this.labelObj.labelVisible = true
      this.labelObj.labelName = item
      // console.log("kanzhe ")
      // console.log(this.imageCallouts);
      this.imageCallouts.annotation.ocr =
        {
          filename: this.currentFile.pictureName,
          label: item
        }
      this.visible = false
      //保存到数据库
      this.save()
    },
    draw() {
      // 清除画面
      this.ctx.clearRect(0, 0, this.cv.width, this.cv.height)
      // 绘制背景
      if (this.bgImage) {
        this.ctx.drawImage(this.bgImage, 0, 0, this.cv.clientWidth, this.cv.clientHeight)
      }
      if (this.imageCallouts.annotation.ocr.label !== '' && this.imageCallouts.annotation.ocr.label !== undefined) {
        // console.log(this.imageCallouts.annotation.ocr.label)1
        this.showLabel()
      } else {
        this.clearLabel()
      }
      // 绘制标注
      this.requestAnimationFrameId = requestAnimationFrame(this.draw)
    },
    handleCancel() {
      this.visible = false
      this.handleClosed()
    },
    handleDelLabel: function() {
        this.$confirm('确认要删除这个标签吗？', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
        }).then(() => {
            //点击确认时的执行
            this.clearLabel()
            //移除属性
            delete this.imageCallouts.annotation['ocr']
            this.save()
        })
    },
    //键盘松开
    handleKeyUp(e) {
      if (['ArrowUp', 'ArrowLeft'].includes(e.key)) {
        this.prevPic()
      }
      if (['ArrowDown', 'ArrowRight'].includes(e.key)) {
        this.nextPic()
      }
    },
    showLabel() {
      this.labelObj.labelVisible = true
      this.labelObj.labelName = this.imageCallouts.annotation.ocr.label
    },
    clearLabel() {
      this.labelObj.labelVisible = false
      this.labelObj.labelName = ''
    },
    //鼠标按下
    handleCanvasMouseDown() {
      this.resetForm("calloutsForm")
      if (this.useDefaultName) {
        this.$nextTick(() => {
          setTimeout(() => {
            this.labelObj.labelVisible = true
            this.labelObj.labelName = this.defaultName
            this.imageCallouts.annotation.ocr =
              {
                filename: this.currentFile.pictureName,
                label: this.defaultName
              }
            //填到vuex中
            this.addToHistory(this.defaultName)
            this.saveHistory(this.currentFile.datasetId)
            this.save()
          }, 100)
        })
      } else {
        this.visible = true
        this.$nextTick(() => {
          setTimeout(() => {
            this.$refs.newNameRef.focus()
          }, 100)
        })
      }
    },
    handleOk() {
      this.$refs.calloutsForm.validate(valid => {
        this.$nextTick(() => {
          setTimeout(() => {
            if (valid) {
              // console.log(this.form.newName)
              this.labelObj.labelVisible = true
              this.labelObj.labelName = this.form.newName
              // console.log("kanzhe ")
              // console.log(this.imageCallouts);
              this.imageCallouts.annotation.ocr =
                {
                  filename: this.currentFile.pictureName,
                  label: this.form.newName
                }
              this.visible = false
              //保存到数据库
              this.save()
              //填到vuex中
              this.addToHistory(this.form.newName)
              this.saveHistory(this.currentFile.datasetId)
            } else {
              return false
            }
          }, 100)
        })
      })
    },
    handleClosed() {
      this.drawParams.selectedAreaIndex = null
      this.visible = false
      this.resetForm("calloutsForm")
    },
    //删除图片
      handleDelete(index) {
          this.$confirm('确认要删除这张图片吗？', '提示', {
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              type: 'warning'
          }).then(() => {
              const file = this.fileList[index]
              deleteDatasetPictureById({
                  id: file.id
              }).then(res => {
                  if (res.success) {
                      const i = this.fileList.findIndex(o => o.id === file.id)
                      this.fileList.splice(i, 1)
                      this.init()
                  }
              })
          }).catch(() => {

          });
      }
  }
}
</script>

<style lang="less" scoped>
#canvasWrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: black;
}

#canvas {
  vertical-align: top;
}
.el-label{
  line-height: 36px;
  height: 36px;
  margin-left: 20px;
  cursor: pointer;
}


</style>
