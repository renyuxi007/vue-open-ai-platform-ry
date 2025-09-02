<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="90px">
      <el-form-item label="数据集名称" prop="datasetName">
        <el-input
            v-model="queryParams.datasetName"
            placeholder="请输入数据集名称"
            clearable
            @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="任务类型" prop="taskType">
        <el-select v-model="queryParams.taskType" placeholder="请选择任务类型" clearable>
          <el-option
              v-for="dict in dict.type.kc_ai_task_type_dict"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
          />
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
            v-hasPermi="['openai:dataset:add']"
        >新增</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>
    <el-table v-loading="loading" :data="datasetList" >
      <el-table-column label="ID" align="center" prop="id" />
      <el-table-column label="创建人" align="center" prop="createBy" />
      <el-table-column label="创建日期" align="center" prop="createTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="数据集名称" align="center" prop="datasetName" />
      <el-table-column label="数据集描述" align="center" prop="description" />
      <el-table-column label="任务类型" align="center" prop="taskType">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.kc_ai_task_type_dict" :value="scope.row.taskType"/>
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="操作" width="400" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
              size="mini"
              type="text"
              @click="handleUpdate(scope.row)"
              v-hasPermi="['openai:dataset:edit']"
          >编辑</el-button>
          <el-button
            size="mini"
            type="text"
            @click="showImagePreview(scope.row)"
          >标注</el-button>
          <el-button
            size="mini"
            type="text"
            @click="handleDsStatus(scope.row)"
          >评分</el-button>
          <el-button
            size="mini"
            type="text"
            @click="downloadDataset(scope.row)"
          >导出</el-button>
          <el-button
              size="mini"
              type="text"
              @click="handleDelete(scope.row)"
              v-hasPermi="['openai:dataset:remove']"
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
    <!-- 添加或修改kc对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="800px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="数据集名称" prop="datasetName">
          <el-input v-model="form.datasetName" placeholder="请输入数据集名称" />
        </el-form-item>
        <el-form-item label="数据集描述" prop="description">
          <el-input v-model="form.description" type="textarea" placeholder="请输入内容" />
        </el-form-item>
        <el-form-item label="任务类型" prop="taskType">
          <el-select v-model="form.taskType" placeholder="请选择任务类型" style="width: 100%">
            <el-option
                v-for="dict in dict.type.kc_ai_task_type_dict"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
    <el-dialog
        :title="imageLabeling.title"
        :visible.sync="imageLabeling.open"
        fullscreen
        :key="imageLabelingKey"
    >
      <image-preview :dataset="imageLabeling.row" ></image-preview>
    </el-dialog>
    <el-dialog
    :title="dsStatus.title"
    :visible.sync = "dsStatus.open"
    destroy-on-close
    width="600px"
    >
      <div>
        <div class="kc-row">
          <el-tag v-if="dsStatusData.satisfy" class="kc-tag" type="success">已经达到训练要求</el-tag>
          <el-tag v-else class="kc-tag" type="danger">未达到训练要求</el-tag>
        </div>
        <div class="kc-content">
          <div v-if="dsStatusData.distinctClassNum" class="kc-content-item">
            <span v-if="dsStatusData.distinctClassNum.satisfy" class="kc-green-dot"></span>
            <span v-else class="kc-red-dot"></span>
            <span>{{dsStatusData.distinctClassNum.needDescription}}</span>
            <span class="kc-current">当前数：<b>{{dsStatusData.distinctClassNum.currentVal}}</b></span>
          </div>
          <div v-if="dsStatusData.minNum" type="kc-content-item">
            <span v-if="dsStatusData.minNum.satisfy" class="kc-green-dot"></span>
            <span v-else class="kc-red-dot"></span>
            <span>{{dsStatusData.minNum.needDescription}}</span>
            <span class="kc-current">当前数：<b>{{dsStatusData.minNum.currentVal}}</b></span>
          </div>
          <div v-if="dsStatusData.pictureNum" class="kc-content-item">
            <span v-if="dsStatusData.pictureNum.satisfy" class="kc-green-dot"></span>
            <span v-else class="kc-red-dot"></span>
            <span>{{dsStatusData.pictureNum.needDescription}}</span>
            <span class="kc-current">当前数：<b>{{dsStatusData.pictureNum.currentVal}}</b></span>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {listDataset, getDataset, delDataset, addDataset, updateDataset, satisfyNeed} from "@/api/kc/dataset";
import ImagePreview from "@/views/kc/components/dataset/ImagePreview.vue";
import {getDatasetPictureList} from "@/api/kc/datasetpicture";
import {downloadTypeBlob} from "@/utils/request";
export default {
  name: "Dataset",
  dicts: ['kc_ai_task_type_dict'],
  components: {
    ImagePreview
  },
  data() {
    return {
      dsStatus:{
        open:false,
        title:'评分',
        row:null,
      },
      imageLabelingKey:0,
      imageLabeling:{
        row: null,// 点击标注按钮对应的当前行数据
        title: '',
        open: false,
      },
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
      // kc表格数据
      datasetList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        datasetName: null,
        taskType: null,
      },
      dsStatusData: {},
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        datasetName: [
          { required: true, message: "数据集名称不能为空", trigger: "blur" }
        ],
        description: [
          { required: true, message: "数据集描述不能为空", trigger: "blur" }
        ],
        taskType: [
          { required: true, message: "任务类型不能为空", trigger: "change" }
        ],
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    downloadDataset(row) {
      getDatasetPictureList({
        datasetId: row.id
      }).then(res => {
        if (res.success) {
          if (res.data.length > 0) {
            downloadTypeBlob('/kc/download/dataset', { datasetId: row.id }).then((data) => {
              if (!data) {
                this.$message.warning('文件下载失败')
                return
              }
              let url = window.URL.createObjectURL(new Blob([data], { type: 'application/octet-stream' }))
              let link = document.createElement('a')
              link.style.display = 'none'
              link.href = url
              link.setAttribute('download', `picture_${row.id}.zip`)
              document.body.appendChild(link)
              link.click()
              document.body.removeChild(link) //下载完成移除元素
              window.URL.revokeObjectURL(url) //释放掉blob对象
            })
          } else {
            this.$message.warning('无法导出空的数据集')
          }
        } else {
          this.$message.warning('文件下载失败')
        }
      })
    },
    handleDsStatus(row) {
      this.dsStatus.title = row.datasetName+' '+'- 数据集状态'
      this.dsStatus.open = true
      this.dsStatus.row = row
      satisfyNeed(row).then(res => {
        if (res.success) {
          console.log(res)
          this.dsStatusData = res.data
        } else {
          this.$message.warning(res.msg)
        }
      })

    },
    /** 查询kc列表 */
    getList() {
      this.loading = true;
      listDataset(this.queryParams).then(response => {
        this.datasetList = response.rows;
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
      this.form = {
        id: null,
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        sysOrgCode: null,
        projectId: null,
        datasetName: null,
        description: null,
        taskType: null,
        other: null,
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
      this.title = "添加kc";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids
      getDataset(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改kc";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateDataset(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addDataset(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$modal.confirm('是否确认删除kc编号为"' + ids + '"的数据项？').then(function() {
        return delDataset(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('kc/dataset/export', {
        ...this.queryParams
      }, `dataset_${new Date().getTime()}.xlsx`)
    },
    /** 标注按钮操作 */
    showImagePreview(row){
      this.imageLabeling.open = true
      this.imageLabeling.title = row.datasetName
      this.imageLabeling.row = row
      this.imageLabelingKey++
    }
  }
};
</script>
<style scoped>
.kc-content {
  background: #efefef;
  border-radius: 8px;
  padding: 10px 10px 10px 20px;
}

.kc-row {
  margin-bottom: 10px;
}

.kc-tag {
  font-size: 14px;
}

.kc-content-item {
  margin-bottom: 5px;
}
.kc-current{
  display: inline-block;
  margin-left: 35px;
}
.kc-red-dot{
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 10px;
  border-radius: 4px;
  background: #f56c6c;
}.kc-green-dot{
  display: inline-block;
   width: 8px;
   height: 8px;
   margin-right: 10px;
  border-radius: 4px;
  background:  #13ce66;
}
</style>
