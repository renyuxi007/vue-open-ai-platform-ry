// import { getTagsFromRedis, saveTagToRedis, updateDatasetPicture } from '@/api/kc'
// import { mapActions, mapGetters } from 'vuex'
//
// export const mixin = {
//   //参数是文件列表和初始索引
//   props: ['fileList', 'initIndex'],
//
//   data() {
//     return {
//       fileListHeight: 800,
//       currentIndex: this.initIndex,
//       heightLightColor: 'yellow',
//       colors: ['red', 'OrangeRed', 'orange', 'GreenYellow', 'Lime', 'LimeGreen', 'MediumSpringGreen', 'MediumTurquoise', 'cyan', 'DeepSkyBlue', 'blue', 'purple', 'Magenta', 'pink'],
//       usedColor: {},
//       drawParams: {
//         startPoint: null,
//         handDrawing: false,
//         newObject: null,
//         currentCanvasMousePos: null,
//         selectedAreaIndex: null
//       },
//       bgImage: null,
//       cv: null,
//       ctx: null,
//       visible: false,
//       useDefaultName: false,
//       defaultName: 'name',
//       form: {
//         newName: ''
//       },
//       labelColor: [
//         'pink',
//         'red',
//         'orange',
//         'green',
//         'cyan',
//         'blue',
//         'purple'
//       ],
//       rules: {
//         newName: [
//           { required: true, message: '标注名称不可为空', trigger: 'change' }
//         ]
//       }
//     }
//   },
//   mounted() {
//     this.cv = this.$refs['canvas']
//     this.ctx = this.cv.getContext('2d')
//     this.cv.addEventListener('click', this.handleCanvasClick)
//     this.cv.addEventListener('contextmenu', this.handleContextMenu)
//     this.cv.addEventListener('mousedown', this.handleCanvasMouseDown)
//     this.cv.addEventListener('mouseup', this.handleCanvasMouseUp)
//     this.cv.addEventListener('mousemove', this.handleCanvasMouseMove)
//     this.$refs.canvasWrapper.addEventListener('mousewheel', this.handleCanvasMouseWheel)
//     window.addEventListener('keydown', this.handleKeyDown)
//     window.addEventListener('keyup', this.handleKeyUp)
//     this.init()
//   },
//   beforeDestroy() {
//     cancelAnimationFrame(this.requestAnimationFrameId)
//     window.removeEventListener('keydown', this.handleKeyDown)
//     window.removeEventListener('keyup', this.handleKeyUp)
//   },
//   computed: {
//     currentFile: function() {
//       if (this.fileList.length === 0) {
//         return null
//       }
//       if (this.fileList.length > this.currentIndex) {
//         return this.fileList[this.currentIndex]
//       } else {
//         return this.fileList[this.currentIndex - 1]
//       }
//     },
//     ...mapGetters(['getAllHistoryLabels']),
//     historyLabels() {
//       return this.getAllHistoryLabels;
//     }
//   },
//   watch: {
//     currentIndex: function(newVal, oldVal) {
//       this.init()
//     }
//   },
//   methods: {
//     init() {
//       //初始化图片
//       if (this.currentFile) {
//         const pictureParameter = this.currentFile.pictureParameter
//         if (pictureParameter) {
//           this.imageCallouts = JSON.parse(pictureParameter)
//           //后端实现这个功能
//           // this.convertPropertyToArray(this.imageCallouts.annotation,"object");
//         } else {
//           // console.log("走这里了")
//           this.imageCallouts = JSON.parse(JSON.stringify(this.calloutsTmpl))
//         }
//         const url = `${window._CONFIG['domianURL']}/${this.currentFile.picturePath}`
//         this.loadImage(url)
//         this.resize()
//       } else {
//         // 清除画面
//         this.bgImage = null
//       }
//       // console.log(this.imageCallouts)
//     },
//     ...mapActions(['addToHistory','removeFromHistory','clearHistory']),
//     reversedHistoryLabels() {
//       // 复制并反转数组，保持原数组不变
//       return this.historyLabels.slice().reverse();
//     },
//     // 判断某个属性是否是数组，如果不是则转换为数组并赋值给数组的第一个元素
//     convertPropertyToArray(obj, propertyName) {
//       if (Array.isArray(obj[propertyName])) {
//         // 属性已经是数组
//         return
//       }
//       if (obj[propertyName] !== undefined) {
//         // 不是数组，创建一个新的数组并赋值
//         obj[propertyName] = [obj[propertyName]]
//       }
//     },
//     prevPic() {
//       console.log("prevPic")
//       console.log(this.currentIndex)
//
//       if (this.currentIndex - 1 < 0) {
//         this.$message.info({
//           content: `已经是最前`,
//           maxCount: 1,
//           key: 'mymessage'
//         })
//         return
//       }
//       this.currentIndex--
//     },
//     nextPic() {
//       console.log("nextPic")
//       console.log(this.currentIndex)
//       if (this.currentIndex + 1 === this.fileList.length) {
//         this.$message.info({
//           content: `已经是最后`,
//           maxCount: 1,
//           key: 'mymessage'
//         })
//         return
//       }
//       this.currentIndex++
//     },
//     resize() {
//       const antModalBody = document.getElementsByClassName('ant-modal-body')[0]
//       const wrapper = this.$refs['canvasWrapper']
//       const h = antModalBody.clientHeight - 100
//       const bgImageRatio = this.bgImage.width / this.bgImage.height
//       const wrapperRatio = wrapper.clientWidth / wrapper.clientHeight
//       if (wrapper) {
//         if (wrapperRatio > bgImageRatio) {
//           this.cv.height = this.fileListHeight = h
//           this.cv.width = this.cv.height * bgImageRatio
//         } else {
//           this.cv.width = wrapper.clientWidth
//           this.cv.height = this.cv.width / bgImageRatio
//         }
//         this.fileListHeight = h
//       }
//     },
//     loadImage(url) {
//       if (this.requestAnimationFrameId) {
//         cancelAnimationFrame(this.requestAnimationFrameId)
//       }
//       this.bgImage = new Image()
//       this.bgImage.src = url
//       this.bgImage.onload = () => {
//         if (Object.prototype.hasOwnProperty.call(this.imageCallouts, 'imageWidth')
//           && Object.prototype.hasOwnProperty.call(this.imageCallouts, 'imageHeight')) {
//           this.imageCallouts.imageWidth = this.bgImage.width.toString()
//           this.imageCallouts.imageHeight = this.bgImage.height.toString()
//         }
//         if (Object.prototype.hasOwnProperty.call(this.imageCallouts, 'annotation')) {
//           this.imageCallouts.annotation.size.width = this.bgImage.width.toString()
//           this.imageCallouts.annotation.size.height = this.bgImage.height.toString()
//         }
//         this.resize()
//         this.draw()
//       }
//     },
//     save() {
//       //返回当前图片的标注信息
//       const file = this.currentFile
//        console.log(file)
//       const labs = []
//       let length
//       if (Object.prototype.hasOwnProperty.call(this.imageCallouts, 'annotation') &&
//         !Object.prototype.hasOwnProperty.call(this.imageCallouts.annotation, 'classify') &&
//         !Object.prototype.hasOwnProperty.call(this.imageCallouts.annotation, 'ocr')
//       ) {
//         this.imageCallouts.annotation.filename = file.pictureName
//         length = this.imageCallouts.annotation.object.length
//         this.imageCallouts.annotation.object.forEach(o => {
//           if (!labs.includes(o.name)) {
//             labs.push(o.name)
//           }
//         })
//       }
//       //先判断一次下imageCallouts里面有没有annotation,没有的话就不用判断了
//       if (Object.prototype.hasOwnProperty.call(this.imageCallouts, 'annotation')) {
//         if (Object.prototype.hasOwnProperty.call(this.imageCallouts.annotation, 'classify')) {
//           // console.log(this.imageCallouts.annotation.classify)
//           length = 1
//           labs.push(this.imageCallouts.annotation.classify.label)
//         }
//         if (Object.prototype.hasOwnProperty.call(this.imageCallouts.annotation, 'ocr')) {
//           // console.log(this.imageCallouts.annotation.ocr)
//           length = 1
//           labs.push(this.imageCallouts.annotation.ocr.label)
//         }
//       }
//
//       if (Object.prototype.hasOwnProperty.call(this.imageCallouts, 'shapes')) {
//         //添加imagePath参数值
//         if (Object.prototype.hasOwnProperty.call(file, 'pictureName')) {
//           this.imageCallouts.imagePath = file.pictureName
//         }
//         length = this.imageCallouts.shapes.length
//         this.imageCallouts.shapes.forEach(o => {
//           if (!labs.includes(o.label)) {
//             labs.push(o.label)
//           }
//         })
//       }
//
//       if (length === 0) {
//         file.pictureParameter = ''
//       } else {
//         file.pictureParameter = JSON.stringify(this.imageCallouts)
//       }
//       file.classes = labs.toString()
//       updateDatasetPicture(file).then(res => {
//         if (res.success) {
//           console.log('保存成功')
//         }
//       })
//     },
//     saveHistory(datasetId) {
//       let tags = this.historyLabels.join(',');
//       let params = {  datasetId: datasetId, tags: tags };
//       saveTagToRedis(params).then(res => {
//         if (res.success) {
//           console.log('保存成功')
//         }
//       })
//     },
//     getHistories: function(datasetId) {
//       getTagsFromRedis({ datasetId: datasetId }).then(res => {
//         if (res.success) {
//           this.clearHistory()
//           let tags = res.result;
//           tags.forEach(tag => {
//             this.addToHistory(tag);
//           })
//           // this.clearHistory();
//           // let tags = res.result;
//           // if(tags){
//           //   tags = tags.split(',');
//           //   tags.forEach(tag => {
//           //     this.addToHistory(tag);
//           //   })
//           // }
//         }
//       })
//     },
//     handleCanvasMouseWheel(e) {
//       if (e.wheelDelta > 0) {
//         this.prevPic()
//       } else {
//         this.nextPic()
//       }
//     },
//     //切换是否使用默认名称
//     handleDefaultNameToggle() {
//       this.useDefaultName = !this.useDefaultName
//     },
//     //获取缩放比例
//     getRatio() {
//       return {
//         x: this.cv.clientWidth / this.bgImage.width,
//         y: this.cv.clientHeight / this.bgImage.height
//       }
//     },
//     //是否是有效绘制(防止误触，移动距离小于10px不算绘制)
//     isEffectiveDraw(e) {
//       return Math.abs(this.drawParams.startPoint.x - e.offsetX) > 10
//         && Math.abs(this.drawParams.startPoint.y - e.offsetY) > 10
//     },
//     fixPoints(arr) {
//       return arr.map(item => {
//         return {
//           x: item[0],
//           y: item[1]
//         }
//       })
//     },
//     //判断点是否在多边形内
//     isInPolygon(checkPoint, polygonPoints) {
//       let counter = 0
//       let i
//       let xinters
//       let p1, p2
//       let pointCount = polygonPoints.length
//       p1 = polygonPoints[0]
//
//       for (i = 1; i <= pointCount; i++) {
//         p2 = polygonPoints[i % pointCount]
//         if (
//           checkPoint.x > Math.min(p1.x, p2.x) &&
//           checkPoint.x <= Math.max(p1.x, p2.x)
//         ) {
//           if (checkPoint.y <= Math.max(p1.y, p2.y)) {
//             if (p1.x != p2.x) {
//               xinters =
//                 (checkPoint.x - p1.x) *
//                 (p2.y - p1.y) /
//                 (p2.x - p1.x) +
//                 p1.y
//               if (p1.y == p2.y || checkPoint.y <= xinters) {
//                 counter++
//               }
//             }
//           }
//         }
//         p1 = p2
//       }
//       if (counter % 2 == 0) {
//         return false
//       } else {
//         return true
//       }
//     },
//     //计算多边形面积
//     calcPolygonArea(vertices) {
//       let total = 0
//
//       for (let i = 0, l = vertices.length; i < l; i++) {
//         let addX = vertices[i].x
//         let addY = vertices[i == vertices.length - 1 ? 0 : i + 1].y
//         let subX = vertices[i == vertices.length - 1 ? 0 : i + 1].x
//         let subY = vertices[i].y
//
//         total += (addX * addY * 0.5)
//         total -= (subX * subY * 0.5)
//       }
//       return Math.abs(total)
//     },
//     //克隆对象
//     clone(obj) {
//       return JSON.parse(JSON.stringify(obj))
//     }
//   }
// }
