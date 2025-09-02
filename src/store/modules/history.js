
const state = {
  historyLabels: []
};

const mutations = {
  ADD_TO_HISTORY(state, item) {
    // 检查是否已经存在相同的标签，如果存在则不添加
    if (!state.historyLabels.includes(item)) {
      if (state.historyLabels.length < 10) {
        state.historyLabels.push(item);
      } else {
        // 如果数组长度达到了限制，可以选择替换或忽略
        state.historyLabels.shift(); // 删除第一个元素，模拟 FIFO 队列
        state.historyLabels.push(item);
      }

    }
  },
  REMOVE_FROM_HISTORY(state, index) {
    state.historyLabels.splice(index, 1);
  },
  CLEAR_HISTORY(state) {
    state.historyLabels = [];
  }
};

const actions = {
  addToHistory({ commit }, item) {
    commit('ADD_TO_HISTORY', item);
  },
  removeFromHistory({ commit }, index) {
    commit('REMOVE_FROM_HISTORY', index);
  },
  clearHistory({ commit }) {
    commit('CLEAR_HISTORY');
  }
};

const getters = {
  getAllHistoryLabels: state => {
    return state.historyLabels;
  }
};

export default {
  state,
  mutations,
  actions,
  getters
};
