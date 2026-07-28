"use strict";

exports.__esModule = true;
exports.default = void 0;
var _react = require("react");
var _useAsyncState = _interopRequireDefault(require("../utils/useAsyncState"));
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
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

function DefaultSearchInput({
  count,
  value,
  onChange
}) {
  return /*#__PURE__*/React.createElement("span", {
    className: "dt-global-filter"
  }, "Search", ' ', /*#__PURE__*/React.createElement("input", {
    className: "form-control input-sm",
    placeholder: `${count} records...`,
    value: value,
    onChange: onChange
  }));
}
var _default = exports.default = (0, _react.memo)(function GlobalFilter({
  preGlobalFilteredRows,
  filterValue = '',
  searchInput,
  setGlobalFilter
}) {
  const count = preGlobalFilteredRows.length;
  const [value, setValue] = (0, _useAsyncState.default)(filterValue, newValue => {
    setGlobalFilter(newValue || undefined);
  }, 200);
  const SearchInput = searchInput || DefaultSearchInput;
  return /*#__PURE__*/React.createElement(SearchInput, {
    count: count,
    value: value,
    onChange: e => {
      const target = e.target;
      e.preventDefault();
      setValue(target.value);
    }
  });
});