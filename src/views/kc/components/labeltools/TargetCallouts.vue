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
  name: 'TargetCallouts',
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
          'object': []
        }
      },
      objectTmpl: {
        'name': '',
        'pose': 'Unspecified',
        'truncated': '1',
        'difficult': '0',
        'bndbox': {
          'xmin': '',
          'ymin': '',
          'xmax': '',
          'ymax': ''
        }
      },
      imageCalloutsJsonStr: '',
      imageCallouts: {},
      isDragging:false,
      isZooming:false,
      selectedRectangle:{},//当前选中的矩形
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
      this.imageCallouts.annotation.object[this.imageCallouts.annotation.object.length - 1].name = item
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

      //在usedColor中移除不再使用的颜色
      for (const usedColorKey in this.usedColor) {
        const result = this.imageCallouts.annotation.object.findIndex(o => o.name === usedColorKey)
        if (result === -1) {
          delete this.usedColor[usedColorKey]
        }
      }

      //将新使用的颜色添加到usedColor
      this.imageCallouts.annotation.object.forEach((obj, index) => {
        const box = obj.bndbox
        if (!this.usedColor[obj.name]) {
          const colorIndex = this.colors.findIndex(ele => Object.values(this.usedColor).indexOf(ele) === -1)
          if (obj.name) {
            this.usedColor[obj.name] = this.colors[colorIndex]
          }
        }

        this.ctx.strokeStyle = index === this.drawParams.selectedAreaIndex ? this.heightLightColor : this.usedColor[obj.name]
        this.ctx.lineWidth = 2
        this.ctx.strokeRect(
          box.xmin * this.getRatio().x,
          box.ymin * this.getRatio().y,
          (box.xmax - box.xmin) * this.getRatio().x,
          (box.ymax - box.ymin) * this.getRatio().y
        )
        // if(this.isZooming){
        //   //TODO：进行缩放
        //   //获取选中矩形的右下角坐标
        //   let xMax = box.xmax * this.getRatio().x;
        //   let yMax = box.ymax * this.getRatio().y;
        //   // 绘制缩放点（右下角）
        //   const scalePointRadius = 5;
        //   this.ctx.beginPath();
        //   this.ctx.arc(xMax, yMax, scalePointRadius, 0, Math.PI * 2);
        //   this.ctx.fillStyle = 'blue';
        //   this.ctx.fill();
        //   this.ctx.closePath();
        // }
        this.ctx.font = '14px Vandana'
        this.ctx.fillStyle = this.ctx.strokeStyle
        this.ctx.fillText(obj.name, box.xmin * this.getRatio().x, box.ymin * this.getRatio().y - 5)
      })

      if (this.drawParams.newObject) {
        this.ctx.strokeStyle = this.heightLightColor
        this.ctx.lineWidth = 2
        const box = this.drawParams.newObject.bndbox
        this.ctx.strokeRect(
          box.xmin,
          box.ymin,
          box.xmax - box.xmin,
          box.ymax - box.ymin
        )
      }

      // console.log(this.imageCallouts)
      this.requestAnimationFrameId = requestAnimationFrame(this.draw)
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
    //鼠标按下
    handleCanvasMouseDown(e) {
      if (e.button === 0) {
        if(this.isZooming){

        }
        this.drawParams.startPoint = {
          x: e.offsetX,
          y: e.offsetY
        }

      }
    },
    //鼠标松开
    handleCanvasMouseUp(e) {
      this.resetForm("calloutsForm")
      if (e.button === 0) {
        const isEffectiveDraw = this.isEffectiveDraw(e)
        if (this.drawParams.newObject && isEffectiveDraw) {
          this.drawParams.newObject.bndbox.xmin /= this.getRatio().x
          this.drawParams.newObject.bndbox.ymin /= this.getRatio().y
          this.drawParams.newObject.bndbox.xmax /= this.getRatio().x
          this.drawParams.newObject.bndbox.ymax /= this.getRatio().y
          if (this.useDefaultName) {
            this.drawParams.newObject.name = this.defaultName
            //填到vuex中
            this.addToHistory(this.defaultName)
            this.saveHistory(this.currentFile.datasetId)
          } else {
            this.visible = true
            this.$nextTick(() => {
              this.$refs.newName.focus()
            })
          }
          this.imageCallouts.annotation.object.push(this.drawParams.newObject)
          this.save()
        }
        this.drawParams.newObject = null
        if (!this.drawParams.handDrawing) {
          this.selectCallouts(e)
        }
        this.drawParams.startPoint = null
        this.drawParams.handDrawing = false
      }
    },
    selectPoint(e){
      const checkPoint = {
        x: e.offsetX / this.getRatio().x,
        y: e.offsetY / this.getRatio().y
      }
      let result = 0;

      if (this.pointInCircle(checkPoint.x, checkPoint.y, shape.points[0][0], shape.points[0][1], 3)) {
        this.drawParams.selectedAreaIndex = index
        result++;
      }
    },
    //选择标注
    selectCallouts(e) {
      const checkPoint = {
        x: e.offsetX / this.getRatio().x,
        y: e.offsetY / this.getRatio().y
      }
      let result = 0
      //按面积从大到小排序
      this.imageCallouts.annotation.object.sort((a, b) => {
        return this.calcPolygonArea(this.bndbox2Points(b.bndbox)) - this.calcPolygonArea(this.bndbox2Points(a.bndbox))
      })

      this.imageCallouts.annotation.object.forEach((obj, index) => {
        if (this.isInPolygon(checkPoint, this.bndbox2Points(obj.bndbox))) {
          this.drawParams.selectedAreaIndex = index
          this.isDragging = true; //允许拖拽
          this.isZooming = true; //允许缩放
          this.selectedRectangle = obj;
          console.log(this.selectedRectangle)
          result++
        }
        if (result === 0) {
          this.drawParams.selectedAreaIndex = null
          this.isDragging = false; //允许拖拽
          this.isZooming = false; //允许缩放
        }
      })
    },
    //删除选择的标注
    deleteCallouts() {
      if (this.drawParams.selectedAreaIndex !== null) {
        if (this.imageCallouts.annotation.object.length > 0) {
          this.imageCallouts.annotation.object.splice(this.drawParams.selectedAreaIndex, 1)
          this.drawParams.selectedAreaIndex = null
          this.save()
        }
      }
    },
    //鼠标在画面上移动
    handleCanvasMouseMove(e) {
      //如果鼠标左键按下时移动
      if (this.drawParams.startPoint) {
        this.drawParams.selectedAreaIndex = null
        if (this.isEffectiveDraw(e)) {
          this.drawParams.handDrawing = true
        }
        const x1 = this.drawParams.startPoint.x
        const y1 = this.drawParams.startPoint.y
        const x2 = e.offsetX
        const y2 = e.offsetY
        this.drawParams.newObject = this.clone(this.objectTmpl)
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
    handleOk() {
      this.$refs.calloutsForm.validate(valid => {
        if (valid) {
          this.imageCallouts.annotation.object[this.imageCallouts.annotation.object.length - 1].name = this.form.newName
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
      this.imageCallouts.annotation.object.pop()
      this.save()
      this.handleClosed()
    },
    handleClosed() {
      this.drawParams.selectedAreaIndex = null
      this.visible = false
      this.resetForm("calloutsForm")
    },
    bndbox2Points(bndbox) {
      const points = []
      points.push({ x: bndbox.xmin, y: bndbox.ymin })
      points.push({ x: bndbox.xmin, y: bndbox.ymax })
      points.push({ x: bndbox.xmax, y: bndbox.ymax })
      points.push({ x: bndbox.xmax, y: bndbox.ymin })
      return points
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
