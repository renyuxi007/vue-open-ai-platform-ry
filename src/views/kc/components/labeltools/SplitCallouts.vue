<template>
  <div>
    <el-row>
      <el-col :span="8">
        <el-checkbox @change="handleDefaultNameToggle" :checked="useDefaultName">
          使用默认名称
        </el-checkbox>
        <el-input style="width: 200px;margin-left: 15px" ref="defaultName" v-model="defaultName"/>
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
  name: 'SplitCallouts',
  mixins: [mixin],
  data() {
    return {
      calloutsTmpl: {
        'version': '',
        'flags': {},
        'shapes': [],
        'imagePath': '',
        'imageData': null,
        'imageHeight': 1920,
        'imageWidth': 1080
      },
      objectTmpl: {
        'label': '',
        'group_id': null,
        'shape_type': 'polygon',
        'flags': {},
        'points': []
      },
      imageCalloutsJsonStr: '{"version":"4.2.10","flags":{},"shapes":[{"label":"coal","points":[[236,53],[236,165],[247,328],[597,365],[856,352],[897,195],[867,93]],"group_id":null,"shape_type":"polygon","flags":{}}],"imagePath":"1666873155442n1028108.jpg","imageData":null,"imageHeight":366,"imageWidth":1440}',
      imageCallouts: {},
      controlKeys: ['Control', 'Meta']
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
    this.getHistories(this.currentFile.datasetId)
  },

  methods: {
    handleHistoryLabelClick(item){
      this.imageCallouts.shapes[this.imageCallouts.shapes.length - 1].label = item
      this.visible = false
      //保存到数据库
      this.save()
    },
    draw() {
      // 清除画面
      this.ctx.clearRect(0, 0, this.cv.clientWidth, this.cv.clientHeight)
      // 绘制背景
      if (this.bgImage) {
        this.ctx.drawImage(this.bgImage, 0, 0, this.cv.clientWidth, this.cv.clientHeight)
      }

      //在usedColor中移除不再使用的颜色
      for (const usedColorKey in this.usedColor) {
        const result = this.imageCallouts.shapes.findIndex(o => o.label === usedColorKey)
        if (result === -1) {
          delete this.usedColor[usedColorKey]
        }
      }
      //将新使用的颜色添加到usedColor
      this.imageCallouts.shapes.forEach((obj, index) => {
        if (!this.usedColor[obj.label]) {
          const colorIndex = this.colors.findIndex(ele => Object.values(this.usedColor).indexOf(ele) === -1)
          if (obj.label) {
            this.usedColor[obj.label] = this.colors[colorIndex]
          }
        }

        this.ctx.strokeStyle = index === this.drawParams.selectedAreaIndex ? this.heightLightColor : this.usedColor[obj.label]
        this.ctx.lineWidth = 2

        this.ctx.beginPath()
        let minPoint
        obj.points.forEach((point, index) => {
          const drawPoint = {
            x: point[0] * this.getRatio().x,
            y: point[1] * this.getRatio().y
          }

          if (index === 0) {
            minPoint = drawPoint
            this.ctx.beginPath()
          } else {
            if (minPoint.x + minPoint.y > drawPoint.x + drawPoint.y) {
              minPoint = drawPoint
            }
          }

          this.ctx.lineTo(drawPoint.x, drawPoint.y)
          if (index === (obj.points.length - 1)) {
            this.ctx.closePath()
          }
        })
        this.ctx.stroke()

        this.ctx.font = '14px Vandana'
        this.ctx.fillStyle = this.ctx.strokeStyle
        this.ctx.fillText(obj.label, minPoint.x, minPoint.y - 5)
      })

      if (this.drawParams.newObject && this.drawParams.newObject.points.length > 0) {
        this.ctx.strokeStyle = this.heightLightColor
        this.ctx.lineWidth = 2
        const points = this.drawParams.newObject.points
        points.forEach((point, index) => {
          const drawPoint = {
            x: point[0] * this.getRatio().x,
            y: point[1] * this.getRatio().y
          }
          if (index === 0) {
            this.ctx.beginPath()
          }
          this.ctx.lineTo(drawPoint.x, drawPoint.y)
          if (index === (points.length - 1)) {
            if (this.drawParams.currentCanvasMousePos) {
              this.ctx.lineTo(this.drawParams.currentCanvasMousePos.x, this.drawParams.currentCanvasMousePos.y)
            }
            // this.ctx.closePath()
          }
        })
        this.ctx.stroke()
      }

      this.requestAnimationFrameId = requestAnimationFrame(this.draw)
    },
    //键盘按下
    handleKeyDown(e) {
      if (!this.drawParams.handDrawing && this.controlKeys.includes(e.key)) {
        this.drawParams.newObject = this.clone(this.objectTmpl)
        this.drawParams.handDrawing = true
      }
    },
    //键盘松开
    handleKeyUp(e) {
      if (this.controlKeys.includes(e.key)) {
        this.drawParams.handDrawing = false
        this.addCallouts()
      }
      if (['ArrowUp', 'ArrowLeft'].includes(e.key)) {
        this.prevPic()
      }
      if (['ArrowDown', 'ArrowRight'].includes(e.key)) {
        this.nextPic()
      }
    },
    //点击画面
    handleCanvasClick(e) {
      if (this.drawParams.handDrawing) {
        this.drawParams.selectedAreaIndex = null
        this.drawParams.newObject.points.push(
          [
            Math.trunc(e.offsetX / this.getRatio().x),
            Math.trunc(e.offsetY / this.getRatio().y)
          ]
        )
      } else {
        this.selectCallouts(e)
      }
    },
    //鼠标在画面上移动
    handleCanvasMouseMove(e) {
      //如果鼠标左键按下时移动
      if (this.drawParams.startPoint) {
        this.drawParams.selectedAreaIndex = null
        this.drawParams.handDrawing = true
        const x1 = this.drawParams.startPoint.x
        const y1 = this.drawParams.startPoint.y
        const x2 = e.offsetX
        const y2 = e.offsetY
        this.drawParams.newObject = Object.assign({}, this.objectTmpl)
        this.drawParams.newObject.bndbox =
          {
            xmin: x1 < x2 ? x1 : x2,
            ymin: y1 < y2 ? y1 : y2,
            xmax: x1 > x2 ? x1 : x2,
            ymax: y1 > y2 ? y1 : y2
          }
      }

      this.drawParams.currentCanvasMousePos = {
        x: e.offsetX,
        y: e.offsetY
      }
    },
    addCallouts() {
      if (this.drawParams.newObject.points.length > 2) {
        this.resetForm("calloutsForm")
        if (this.useDefaultName) {
          this.drawParams.newObject.label = this.defaultName
          //填到vuex中
          this.addToHistory(this.defaultName)
          this.saveHistory(this.currentFile.datasetId)
        } else {
          this.visible = true
          this.$nextTick(() => {
            this.$refs.newName.focus()
          })
        }
        this.imageCallouts.shapes.push(this.drawParams.newObject)
        this.save()
      }
      this.drawParams.newObject = null
    },
    //选择标注
    selectCallouts(e) {
      const checkPoint = {
        x: e.offsetX / this.getRatio().x,
        y: e.offsetY / this.getRatio().y
      }
      let result = 0

      //按面积从大到小排序
      this.imageCallouts.shapes.sort((a, b) => {
        return this.calcPolygonArea(this.fixPoints(b.points)) - this.calcPolygonArea(this.fixPoints(a.points))
      })

      this.imageCallouts.shapes.forEach((obj, index) => {
        if (this.isInPolygon(checkPoint, this.fixPoints(obj.points))) {
          this.drawParams.selectedAreaIndex = index
          result++
        }
        if (result === 0) {
          this.drawParams.selectedAreaIndex = null
        }
      })
    },
    //删除选择的标注
    deleteCallouts() {
      if (this.drawParams.selectedAreaIndex !== null) {
        if (this.imageCallouts.shapes.length > 0) {
          this.imageCallouts.shapes.splice(this.drawParams.selectedAreaIndex, 1)
          this.drawParams.selectedAreaIndex = null
          this.save()
        }
      }
    },
    handleOk() {
      this.$refs.calloutsForm.validate(valid => {
        if (valid) {
          this.imageCallouts.shapes[this.imageCallouts.shapes.length - 1].label = this.form.newName
          this.visible = false
          this.save()
          //填到vuex中
          this.addToHistory(this.form.newName)
          this.saveHistory(this.currentFile.datasetId)
        } else {
          return false
        }
      })
    },
    handleCancel() {
      this.imageCallouts.shapes.pop()
      this.save()
      this.handleClosed()
    },
    handleClosed() {
      this.drawParams.selectedAreaIndex = null
      this.visible = false
      this.resetForm("calloutsForm")
    },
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
</style>
