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
  name: 'KeyPointCallouts',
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
        'shape_type': 'rectangle',
        'flags': {},
        'points': []
      },
      rectangleTmpl: {
        xMin: 0,
        yMin: 0,
        xMax: 0,
        yMax: 0
      },
      pointTmpl: {
        x: 0,
        y: 0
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
    handleHistoryLabelClick(item) {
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
      this.imageCallouts.shapes.forEach((shape, index) => {
        if (!this.usedColor[shape.label]) {
          const colorIndex = this.colors.findIndex(ele => Object.values(this.usedColor).indexOf(ele) === -1)
          if (shape.label) {
            this.usedColor[shape.label] = this.colors[colorIndex]
          }
        }
        this.ctx.strokeStyle = index === this.drawParams.selectedAreaIndex ? this.heightLightColor : this.usedColor[shape.label]
        this.ctx.lineWidth = 2
        //根据性转分别绘制矩形 和 点
        if (shape.shape_type === 'rectangle') { //画的矩形
          const [x1, y1] = shape.points[0]
          const [x2, y2] = shape.points[1]
          this.ctx.font = '14px Vandana'
          this.ctx.fillStyle = this.ctx.strokeStyle
          this.ctx.strokeRect(
              x1 * this.getRatio().x,
              y1 * this.getRatio().y,
              (x2 - x1) * this.getRatio().x,
              (y2 - y1) * this.getRatio().y
          )
          //绘制标签
          this.ctx.fillText(shape.label, x1 * this.getRatio().x - 15, y1 * this.getRatio().y - 10)
        } else if (shape.shape_type === 'point') { // 点 但本质上是画的一个实心圆
          const [x, y] = shape.points[0]
          // this.ctx.fillStyle = 'red'
          this.ctx.font = '14px Vandana'
          this.ctx.fillStyle = this.ctx.strokeStyle
          this.ctx.beginPath()
          this.ctx.arc(x * this.getRatio().x, y * this.getRatio().y, 3, 0, Math.PI * 2)
          this.ctx.fill()
          //绘制标签
          this.ctx.fillText(shape.label, x * this.getRatio().x - 15, y * this.getRatio().y - 10)
        }
      })
      //实时绘制的部分
      if (this.drawParams.newObject) {
        // console.log(this.drawParams.newObject)
        this.ctx.strokeStyle = this.heightLightColor
        this.ctx.lineWidth = 2
        const x1 = this.rectangleTmpl.xMin
        const y1 = this.rectangleTmpl.yMin
        const x2 = this.rectangleTmpl.xMax
        const y2 = this.rectangleTmpl.yMax
        // this.ctx.strokeStyle = 'red'
        // this.ctx.lineWidth = 2
        this.ctx.strokeRect(
            x1 * this.getRatio().x,
            y1 * this.getRatio().y,
            (x2 - x1) * this.getRatio().x,
            (y2 - y1) * this.getRatio().y
        )
      }
      this.requestAnimationFrameId = requestAnimationFrame(this.draw)
    },

    initRectangleTmpl() {
      this.rectangleTmpl.xMin = 0
      this.rectangleTmpl.yMin = 0
      this.rectangleTmpl.xMax = 0
      this.rectangleTmpl.yMax = 0
    },
    initPointTmpl() {
      this.pointTmpl.x = 0
      this.pointTmpl.y = 0
    },
    //键盘按下
    // handleKeyDown(e) {
    //   if (!this.drawParams.handDrawing && this.controlKeys.includes(e.key)) {
    //     this.drawParams.newObject = this.clone(this.objectTmpl)
    //     this.drawParams.handDrawing = true
    //   }
    // },

    //键盘松开
    handleKeyUp(e) {
      if (['ArrowUp', 'ArrowLeft'].includes(e.key)) {
        this.prevPic()
      }
      if (['ArrowDown', 'ArrowRight'].includes(e.key)) {
        this.nextPic()
      }
      // if (['Backspace'].includes(e.key)) {
      //   this.handleDelete(this.currentIndex)
      // }
    },
    // :TODO 点击画面
    // handleCanvasClick(e) {
    //   if (this.drawParams.handDrawing) {
    //     this.drawParams.selectedAreaIndex = null
    //     this.drawParams.newObject.points.push(
    //       [
    //         Math.trunc(e.offsetX / this.getRatio().x),
    //         Math.trunc(e.offsetY / this.getRatio().y)
    //       ]
    //     )
    //   } else {
    //     this.selectCallouts(e)
    //   }
    // },

    //:TODO 给一个鼠标按下的动作 得到一个起始点
    handleCanvasMouseDown(e) {
      if (e.button === 0) {
        //需要移动给个起始点
        this.drawParams.startPoint = {
          x: e.offsetX,
          y: e.offsetY
        }
      }
      if (e.button === 2) {
        console.log('右键')
        //不需要移动不需要起始点
        this.pointTmpl.x = e.offsetX
        this.pointTmpl.y = e.offsetY
        this.drawParams.newObject = this.clone(this.objectTmpl)
        this.drawParams.newObject.shape_type = 'point'
        // console.log(this.drawParams.newObject, '右键输出结果')
      }
    },
    handleOk() {
      this.$refs.calloutsForm.validate(valid => {
        console.log(valid)
        if (valid) {
          this.imageCallouts.shapes[this.imageCallouts.shapes.length - 1].label = this.form.newName
          console.log(this.imageCallouts)
          this.visible = false
          this.save()
          //填到vuex中
          this.addToHistory(this.form.newName)
          this.saveHistory(this.currentFile.datasetId)
          this.form.newName = ''//保存完成之后清空
        } else {
          return false
        }
      })
    },
    // :TODO 鼠标松开
    handleCanvasMouseUp(e) {
      this.resetForm("calloutsForm")
      if (e.button === 0) { //鼠标左键
        const isEffectiveDraw = this.isEffectiveDraw(e)
        //newObject是新的形状对象 shapes数组 中的元素
        if (this.drawParams.newObject && isEffectiveDraw) {
          let minPoint = [this.rectangleTmpl.xMin, this.rectangleTmpl.yMin]
          let maxPoint = [this.rectangleTmpl.xMax, this.rectangleTmpl.yMax]
          this.drawParams.newObject.points.push(minPoint, maxPoint)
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
            console.log('进入了else')
          }
          this.imageCallouts.shapes.push(this.drawParams.newObject)
          this.save()
        }
        this.drawParams.newObject = null
        this.initRectangleTmpl()
        if (!this.drawParams.handDrawing) {
          console.log('进入了选择')
          this.selectCallouts(e)
        }
        this.drawParams.startPoint = null
        this.drawParams.handDrawing = false
      }
      if (e.button === 2) {
        //右键松开
        this.pointTmpl.x /= this.getRatio().x
        this.pointTmpl.y /= this.getRatio().y
        let p = [this.pointTmpl.x, this.pointTmpl.y]
        this.drawParams.newObject.points.push(p)
        if (this.useDefaultName) {
          this.drawParams.newObject.label = this.defaultName
        } else {
          // 延迟更改状态，避免与默认菜单冲突
          setTimeout(() => {
            this.visible = true
            this.$nextTick(() => {
              this.$refs.newName.focus()
            })
          }, 0)
          console.log('进入了else')
        }
        this.imageCallouts.shapes.push(this.drawParams.newObject)
        this.save()
        this.drawParams.newObject = null
        this.initPointTmpl()
        //:TODO 删除点
      }
    },
    //:TODO 鼠标在画面上移动
    handleCanvasMouseMove(e) {
      //如果鼠标左键按下时移动
      // console.log("this is mouse e",e)
      // console.log("this is drawparams",this.drawParams)
      if (this.drawParams.startPoint) {
        console.log('鼠标左键按下时移动喽***************')
        this.drawParams.selectedAreaIndex = null
        this.drawParams.handDrawing = true
        //起始地址
        const x1 = this.drawParams.startPoint.x
        const y1 = this.drawParams.startPoint.y
        //结束地址
        const x2 = e.offsetX
        const y2 = e.offsetY
        this.drawParams.newObject = this.clone(this.objectTmpl)
        // this.drawParams.newObject = Object.assign({}, this.objectTmpl)
        this.rectangleTmpl.xMin = x1 < x2 ? x1 : x2
        this.rectangleTmpl.yMin = y1 < y2 ? y1 : y2
        this.rectangleTmpl.xMax = x1 > x2 ? x1 : x2
        this.rectangleTmpl.yMax = y1 > y2 ? y1 : y2
        this.rectangleTmpl.xMin /= this.getRatio().x
        this.rectangleTmpl.yMin /= this.getRatio().y
        this.rectangleTmpl.xMax /= this.getRatio().x
        this.rectangleTmpl.yMax /= this.getRatio().y
        console.log('这个是drawParams对象', this.drawParams)
      }
    },
    addCallouts() {
      if (this.drawParams.newObject.points.length > 2) {
        if (this.useDefaultName) {
          this.drawParams.newObject.label = this.defaultName
        } else {
          this.visible = true
          this.$nextTick(() => {
            this.$refs.newName.focus()
          })
        }
        this.imageCallouts.shapes.push(this.drawParams.newObject)
        // this.save()
      }
      this.drawParams.newObject = null
    },
    //选择标注
    selectCallouts(e) {
      //中心思想：如果点和矩形都选中点优先备选
      const checkPoint = {
        x: e.offsetX / this.getRatio().x,
        y: e.offsetY / this.getRatio().y
      }
      console.log(checkPoint, '选择的点')

      let result = 0
      //按面积从大到小排序
      this.imageCallouts.shapes.sort((a, b) => {
        return this.calcPolygonArea(this.fixPoints(b.points)) - this.calcPolygonArea(this.fixPoints(a.points))
      })

      // this.imageCallouts.shapes.forEach((obj, index) => {
      //   if (this.isInPolygon(checkPoint, this.fixPoints(obj.points))) {
      //     this.drawParams.selectedAreaIndex = index
      //     result++
      //   }
      //   if (result === 0) {
      //     this.drawParams.selectedAreaIndex = null
      //   }
      // })
      this.imageCallouts.shapes.forEach((shape, index) => {
        if (shape.shape_type === 'rectangle') {
          if (this.pointInRectangle(checkPoint.x, checkPoint.y, shape.points[0][0], shape.points[0][1], shape.points[1][0], shape.points[1][1])) {
            this.drawParams.selectedAreaIndex = index
            result++
          }
        }
        if (shape.shape_type === 'point') {
          if (this.pointInCircle(checkPoint.x, checkPoint.y, shape.points[0][0], shape.points[0][1], 3)) {
            this.drawParams.selectedAreaIndex = index
            result++
          }
        }
      })
      console.log('result', result)
      console.log('index', this.drawParams.selectedAreaIndex)
      console.log(this.imageCallouts.shapes)

      if (result === 0) {
        this.drawParams.selectedAreaIndex = null
      }
    },
    /**
     * 判断当前点是否在矩形中
     * @param px 点的横坐标
     * @param py 点的纵坐标
     * @param rectX1 矩形左上角横坐标
     * @param rectY1 矩形左上角纵坐标
     * @param rectX2 矩形右下角横坐标
     * @param rectY2 矩形右下角纵坐标
     * @returns {boolean} true：在矩形中；false：不在矩形中
     */
    pointInRectangle(px, py, rectX1, rectY1, rectX2, rectY2) {
      return px >= rectX1 && px <= rectX2 && py >= rectY1 && py <= rectY2
    },
    /**
     * 判断点是否在圆形里
     * @param px 点的横坐标
     * @param py 点的纵坐标
     * @param cx 圆心的横坐标
     * @param cy 圆心的纵坐标
     * @param radius 圆的半径
     * @returns {boolean} true：在圆内；false：不在圆内
     */
    pointInCircle(px, py, cx, cy, radius) {
      const distanceSquared = (px - cx) ** 2 + (py - cy) ** 2
      return distanceSquared <= radius ** 2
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

    handleCancel() {
      this.imageCallouts.shapes.pop()
      this.save()
      this.handleClosed()
    },
    handleClosed() {
      this.drawParams.selectedAreaIndex = null
      this.visible = false
      this.resetForm('calloutsForm');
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

<style scoped>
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
