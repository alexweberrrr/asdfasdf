"use strict";

exports.__esModule = true;
exports.default = void 0;
var _react = require("react");
var _core = require("@superset-ui/core");
var _chartControls = require("@superset-ui/chart-controls");
/**
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 */

function DefaultSelectRenderer({
  current,
  options,
  onChange
}) {
  return /*#__PURE__*/React.createElement("span", {
    className: "dt-select-page-size form-inline"
  }, (0, _core.t)('Show'), ' ', /*#__PURE__*/React.createElement("select", {
    className: "form-control input-sm",
    value: current,
    onBlur: () => {},
    onChange: e => {
      onChange(Number(e.target.value));
    }
  }, options.map(option => {
    const [size, text] = Array.isArray(option) ? option : [option, option];
    const sizeLabel = size === 0 ? (0, _core.t)('all') : size;
    return /*#__PURE__*/React.createElement("option", {
      "aria-label": (0, _core.t)('Show %s entries', sizeLabel),
      key: size,
      value: size
    }, text);
  })), ' ', (0, _core.t)('entries'));
}
function getOptionValue(x) {
  return Array.isArray(x) ? x[0] : x;
}
var _default = exports.default = /*#__PURE__*/(0, _react.memo)(function SelectPageSize({
  total,
  options: sizeOptions,
  current: currentSize,
  selectRenderer,
  onChange
}) {
  const sizeOptionValues = sizeOptions.map(getOptionValue);
  let options = [...sizeOptions];
  // insert current size to list
  if (currentSize !== undefined && (currentSize !== total || !sizeOptionValues.includes(0)) && !sizeOptionValues.includes(currentSize)) {
    options = [...sizeOptions];
    options.splice(sizeOptionValues.findIndex(x => x > currentSize), 0, (0, _chartControls.formatSelectOptions)([currentSize])[0]);
  }
  const current = currentSize === undefined ? sizeOptionValues[0] : currentSize;
  const SelectRenderer = selectRenderer || DefaultSelectRenderer;
  return /*#__PURE__*/React.createElement(SelectRenderer, {
    current: current,
    options: options,
    onChange: onChange
  });
});