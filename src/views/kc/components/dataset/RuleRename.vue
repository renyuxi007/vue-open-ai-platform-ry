<template>
  <div>
    <el-form ref="form" :model="model" :rules="validatorRules" slot="detail">
      <el-row>
        <el-col :span="24">
          <el-form-item label="文件名前缀" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="rule">
            <el-input v-model="model.rule" placeholder="请输入文件名前缀" @keydown.enter="onSubmit"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>

<script>

import {ruleRenamePicture} from "@/api/kc/file";

export default {
  name: 'RuleRename',
  props: ['data', 'onSubmit'],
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
        rule: [{ required: true, message: '请输入文件名前缀!', trigger: ['change', 'blur'] }]
      },
      model: {
        rule: ''
      }
    }
  },
  mounted() {
    this.model.datasetId = this.data.dataset.id
  },
  methods: {
    submit() {
      return new Promise((resolve, reject) => {
        this.$refs.form.validate(valid => {
          if (valid) {
            ruleRenamePicture(this.model).then((res) => {
              console.log(res)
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
