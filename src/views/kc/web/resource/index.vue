<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="所属分类" prop="fileCate">
        <el-select placeholder="请选择资源类别"
                   v-model="queryParams.fileCate">
          <el-option
              v-for="(d,index) in dict.type['kc_ai_resource_type']"
              :key="index"
              :label="d.label"
              :value="parseInt(d.value)">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
            type="primary"
            plain
            icon="el-icon-plus"
            size="mini"
            @click="handleAdd"
            v-hasPermi="['openai:center:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
            type="danger"
            plain
            icon="el-icon-delete"
            size="mini"
            :disabled="multiple"
            @click="handleDelete"
            v-hasPermi="['openai:center:remove']"
        >删除</el-button>
      </el-col>

      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="centerList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="资源ID" align="center" prop="id" />
      <el-table-column label="创建日期" align="center" prop="createTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="文件上传" align="center" prop="fileName" />
      <el-table-column label="文件后缀" align="center" prop="fileSuffix" />
      <el-table-column label="所属分类" align="center" prop="fileCate">
        <template slot-scope="scope">
          <span>{{ dict.type['kc_ai_resource_type'][scope.row.fileCate - 1].label }}</span>
        </template>
      </el-table-column>
      <el-table-column label="是否公开" align="center" prop="isPublic">
        <template slot-scope="scope">
          <el-tag v-if="scope.row.isPublic" type="success" effect="plain">是</el-tag>
          <el-tag v-else type="danger" effect="plain">否</el-tag>
        </template>
      </el-table-column>

      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
              size="mini"
              type="text"
              @click="handleUpdate(scope.row)"
              v-hasPermi="['openai:center:edit']"
          >编辑</el-button>
          <el-button
              size="mini"
              type="text"
              @click="handleDelete(scope.row)"
              v-hasPermi="['openai:center:remove']"
          >删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
        v-show="total>0"
        :total="total"
        :page.sync="queryParams.pageNum"
        :limit.sync="queryParams.pageSize"
        @pagination="getList"
    />

    <!-- 添加或修改对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="600px" append-to-body>
      <el-form class="kc-center-form" ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="文件描述" prop="fileDescription">
          <el-input v-model="form.fileDescription" type="textarea" placeholder="请输入内容" />
        </el-form-item>
        <el-form-item label="文件上传" prop="fileName">
        <!--action属性不能去掉，虽然不用但是必须要有否则报错-->
          <el-upload
              action="#"
              :on-change="handleChange"
              :http-request="handleCustomRequest"
              :limit="1"
              :on-remove="handleDelFile"
              :file-list="fileList"
              drag>
            <i class="el-icon-upload"></i>
            <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
            <div class="el-upload__tip" style="color: #aaaaaa;margin-top: -15px" slot="tip">*上传文件的大小应小于1GB</div>
          </el-upload>
          <el-input v-model="form.fileName" style="display: none"></el-input>
        </el-form-item>
        <el-form-item label="所属分类" prop="fileCate">
          <el-select style="width: 100%" placeholder="请选择资源类别"
                     v-model="form.fileCate" >
            <el-option
                v-for="(d,index) in dict.type['kc_ai_resource_type']"
                :key="index"
                :label="d.label"
                :value="d.value">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="是否公开" prop="isPublic">
          <el-switch
              :active-value="1"
              :inactive-value="0"
              v-model="form.isPublic">
          </el-switch>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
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
  </div>
</template>

<script>
import {
  listCenter,
  getCenter,
  delCenter,
  addCenter,
  updateCenter,
  deleteResource,
  uploadResource
} from "@/api/kc/center";

export default {
  name: "Center",
  dicts: ['kc_ai_resource_type'],
    data() {
    return {
      kcProgress:{
        show:false,
        title:'下载进度'
      },
      downloadPercentage:0,
      fileList:[],//用来回显文件名字
      uploadedFile:null,
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 表格数据
      centerList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        fileName: null,
        fileCate: null,
        isPublic: null,
      },
      // 表单参数
      form: {
        isPublic: 1,
      },
      // 表单校验
      rules: {
        fileDescription: [
          { required: true, message: "文件描述不能为空", trigger: "blur" }
        ],
        fileCate: [
          { required: true, message: "所属分类不能为空", trigger: "blur" }
        ],
        fileName: [
          { required: true, message: "请上传文件", trigger: "change" }
        ],
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {

    handleDelFile(){
      let params = {filePath:this.form.filePath}
      deleteResource(params).then(res=>{
        if(res.success){
          this.form.fileName = ''
          this.form.filePath = ''
          this.form.fileSuffix = ''
          this.uploadedFile = null
          this.$message.success('文件删除成功')
        }else {
          this.$message.error(res.msg)
        }
      }).catch(err=>{
        this.$message.error(err.message)
      })
    },
    //上传前
    beforeUpload(file) {
      this.uploadedFile = file;
      this.model.fileName = this.uploadedFile.name;
      return true;
    },
    handleCustomRequest(options) {
      console.log(options)
      let formData = new FormData()
      formData.append('file', options.file)
      //如果已经上传过文件，先删除
      if(this.form.filePath != null && this.form.filePath != ''){
        this.handleDelFile();
      }
      uploadResource(formData,(e)=>{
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
          this.form.fileName = res.data.fileName
          this.form.filePath = res.data.filePath
          this.form.fileSuffix = res.data.fileSuffix
          // this.$message.success('文件上传成功')
        } else {
          setTimeout(() => {
            this.form.fileName = ""
            this.form.filePath = ""
            this.form.fileSuffix = ""
            this.uploadedFile = null
          }, 1500)
          this.$message.error(res.msg)
        }
      })
    },
    /** 查询kc列表 */
    getList() {
      this.loading = true;
      listCenter(this.queryParams).then(response => {
        this.centerList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.fileList=[]
      this.form = {
        id: null,
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        sysOrgCode: null,
        fileTitle: null,
        fileDescription: null,
        fileName: null,
        fileSuffix: null,
        fileCate: null,
        fileSubcate: null,
        filePath: null,
        downloadNum: null,
        isPublic: 1,
        remark: null
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids
      getCenter(id).then(response => {
        this.form = response.data;
        this.fileList = [{name:response.data.fileName}]
        this.open = true;
        this.title = "修改";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateCenter(this.form).then(response => {

              this.open = false;
              this.getList();
            });
          } else {
            addCenter(this.form).then((res)=>{
              if(res.success){
                this.getList()
                this.open=false
                this.$message.success("上传成功！")
              }else{
                this.$message.error("上传失败",res.msg)
              }
            })
          }
        }
      });
    },
    handleChange(file, fileList) {
      if (fileList.length > 1) {
        fileList.shift()
      }
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$modal.confirm('是否确认删除编号为"' + ids + '"的数据项？').then(function() {
        return delCenter(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('openai/center/export', {
        ...this.queryParams
      }, `center_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
<style>
.kc-center-form .el-upload-list__item-name{
  color: #1890ff;
}
</style>
