// props-util.js

/**
 * 获取合并后的 class 名称
 * @param {Object} vm Vue 实例
 * @returns {Object} 合并后的 class 名称
 */
export function getClass(vm) {
  const { classList } = vm.$props;
  if (!classList) {
    return {};
  }

  const cls = {};
  classList.split(' ').forEach((className) => {
    cls[className] = true;
  });

  return cls;
}

/**
 * 获取合并后的样式
 * @param {Object} vm Vue 实例
 * @returns {Object} 合并后的样式
 */
export function getStyle(vm) {
  const { style } = vm.$props;
  if (!style) {
    return {};
  }

  return typeof style === 'string' ? JSON.parse(style) : style;
}
