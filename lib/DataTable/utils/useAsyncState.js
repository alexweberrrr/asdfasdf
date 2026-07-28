"use strict";

exports.__esModule = true;
exports.default = useAsyncState;
var _react = require("react");
var _reactTable = require("react-table");
require("regenerator-runtime/runtime");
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

// useAsyncDebounce in dist build of `react-table` requires regeneratorRuntime

/**
 * Hook useState to allow always return latest initialValue
 */
function useAsyncState(initialValue, callback, wait = 200) {
  const [value, setValue] = (0, _react.useState)(initialValue);
  const valueRef = (0, _react.useRef)(initialValue);
  const onChange = (0, _reactTable.useAsyncDebounce)(callback, wait);

  // sync updated initialValue
  if (valueRef.current !== initialValue) {
    valueRef.current = initialValue;
    if (value !== initialValue) {
      setValue(initialValue);
    }
  }
  const setBoth = newValue => {
    setValue(newValue);
    onChange(newValue);
  };
  return [value, setBoth];
}