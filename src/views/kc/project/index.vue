<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="项目名称" prop="projectName">
        <el-input
          v-model="queryParams.projectName"
          placeholder="请输入项目名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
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
          v-hasPermi="['kc:project:add']"
        >新增
        </el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>
    <el-table v-loading="loading" :data="projectList">
      <el-table-column label="项目ID" align="center" prop="id"/>
      <el-table-column label="项目名称" align="center" prop="projectName"/>
      <el-table-column label="描述" align="center" prop="description"/>
      <el-table-column label="备注" align="center" prop="remark"/>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['kc:project:edit']"
          >编辑
          </el-button>
          <el-button
            size="mini"
            type="text"
            @click="handleTask(scope.row)"
            v-hasPermi="['kc:project:task']"
          >任务
          </el-button>
          <el-button
            size="mini"
            type="text"
            @click="handleDelete(scope.row)"
            v-hasPermi="['kc:project:remove']"
          >删除
          </el-button>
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
    <!-- 添加或编辑我的项目对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="项目名称" prop="projectName">
          <el-input v-model="form.projectName" placeholder="请输入项目名称"/>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" placeholder="请输入内容"/>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" placeholder="请输入备注"/>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
    <!-- 训练任务对话框-->
    <el-dialog :title="trainDialog.title" :visible.sync="trainDialog.open" :fullscreen="true">
      <el-dialog :title="doAddEditDialog.title" :visible.sync="doAddEditDialog.open" append-to-body width="1000px">
        <el-steps :active="active" align-center style="margin-bottom: 20px">
          <el-step title="填写任务信息"></el-step>
          <el-step title="填写训练参数"></el-step>
          <el-step title="完成"></el-step>
        </el-steps>
        <el-form
          ref="trainForm"
          :model="trainData"
          :rules="trainRules"
          label-width="120px"
          style="padding: 10px 20px"
        >
          <div v-if="active === 1">
            <div>
              <el-form-item label="任务名称" prop="taskName">
                <el-input v-model="trainData.taskName" placeholder="请输入任务名称" class="width100"/>
              </el-form-item>
              <el-form-item label="数据集ID" prop="datasetId">
                <el-select placeholder="请选择数据集ID" v-model="trainData.datasetId" class="width100">
                  <el-option
                    v-for="(d,index) in datasetOptions"
                    :key="index"
                    :label="d.datasetName"
                    :value="d.id">
                  </el-option>
                </el-select>
              </el-form-item>
            </div>
          </div>
          <div v-if="active === 2">
            <h3>基本参数</h3>
            <el-row>
              <el-col :span="12">
                <el-form-item label="模型" prop="parameterForm.model">
                  <el-select placeholder="请选择模型" :disabled="isModelDisable" class="width100"
                             v-model="trainData.parameterForm.model">
                    <el-option
                      v-for="(d,index) in dict.type['kc_ai_model_type']"
                      :key="index"
                      :label="d.label"
                      :value="parseInt(d.value)">
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="主干网络" prop="parameterForm.backbone">
                  <el-select placeholder="请选择主干网络" :disabled="isBackboneDisable" class="width100"
                             v-model="trainData.parameterForm.backbone">
                    <el-option
                      v-for="(d,index) in dict.type['kc_ai_backbone_type']"
                      :key="index"
                      :label="d.label"
                      :value="parseInt(d.value)">
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="12">
                <el-form-item label="模型大小" prop="parameterForm.modelSize">
                  <el-select placeholder="请选择模型大小" :disabled="isModelSizeDisable" class="width100"
                             v-model="trainData.parameterForm.modelSize">
                    <el-option
                      v-for="(d,index) in dict.type['kc_ai_model_size_type']"
                      :key="index"
                      :label="d.label"
                      :value="parseInt(d.value)">
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="预训练模型" prop="parameterForm.pretrainModel">
                  <el-select placeholder="请选择预训练模型" :disabled="isPretrainModelDisable" class="width100"
                             v-model="trainData.parameterForm.pretrainModel">
                    <el-option
                      v-for="(d,index) in dict.type['kc_ai_pretrain_model_type']"
                      :key="index"
                      :label="d.label"
                      :value="parseInt(d.value)">
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="12">
                <el-form-item label="模型版本" prop="parameterForm.version">
                  <el-select placeholder="请选择模型版本" :disabled="isModelVersionDisable" class="width100"
                             v-model="trainData.parameterForm.version">
                    <el-option
                      v-for="(d,index) in dict.type['kc_ai_model_version_type']"
                      :key="index"
                      :label="d.label"
                      :value="parseInt(d.value)">
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <h3>模型参数</h3>
            <el-row>
              <el-col :span="12">
                <el-form-item prop="parameterForm.modelPara.imgsize.width">
                  <template slot="label">
                    <span>图片宽度
                       <el-tooltip class="item" effect="dark" content="大于0的整数，单位：px" placement="top">
                          <i class="el-icon-info"></i>
                        </el-tooltip>
                    </span>
                  </template>
                  <el-input-number :min="imgMinWidth" :disabled="isImageHeightDisable" class="width100"
                                   v-model="trainData.parameterForm.modelPara.imgsize.width"></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item prop="parameterForm.modelPara.imgsize.height">
                  <template slot="label">
                    <span>图片高度
                       <el-tooltip class="item" effect="dark" content="大于0的整数，单位：px" placement="top">
                          <i class="el-icon-info"></i>
                        </el-tooltip>
                    </span>
                  </template>
                  <el-input-number :min="imgMinHeight" class="width100"
                                   v-model="trainData.parameterForm.modelPara.imgsize.height"></el-input-number>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="12">
                <el-form-item label="使用GPU" prop="parameterForm.modelPara.useGpu">
                  <el-radio-group v-model="trainData.parameterForm.modelPara.useGpu">
                    <el-radio :label="1">是</el-radio>
                    <el-radio :label="0">否</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
            </el-row>
            <h3>训练参数</h3>
            <el-row>
              <el-col :span="12">
                <el-form-item label="检测类别" prop="parameterForm.trainPara.classes">
                  <el-select placeholder="请选择检测类别" multiple v-if="inType" class="width100"
                             v-model="trainData.parameterForm.trainPara.classes">
                    <el-option
                      v-for="(d,index) in classesOptions"
                      :key="index"
                      :label="d"
                      :value="d">
                    </el-option>
                  </el-select>
                  <el-input v-else placeholder="注:字符串形式,比如 0123456789ABCD"
                            v-model="trainData.parameterForm.trainPara.classes"/>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item prop="parameterForm.trainPara.epochs">
                  <template slot="label">
                    <span>迭代轮数
                       <el-tooltip class="item" effect="dark" content="大于0的整数" placement="top">
                          <i class="el-icon-info"></i>
                        </el-tooltip>
                    </span>
                  </template>
                  <el-input-number :min="1" :step="1" class="width100"
                                   v-model="trainData.parameterForm.trainPara.epochs"></el-input-number>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="12">
                <el-form-item prop="parameterForm.trainPara.lr">
                  <template slot="label">
                    <span>学习率
                       <el-tooltip class="item" effect="dark" content="0-1的小数" placement="top">
                          <i class="el-icon-info"></i>
                        </el-tooltip>
                    </span>
                  </template>
                  <el-input-number :min="0.001" :max="1.00" :step="0.01" v-model="trainData.parameterForm.trainPara.lr"
                                   class="width100"></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item prop="parameterForm.trainPara.batchSize">
                  <template slot="label">
                    <span>批大小
                       <el-tooltip class="item" effect="dark" content="1~64的整数" placement="top">
                          <i class="el-icon-info"></i>
                        </el-tooltip>
                    </span>
                  </template>
                  <el-input-number :min="1" :max="64" v-model="trainData.parameterForm.trainPara.batchSize"
                                   class="width100"></el-input-number>
                </el-form-item>
              </el-col>
            </el-row>
          </div>
          <div v-if="active === 3">
            <div style="text-align: center">
              <i style="font-size: 58px;color: #67C23A" class="el-icon-circle-check"></i>
              <p style="font-size: 16px">任务创建完成</p>
            </div>
          </div>
        </el-form>
        <div class="btn-position">
          <el-button type="primary" v-if="active > 1 && active !== 3" style="margin-top: 12px" @click="preStep">上一步
          </el-button>
          <el-button type="primary" v-if="active < 2" style="margin-top: 12px" @click="nextStep">下一步</el-button>
          <el-button type="primary" v-if="active===2" style="margin-top: 12px" @click="saveTrainForm">保存</el-button>
          <el-button type="primary" v-if="active===3" style="margin-top: 12px" @click="handleGotoTrain">去训练
          </el-button>
          <el-button type="primary" v-if="active===3" style="margin-top: 12px" @click="closeTrainForm">关闭</el-button>
        </div>
      </el-dialog>
      <el-dialog :title="doTrainDialog.title" :visible.sync="doTrainDialog.open" append-to-body width="800px">
        <div
          v-loading="startTrainLoading"
          v-show="trainShow===1"
          element-loading-text="拼命加载中"
          element-loading-background="#ffffff"
          style="width: 100%;height: 120px"
        >
        </div>
        <div v-if="trainShow===2" class="kc-start-train">
          <i class="el-icon-success"></i>
          <span>训练任务已就绪！</span>
          <div class="kc-start-train-btn">
            <el-button type="primary" size="medium" @click="handleStartTrain">开始训练</el-button>
          </div>
        </div>
        <div v-if="trainShow===3">
          <div v-if="wsTrainData">
            <div v-if="wsTrainData.currentStatus===1 && !isStop">
              <div class="kc-group-item">
                <span class="kc-label">总迭代轮数:</span>
                <span class="kc-value">
                  {{ wsTrainData.totalIterations }}
                </span>
              </div>
              <div class="kc-group-item">
                <span class="kc-label">当前迭代轮数:</span>
                <span class="kc-value">
                  {{ wsTrainData.currentIterations }}
                </span>
              </div>
              <div class="kc-group-item">
                <span class="kc-label">训练状态:</span>
                <span class="kc-value">
                   <el-tag :type="trainStatusType[wsTrainData.currentStatus]">
                  {{ trainStatus[wsTrainData.currentStatus] }}
                </el-tag>
                </span>
              </div>
              <div class="kc-group-item">
                <span class="kc-label">训练进度:</span>
                <span style="display:inline-block;width: 60%; margin-left:10px; "><el-progress
                  :percentage="Math.trunc(wsTrainData.trainProgress * 100)"/></span>
              </div>
              <div style="padding: 20px 80px;">
                <el-button v-if="wsTrainData.currentStatus === 1" type="primary" :loading="trainStatusStoping"
                           @click="handleTrainStop">停止训练
                </el-button>
                <!--            <el-button v-if="trainStatus.currentStatus === 0" type="primary" :loading="trainStatusLoading"-->
                <!--                      @click="handleTrainStart">开始训练-->
                <!--            </el-button>-->
              </div>
            </div>
          </div>
        </div>
        <div v-if="trainShow===4">
          <el-result icon="success" title="当前训练任务已完成"
                     subTitle="您可以关闭此窗口，点击导出按钮来导出您训练的模型">
            <template slot="extra">
              <el-button type="primary" size="medium" @click="closeTrain">关闭</el-button>
            </template>
          </el-result>
        </div>
        <div v-if="trainShow===5">
          <el-result icon="warning" title="当前训练任务已停止" subTitle="当前训练已经停止，您可以尝试重新开始训练任务。">
            <template slot="extra">
              <el-button type="primary" size="medium" @click="closeTrain">关闭</el-button>
            </template>
          </el-result>
        </div>
        <div v-if="trainShow===6">
          <el-result icon="error" title="当前训练任务失败"
                     subTitle="当前训练任务执行失败，您可以尝试重新开始训练任务，如果尝试多次仍无法成功，情联系管理员。">
            <template slot="extra">
              <el-button type="primary" size="medium" @click="closeTrain">关闭</el-button>
            </template>
          </el-result>
        </div>

      </el-dialog>
      <el-dialog :title="doVerifyDialog.title" :visible.sync="doVerifyDialog.open" append-to-body width="800px">
        <el-form
          ref="verifyForm"
          :model="verifyForm"
          :rules="verifyFormRules"
          label-width="100px"
        >
          <input ref="inputFile" style="display: none;" type="file" accept=".jpg, .jpeg, .png,.mp4"
                 @change="handleChange" multiple/>
          <el-row>
            <el-col :span="24">
              <el-form-item prop="confindence">

                <span style="display: inline-block;width: 60px" slot="label">置信度
                  <el-tooltip class="item" effect="dark" content="0-1的小数" placement="top">
                    <i class="el-icon-info"></i>
                  </el-tooltip>
                </span>
                <el-input-number :min="0.01" :max="1.00" :step="0.01" v-model="verifyForm.confindence"/>
                <el-button @click="selectFile" style="margin-left: 64px;">
                  <el-icon type="upload"/>
                  选择文件（{{ verifyForm.files.length }}）
                </el-button>
                <el-button type="primary" @click="handleStartVerify" :loading="startVerifyLoading">开始校验</el-button>
              </el-form-item>

              <el-form-item v-if="isFrameIntervalShow" prop="frameInterval">
                <span slot="label" style="display: inline-block;width: 60px">间隔帧数</span>
                <el-input-number :min="1" :max="500" :step="1" v-model="verifyForm.frameInterval"/>
              </el-form-item>

            </el-col>
            <template v-if="testStatus">
              <el-col :span="24" v-if="testStatus.currentStatus === 1">
                <el-form-item label="当前进度">
                  <span style="display:inline-block;width: 60%; margin-left:10px; ">
                    <el-progress :percentage="Math.trunc(testStatus.completeProgress * 100)"/>
                  </span>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="testStatus.currentStatus === 2">
                <el-form-item label="检验结果">
                  <!--                <el-button type="default" @click="previewResult">预览</el-button>-->
                  <el-button type="primary" @click="downloadResult">下载</el-button>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="dataProcessLoading">
                <div
                  style="width: 100%;height: 400px"
                  v-loading="true"
                  element-loading-text="数据处理中..."
                >
                </div>
              </el-col>
              <el-col v-if="isPreviewVideoShow" :span="24">
                <div style="width: 500px; margin: 0 auto">
                  <video style="width: 100%" class="kc-video" :src="videoPreview" autoplay loop muted></video>
                </div>
              </el-col>
              <el-col :span="24" v-if="isPreviewShow">
                <div style="width: 100%;height: 360px; overflow-x: hidden;overflow-y: scroll">
                  <img-preview :data-source="resultPicList" v-if="resultPicList.fileDetails.length>0"></img-preview>
                </div>
              </el-col>
            </template>
          </el-row>
        </el-form>
      </el-dialog>
      <el-row :gutter="10" class="mb8">
        <el-col :span="1.5">
          <el-button
            type="primary"
            plain
            icon="el-icon-plus"
            size="mini"
            @click="handleTrainAdd()"
            v-hasPermi="['kc:train:add']"
          >新增
          </el-button>
        </el-col>
      </el-row>
      <el-table v-loading="trainLoading" :data="trainList">
        <el-table-column label="任务ID" align="center" prop="id"/>
        <el-table-column label="创建日期" align="center" prop="createTime" width="180">
          <template slot-scope="scope">
            <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column label="数据集ID" align="center" prop="datasetId"/>
        <el-table-column label="任务状态" align="center" prop="taskState">
          <template slot-scope="scope">
            <el-tag :type="scope.row.taskState==null?'warning':trainStatusType[scope.row.taskState]">
              {{ scope.row.taskState == null ? '未训练' : trainStatus[scope.row.taskState] }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="任务进度" align="center" prop="taskSchedule">
          <template slot-scope="scope">
            <el-tag effect="plain">{{ scope.row.taskSchedule * 100 }}%</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="任务名称" align="center" prop="taskName"/>
        <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
          <template slot-scope="scope">
            <el-button
              size="mini"
              type="text"
              @click="handleTrainUpdate(scope.row)"
              v-hasPermi="['kc:train:edit']"
            >编辑
            </el-button>
            <el-button
              size="mini"
              type="text"
              @click="handleInnerTrain(scope.row)"
            >训练
            </el-button>
            <el-button
              size="mini"
              type="text"
              @click="handleInnerVerify(scope.row)"
            >校验
            </el-button>
            <el-button
              size="mini"
              type="text"
              @click="handleInnerExport(scope.row)"
            >导出
            </el-button>
            <el-button
              size="mini"
              type="text"
              @click="handleTrainDelete(scope.row)"
              v-hasPermi="['kc:train:remove']"
            >删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <pagination
        v-show="trainTotal>0"
        :total="trainTotal"
        :page.sync="trainQueryParams.pageNum"
        :limit.sync="trainQueryParams.pageSize"
        @pagination="getTrainList"
      />
    </el-dialog>
    <web-socket :url="wsUrl" @recMsg="recMsg" @close="clearData"></web-socket>
    <el-dialog
        title="下载进度"
        :visible.sync="progressShow"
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
import {listProject, getProject, delProject, addProject, updateProject} from "@/api/kc/project";
import {
  listTrain,
  getTrain,
  delTrain,
  addTrain,
  updateTrain,
  startTrain,
  validateTaskName,
  stopTraining
} from "@/api/kc/train";
import WebSocket from "@/views/kc/components/websocket/index"
import {getDataset, getDatasetClasses, listAllDataset, satisfyNeed} from "@/api/kc/dataset";
import ImgPreview from "@/views/kc/components/imgpreview/index.vue";
import {uploadTestPicture} from "@/api/kc/file";
import { downloadTypeBlob, downloadTypeNativeResponse} from "@/utils/request";
import {doPreview, doPreviewVideo} from "@/api/kc/testpicture";

export default {
  dicts: ['kc_ai_model_type', 'kc_ai_backbone_type', 'kc_ai_model_size_type', 'kc_ai_pretrain_model_type', 'kc_ai_model_version_type'],
  components: {
    WebSocket,
    ImgPreview
  },
  name: "Project",
  data() {
    return {
      progressShow:false,
      downloadPercentage:0,
      resultPicList: {
        key: 0,
        fileDetails: []
      },
      dataProcessLoading: false,
      isPreviewShow: false,
      videoPreview: null,
      isPreviewVideoShow: false,
      wsUrl: this.globalConfig.wsUrl + '/' + Date.now(),
      wsTrainData: {
        taskId: "",
        currentStatus: 0,
        trainProgress: 0,
        currentIterations: 0,
        totalIterations: 0,
        modulePath: ""
      },
      testStatus: {},
      isStop: false,
      trainId: '', //选中的训练任务的ID
      //默认第一步
      active: 1,
      trainData: {
        projectId: '',
        taskName: '',
        datasetId: '',
        parameter: '',
        parameterForm: {
          model: 1, //模型类型
          backbone: 'yolov5s-cls', //主干网络
          modelSize: 1, //模型大小
          pretrainModel: 1,
          version: 7,
          modelPara: {
            imgsize: {
              width: 416,
              height: 416
            },
            useGpu: 1,
            superModelPara: {}
          },
          trainPara: {
            classes: [],
            epochs: 100,
            lr: 0.001,
            batchSize: 4,
            superTrainPara: {}
          }
        }
      },
      // 训练任务状态,用于新增初始化，这个默认对象不要有任何赋值操作，它只是为了初始化训练任务表单的参数
      trainDataDefault: {
        projectId: '',
        taskName: '',
        datasetId: '',
        parameter: '',
        parameterForm: {
          model: 1, //模型类型
          backbone: 'yolov5s-cls', //主干网络
          modelSize: 1, //模型大小
          pretrainModel: 1,
          version: 7,
          modelPara: {
            imgsize: {
              width: 416,
              height: 416
            },
            useGpu: 1,
            superModelPara: {}
          },
          trainPara: {
            classes: [],
            epochs: 100,
            lr: 0.001,
            batchSize: 4,
            superTrainPara: {}
          }
        }
      },
      trainStatusStoping: false,
      startTrainLoading: true,
      startVerifyLoading: false,
      trainShow: 1,
      startTrainShow: false,
      trainDialog: {
        title: '',
        open: false,
      },
      // 任务内层对话框控制
      doAddEditDialog: {
        title: '',
        open: false,
      },
      doTrainDialog: {
        title: '',
        open: false
      },
      doVerifyDialog: {
        title: '',
        open: false
      },
      // 训练表格数据
      trainList: [],
      trainStatus: ['就绪', '执行中', '已完成', '失败'],
      trainStatusType: ['info', '', 'success', 'danger'],
      // 遮罩层
      loading: true,
      trainLoading: true,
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
      trainTotal: 0,
      // 我的项目表格数据
      projectList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        projectName: null,
        description: null,
      },
      trainQueryParams: {
        pageNum: 1,
        pageSize: 10,
        projectId: '',
      },
      // 表单参数
      form: {},
      verifyForm: {
        confindence: 0.1,
        files: [],
        frameInterval: 25
      },
      verifyFormRules: {
        confindence: [
          {required: true, message: '必须填写', trigger: 'change'},
        ],
        frameInterval: [
          {required: true, message: '必须填写', trigger: 'change'},
        ]
      },
      isFrameIntervalShow: false,
      isMp4: false,
      // 表单校验
      rules: {
        projectName: [
          {required: true, message: "项目名称不能为空", trigger: "blur"}
        ],
        description: [
          {required: true, message: "描述不能为空", trigger: "blur"}
        ],
        remark: [
          {required: true, message: "备注不能为空", trigger: "blur"}
        ],
      },
      trainRules: {
        taskName: [
          {required: true, message: '请输入任务名称!', trigger: 'change'},
          {validator: this.validateTableField}
        ],
        datasetId: [
          {required: true, message: '请输入数据集ID!', trigger: 'change'},
          {validator: this.validateDataset, trigger: 'manual'}
        ],
        'parameterForm.model': [
          {required: true, message: '必须选择一项', trigger: 'change'}
        ],
        'parameterForm.backbone': [
          {required: true, message: '必须选择一项', trigger: 'change'}
        ],
        'parameterForm.modelSize': [{required: true, message: '必须选择一项', trigger: 'change'}],
        'parameterForm.pretrainModel': [
          {required: true, message: '必须选择一项', trigger: 'change'}
        ],
        'parameterForm.version': [
          {required: true, message: '必须选择一项', trigger: 'change'}
        ],
        'parameterForm.modelPara.imgsize.width': [
          {required: true, message: '必须填写', trigger: 'change'},
        ],
        'parameterForm.modelPara.imgsize.height': [
          {required: true, message: '必须填写', trigger: 'change'},
        ],
        'parameterForm.modelPara.useGpu': [
          {required: true, message: '必须选择一项', trigger: 'change'}
        ],
        'parameterForm.trainPara.classes': [
          {required: true, message: '至少选(填)一项', trigger: 'change'}
        ],
        'parameterForm.trainPara.epochs': [
          {required: true, message: '必须填写', trigger: 'change'},
        ],
        'parameterForm.trainPara.lr': [
          {required: true, type: 'number', message: '必须填写', trigger: 'change'},
        ],
        'parameterForm.trainPara.batchSize': [
          {required: true, type: 'number', message: '必须填写', trigger: 'change'},
        ]
      },
      datasetOptions: [], //数据集下拉框选项
      classesOptions: [], //数据集类别下拉框选项
      //根据不同的任务类型，初始化不同的参数 ----开始
      isModelDisable: false,
      isBackboneDisable: false,
      isModelSizeDisable: false,
      isPretrainModelDisable: false,
      isModelVersionDisable: false,
      isImageHeightDisable: false,
      imgMinWidth: 1,
      imgMinHeight: 1,
      //根据不同的任务类型，初始化不同的参数----结束
      inType: true,
      taskInfo: {//训练任务ID：1.添加或者编辑训练任务表单后，最后的前去训练按钮需要用到 2.点击训练->开始训练时会用到
        id: '',
        taskName: ''
      },
      editTaskId: '', //编辑训练任务时，需要用到的训练任务ID
    };
  },
  created() {
    this.getList();
  },
  watch: {
    isStop: function (newValue, oldVal) {
      if (newValue) {
        this.trainShow = 1
      }
    },
    'wsTrainData.currentStatus': function (newValue, oldVal) {
      // 在这里可以处理属性值变化时的逻辑
      if (newValue === 0) {
        this.trainShow = 1
        return
      }
      if (newValue === 1) {
        this.trainShow = 3
        return
      }
      if (newValue === 2) {
        this.trainShow = 4
        return
      }
      if (newValue === 3 && this.isStop) {
        this.trainShow = 5
        return
      }
      if (newValue === 3 && !this.isStop) {
        this.trainShow = 6
        return
      }
    },
    'testStatus.currentStatus': function (newValue, oldValue) {
      // 在这里可以处理属性值变化时的逻辑
      if (newValue === 2) {
        setTimeout(() => {
          this.$nextTick(() => {
            this.previewResult()
            this.startVerifyLoading = false
          })
        }, 1000)
      }
    },
    'testStatus.completeProgress': function (newValue) {
      if (newValue === 1) {
        this.dataProcessLoading = true
      }
    }
  },
  methods: {
    //从1-7分别对应不同的任务类型
    initParameter1() {
      this.isModelDisable = true
      this.isModelSizeDisable = true
      this.isModelVersionDisable = true
      this.parameterForm.modelPara.imgsize.width = 224
      this.parameterForm.modelPara.imgsize.height = 224
      this.imgMinWidth = 96
      this.imgMinHeight = 96
    },
    initParameter2() {
      this.isBackboneDisable = true
    },
    initParameter3() {
      this.isModelDisable = true
      this.isBackboneDisable = true
      this.isModelSizeDisable = true
      this.isModelVersionDisable = true
    },
    initParameter4() {
      this.isModelDisable = true
      this.isBackboneDisable = true
      this.isModelSizeDisable = true
      this.isModelVersionDisable = true
    },
    initParameter5() {
      this.isModelDisable = true
      this.isBackboneDisable = true
      this.isModelSizeDisable = true
      this.isModelVersionDisable = true
      this.parameterForm.pretrainModel = 1
      this.parameterForm.modelPara.imgsize.width = 168
      this.parameterForm.modelPara.imgsize.height = 48
      this.isImageHeightDisable = true
      this.parameterForm.trainPara.lr = 0.001
      this.inType = false
    },
    initParameter6() {
      this.isModelDisable = true
      this.isBackboneDisable = true
      this.isModelSizeDisable = true
      this.isModelVersionDisable = true
    },
    initParameter7() {
      this.isModelDisable = true
      this.isBackboneDisable = true
      this.isModelSizeDisable = true
      this.isModelVersionDisable = true
    },//从1-7分别对应不同的任务类型
    recMsg(msg) {
      if (msg.hasOwnProperty('type') && msg.type === 'trainStatus' && msg.data.taskId === this.taskInfo.id) {
        console.log(msg)
        this.wsTrainData = msg.data
        if (this.trainStatusLoading) {
          this.trainStatusLoading = this.wsTrainData.currentStatus !== 1
        }
        if (this.trainStatusStoping) {
          this.trainStatusStoping = this.wsTrainData.currentStatus !== 0
        }
        return
      }
      if (msg.hasOwnProperty('type') && msg.type === 'testStatus' && msg.data.taskId === this.taskInfo.id) {
        this.testStatus = msg.data
        //后端算法传过来校验结束时恢复之前状态
        if (this.testStatus.completeProgress === 1) {
          // this.startVerifyBtnVal='开始校验'
          // this.startVerifyLoading=false
        }
        console.log(this.testStatus)
      }
    },
    clearData() {
      console.log('clearData')
    },
    /** 查询我的项目列表 */
    getList() {
      this.loading = true
      listProject(this.queryParams).then(response => {
        this.projectList = response.rows
        this.total = response.total
        this.loading = false
      })
    },
    getTrainList(params) {
      this.trainLoading = true
      listTrain(params).then(response => {
        this.trainList = response.rows
        this.trainTotal = response.total
        this.trainLoading = false
      })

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
        projectName: null,
        description: null,
        otherId: null,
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
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加我的项目";
    },
    /** 编辑按钮操作 */
    handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids
      getProject(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "编辑我的项目";
      });
    },
    /** 点击任务按钮 */
    handleTask(row) {
      this.reset()
      this.trainQueryParams.projectId = row.id
      this.trainDialog.title = row.projectName + ' - 任务'
      this.trainDialog.open = true
      this.getTrainList(this.trainQueryParams);
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateProject(this.form).then(response => {
              this.$modal.msgSuccess("编辑成功");
              this.open = false;
              this.getList();
            });
          } else {
            addProject(this.form).then(response => {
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
      this.$modal.confirm('是否确认删除我的项目编号为"' + ids + '"的数据项？').then(function () {
        return delProject(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {
      });
    },
    /** 删除项目记录 */
    handleTrainDelete(row) {
      const ids = row.id
      this.$modal.confirm('是否确认删除我的项目编号为"' + ids + '"的数据项？').then(function () {
        return delTrain(ids);
      }).then(() => {
        this.getTrainList(this.trainQueryParams);
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {
      });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('kc/project/export', {
        ...this.queryParams
      }, `project_${new Date().getTime()}.xlsx`)
    },
    /** 任务内层对话框 */
    handleTrainUpdate(row) {
      this.active = 1
      this.handleGetDatasetOptions() //获取数据集下拉框数据
      this.doAddEditDialog.title = "编辑"
      let taskId = row.id
      this.editTaskId = taskId
      getTrain(taskId).then((res) => {
        if (res.success) {
          let parameter = JSON.parse(res.data.parameter)
          this.trainData.parameterForm = parameter
          this.trainData.taskName = res.data.taskName
          this.trainData.datasetId = res.data.datasetId
          this.trainData.id = res.data.id
        }
      })
      this.doAddEditDialog.open = true
    },
    /** 训练任务表单初始化，通过深拷贝一个默认对象来实现，这个默认对象不要有任何赋值操作 */
    resetTrainForm() {
      this.active = 1
      // this.trainData = JSON.parse(JSON.stringify(this.trainDataDefault))
      this.resetForm('trainForm')
    },
    /** 添加训练记录 */
    handleTrainAdd() {
      this.resetTrainForm()
      this.handleGetDatasetOptions() //获取数据集下拉框数据
      this.doAddEditDialog.open = true
      this.doAddEditDialog.title = "新增"
    },
    /** 点击表中的训练按钮 */
    handleInnerTrain(row) {
      this.startTrainLoading = true
      this.trainShow = 1
      this.doTrainDialog.open = true
      this.doTrainDialog.title = row.taskName + " - 训练可视化"
      this.trainId = row.id //任务Id添加
      this.taskInfo.id = row.id
      this.taskInfo.taskName = row.taskName
      setTimeout(() => {
        this.startTrainLoading = false
        this.trainShow = 2
      }, 2000)
    },
    handleInnerVerify(row) {
      this.doVerifyDialog.open = true
      this.doVerifyDialog.title = row.taskName + " - 模型校验"
      this.taskInfo.id = row.id
      this.taskInfo.taskName = row.taskName
    },
    /**点击开始校验 */
    handleStartVerify() {
      this.$refs.verifyForm.validate(valid => {
        if (valid) {
          if (this.verifyForm.files.length === 0) {
            this.$message.error('请至少选择一张图片')
            return
          }
          this.submit()
        }
      })
    },
    /** 提交校验信息 */
    submit() {
      let suffix = this.verifyForm.files[0].name.split('.')[1].toLowerCase();

      //提交后禁用开始校验按钮
      this.testStatus = null
      this.isPreviewShow = false
      this.isPreviewVideoShow = false
      this.startVerifyLoading = true
      let formData = new FormData()
      formData.append('taskId', this.taskInfo.id)
      formData.append('confindence', this.verifyForm.confindence)
      if ("mp4" === suffix) {
        this.isMp4 = true
        formData.append("frameInterval", this.verifyForm.frameInterval);
        formData.append("suffix", suffix);
        formData.append('videoFile', this.verifyForm.files[0])
      } else if ("jpg" === suffix || "jpeg" === suffix || "png" === suffix) {
        this.isMp4 = false
        formData.append("suffix", "img")
        Object.values(this.verifyForm.files).forEach((file, index) => {
          formData.append('pictureFiles', file)
        })
        console.log(formData)
      } else {
        this.$message.error('不支持当前上传的文件类型')
        return
      }
      uploadTestPicture(formData).then(res => {
        if (res.success) {
          console.log(res)
        } else {
          this.startVerifyLoading = false
        }
      })

    },
    /** 上传图片 **/
    handleChange(e) {
      this.verifyForm.files = []
      this.resultPicList.fileDetails = []
      this.verifyForm.files = e.target.files
      this.isPreviewShow = false
      this.isPreviewVideoShow = false
      this.testStatus = null
      let suffix = this.verifyForm.files[0].name.split('.')[1].toLowerCase();
      if ("mp4" === suffix) {
        this.isFrameIntervalShow = true
      } else {
        this.isFrameIntervalShow = false
      }
    },
    /** 选择上传图片或者视频 */
    selectFile() {
      this.$refs.inputFile.click()
    },
    /** 下载校验结果 */
    downloadResult() {
      if (this.isMp4) {
        let aLink = document.createElement("a");
        let base64Url = this.removeBase64Prefix(this.videoPreview)
        let blob = this.base64ToBlob(base64Url);
        let evt = document.createEvent("HTMLEvents");
        console.log("点击下载", evt);
        evt.initEvent("click", true, true);
        let fileName = 'result_'+this.taskInfo.id+'.webm'
        aLink.download = fileName;
        aLink.href = URL.createObjectURL(blob);
        aLink.click();
      } else {
        downloadTypeBlob('/kc/download/result', {taskId: this.taskInfo.id}).then((data) => {
          if (!data) {
            this.$message.warning('文件下载失败')
            return
          }
          if (data.type === 'application/json') {
            const enc = new TextDecoder('utf-8')
            data.arrayBuffer().then(buffer => {
              let d = JSON.parse(enc.decode(new Uint8Array(buffer))) || {}
              this.$message.warning(d.message)
            })
          }
          if (data.type === 'application/octet-stream') {
            let url = window.URL.createObjectURL(new Blob([data], {type: 'application/octet-stream'}))
            let link = document.createElement('a')
            link.style.display = 'none'
            link.href = url
            link.setAttribute('download', `result_${this.taskInfo.id}.zip`)
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link) //下载完成移除元素
            window.URL.revokeObjectURL(url) //释放掉blob对象
          }
        })
      }
    },
    base64ToBlob(base64Url) {
      let raw = atob(base64Url);
      let rawLength = raw.length;
      let uInt8Array = new Uint8Array(rawLength);
      for (let i = 0; i < rawLength; ++i) {
        uInt8Array[i] = raw.charCodeAt(i);
      }
      return new Blob([uInt8Array]);
    },
    removeBase64Prefix(base64String) {
      const prefix = "data:video/webm;base64,";
      if (base64String.startsWith(prefix)) {
        return base64String.substring(prefix.length);
      }
      return base64String;
    },
    /** 预览校验结果 */
    previewResult() {
      if (this.isMp4) {
        doPreviewVideo({taskId: this.taskInfo.id}).then((res) => {
          console.log(res)
          if (res.success) {
            this.isPreviewVideoShow = true
            this.videoPreview = res.data
            this.dataProcessLoading = false
            this.$message.success('预览成功')
          }
        }).catch((err) => {
          this.dataProcessLoading = false
          this.$message.error('预览失败')
        })
      } else {
        doPreview({taskId: this.taskInfo.id}).then((res) => {
          if (res.success) {
            this.isPreviewShow = true
            res.data.forEach((item, index) => {
              this.resultPicList.fileDetails.push({imgUrl: item})
            })
            console.log(this.resultPicList)
            this.dataProcessLoading = false
            this.$message.success('预览成功')
          }
        }).catch((err) => {
          this.dataProcessLoading = false
          this.$message.error('预览失败')
        })
      }
    },
    handleInnerExport(row) {
      this.taskInfo.taskName = row.taskName
      this.taskInfo.id = row.id
      downloadTypeNativeResponse('/kc/download/module', {taskId: this.taskInfo.id},(e)=>{
        this.progressShow = true
        this.downloadPercentage = ((e.loaded / e.total) * 100).toFixed(2)
        if (e.loaded === e.total) {
          this.progressShow = false
        }
      }).then((res) => {
        console.log(res)
        if (typeof res.data === "object") {
          this.progressShow = false
          this.$message.warning('文件下载失败')
          return
        }
        if (res.headers['content-type'] === 'application/octet-stream;charset=UTF-8') {
          let url = window.URL.createObjectURL(new Blob([res.data], {type: 'application/octet-stream'}))
          let link = document.createElement('a')
          link.style.display = 'none'
          link.href = url
          const fileName = res.headers['content-disposition']
            .split(';')[1]
            .split('filename=')[1]
          link.setAttribute('download', fileName)
          document.body.appendChild(link)
          link.click()
          document.body.removeChild(link) //下载完成移除元素
          window.URL.revokeObjectURL(url) //释放掉blob对象
        }else {
          this.progressShow = false
          this.$message.warning('文件下载失败!')
        }
      })
    },
    /** 验证表单字段:因为validateField是异步的，改成同步方法方便复用 */
    async validateFieldSync(fieldName) {
      try {
        // 使用 Promise 包装 validateField 操作
        const validateResult = await new Promise((resolve, reject) => {
          this.$refs['trainForm'].validateField(fieldName, (errorMessage) => {
            if (errorMessage) {
              reject(errorMessage); // 验证不通过，传递错误信息
            } else {
              resolve(true); // 验证通过
            }
          });
        });
        console.log(`${fieldName} 验证通过`);
        return validateResult;
      } catch (error) {
        console.log(`${fieldName} 验证未通过: ${error}`);
        return false; // 验证不通过
      }
    },
    /** 填写训练参数下一步 */
    async nextStep() {
      if (this.active === 1) {
        let v1, v2
        v1 = await this.validateFieldSync('taskName');
        v2 = await this.validateFieldSync('datasetId');
        if (v1 && v2) {
          this.active++;
        } else {
          return
        }
        //能走到这里说明验证通过
        getDatasetClasses({datasetId: this.trainData.datasetId}).then(res => { //获取数据集类别下拉框数据
          if (res.success) {
            this.classesOptions = res.data.classes
          }
        })
        let datasetId = this.trainData.datasetId
        getDataset(datasetId).then(res => {
          if (res.success) {
            if (res.data.taskType === '1') {
              this.initParameter1()
              return
            }
            if (res.data.taskType === '2') {
              this.initParameter2()
              return
            }
            if (res.data.taskType === '3') {
              this.initParameter3()
              return
            }
            if (res.data.taskType === '4') {
              this.initParameter4()
              return
            }
            if (res.data.taskType === '5') {
              this.initParameter5()
              return
            }
            if (res.data.taskType === '6') {
              this.initParameter6()
              return
            }
            if (res.data.taskType === '7') {
              this.initParameter7()
            }
          }
        })
        return
      }
      if (this.active++ > 3) this.active = 1
    },
    saveTrainForm() {
      this.$refs['trainForm'].validate((valid) => {
        if (valid) {
          this.trainData.parameter = JSON.stringify(this.trainData.parameterForm)
          this.trainData.projectId = this.trainQueryParams.projectId
          if (this.trainData.id != null) {
            console.log("编辑")
            updateTrain(this.trainData).then(res => {
              if (res.success) {
                this.taskInfo = res.data
                this.$message.success("编辑成功");
                this.getTrainList(this.trainQueryParams);
              }
            })
          } else {
            console.log("新增")
            addTrain(this.trainData).then(res => {
              if (res.success) {
                this.taskInfo = res.data
                this.$message.success("新增成功")
                this.getTrainList(this.trainQueryParams);
              }
            })
          }
          this.nextStep();
        }
      });
    },
    /** 填写训练参数 上一步 */
    preStep() {
      if (this.active === 2) {
        listAllDataset().then(res => {
          console.log(res)
          this.datasetOptions = res.data
        })
        this.active--;
        return
      }
      if (this.active-- < 2) this.active = 1
    },
    /** 点击去训练按钮后的方法 */
    handleGotoTrain() {
      this.closeTrainForm()
      this.handleInnerTrain(this.taskInfo)
    },
    /** 点击关闭按钮:关闭新增和编辑训练任务表单对话框 */
    closeTrainForm() {
      this.doAddEditDialog.open = false
    },
    /** 训练结果中的关闭按钮 */
    closeTrain() {
      this.getTrainList(this.trainQueryParams)
      this.doTrainDialog.open = false
    },
    /** 开始训练 */
    handleStartTrain() {
      this.startTrainLoading = true
      this.trainShow = 1
      this.isStop = false
      startTrain({id: this.taskInfo.id}).then((res) => {
        console.log('开始训练')
        console.log(res)
      })
    },
    /** 停止训练 */
    handleTrainStop() {
      this.isStop = true
      this.startTrainLoading = true
      stopTraining({id: this.taskInfo.id}).then((res) => {
        console.log('停止训练')
        console.log(res)
      })

    },
    /** 获取数据集下拉框数据 */
    handleGetDatasetOptions() {
      listAllDataset().then(res => {
        console.log(res)
        this.datasetOptions = res.data
        // this.datasetOptions = res.rows
      })
    },
    /** 验证训练任务名称是否可用 */
    validateTableField(rule, value, callback) {
      if (!value) {
        callback()
      }
      validateTaskName({taskName: value, taskId: this.editTaskId}).then(res => {
        if (res.success) {
          callback()
        } else {
          callback(res.msg)
        }
      })
    },
    /** 验证数据集是否可用 */
    validateDataset(rule, value, callback) {
      getDatasetClasses({datasetId: value}).then(res => {
        if (res.success) {
          if (res.data.classes.length > 0) {
            satisfyNeed({id: value}).then(res => {
              if (res.data.satisfy) {
                callback()
              } else {
                callback('此数据集不满足训练需求，详情请查看数据集评分')
              }
            })
          } else {
            callback('此数据集不可用，请首先完成标注')
          }
        } else {
          callback('请选择数据集')
        }
      })
    }
  }
}
</script>
<style scoped>
.width100 {
  width: 100%;
}

.width50 {
  width: 50%;
}

.btn-position {
  width: 100%;
  text-align: right;
  padding-right: 20px;
}

.kc-divider.el-divider.el-divider--horizontal .el-divider__text.is-left {
  font-size: 17px;
  padding-bottom: 20px;
}

.el-step__title.is-process {
  font-weight: normal;
}

.el-form-item__label {
  font-weight: normal;
}

.el-form h3 {
  font-weight: bold;
}

.kc-start-train {

  text-align: center;
}

.kc-start-train span {
  font-size: 20px;
  display: inline-block;
  line-height: 30px;
}

.kc-start-train i {
  color: #67c23a;
  font-size: 20px;
  margin-right: 10px;
  line-height: 30px;
}

.kc-start-train-btn {
  margin: 40px 0 30px 0;
}

.kc-question {
  position: absolute;
  left: -17px;
  top: 12px;
}

.kc-label {
  text-align: right;
  width: 100px;
  display: inline-block;
}

.kc-value {
  margin-left: 10px;
  display: inline-block;
}

.kc-group-item {
  padding: 10px 50px 10px 50px;
}
</style>
