<template>
  <div>
    <el-form ref="form" :model="model" :rules="validatorRules" slot="detail">
      <el-row>
        <el-col :span="24">
          <el-form-item label="新文件名" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="newName">
            <el-input v-model="model.newName" placeholder="请输入新文件名" @keydown.enter="onSubmit"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>

<script>
import {renamePicture} from "@/api/kc/file";

export default {
  name: 'FileRename',
  props: ['file', 'onSubmit'],
  data() {
    return {
      labelCol: {
        xs: { span: 24 },
        sm: { span: 5 }
      },
      wrapperCol: {
        xs: { span: 24 },
        sm: { span: 16 }
      },
      validatorRules: {
        newName: [{ required: true, message: '请输入新文件名!', trigger: ['change', 'blur'] }]
      },
      model: {
        datasetId: '',
        newName: ''
      }
    }
  },
  mounted() {
    this.model.datasetId = this.file.datasetId
    this.model.projectId = this.file.projectId
    this.model.pictureName = this.model.newName = this.file.pictureName
  },
  methods: {
    submit() {
      return new Promise((resolve, reject) => {
        this.$refs.form.validate(valid => {
          if (valid) {
            renamePicture(this.model).then((res) => {
              if (res.success) {
                resolve(res.message)
              } else {
                reject(res.message)
              }
            })
          }else{
            reject('表单验证未通过')
          }
        })
      })
    }
  }
}
</script>

<style scoped>

</style>
