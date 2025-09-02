<template>
  <div></div>
</template>
<script>
export default {
  name:'WebSocket',
  props: ['url'],
  data() {
    return {
    }
  },
  mounted() {
    // 初始化
    this.initWebSocket()
  },
  destroyed: function () { // 离开页面生命周期函数
    this.websocketOnclose();
  },
  methods: {
    initWebSocket: function() {
      console.log('initWebSocket')
      // WebSocket与普通的请求所用协议有所不同，ws等同于http，wss等同于https
      console.log(this.url);
      this.websock = new WebSocket(this.url)
      this.websock.onopen = this.websocketOnopen
      this.websock.onerror = this.websocketOnerror
      this.websock.onmessage = this.websocketOnmessage
      this.websock.onclose = this.websocketOnclose
    },
    websocketOnopen: function() {
      console.log('WebSocket连接成功')
      //心跳检测重置
      //this.heartCheck.reset().start();
    },
    websocketOnerror: function(e) {
      console.log('WebSocket连接发生错误')
      this.reconnect()
    },
    websocketOnmessage: function(e) {
      try{
        const data = eval('(' + e.data + ')') //解析对象
        this.$emit('recMsg', data)
      }catch {

      }
      // console.log('-----接收消息-------', e.data)
      // var data = eval('(' + e.data + ')') //解析对象
      // if (data.cmd == 'topic') {
      //   //系统通知
      //   this.loadData()
      // } else if (data.cmd == 'user') {
      //   //用户消息
      //   this.loadData()
      // }
      //心跳检测重置
      //this.heartCheck.reset().start();
    },
    websocketOnclose: function(e) {
      this.$emit('close')
      console.log('connection closed (' + e + ')')
      if (e) {
        console.log('connection closed (' + e.code + ')')
      }
      this.reconnect()
    },
    websocketSend(text) { // 数据发送
      try {
        this.websock.send(text)
      } catch (err) {
        console.log('send failed (' + err.code + ')')
      }
    },
    reconnect() {
      const that = this
      if (that.lockReconnect) return
      that.lockReconnect = true
      //没连接上会一直重连，设置延迟避免请求过多
      setTimeout(function() {
        console.info('尝试重连...')
        that.initWebSocket()
        that.lockReconnect = false
      }, 5000)
    }
  }
}

</script>
