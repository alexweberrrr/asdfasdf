"use strict";

exports.__esModule = true;
exports.formatColumnValue = formatColumnValue;
var _core = require("@superset-ui/core");
var _DateWithFormatter = _interopRequireDefault(require("./DateWithFormatter"));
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

/**
 * Format text for cell value.
 */
function formatValue(formatter, value) {
  // render undefined as empty string
  if (value === undefined) {
    return [false, ''];
  }
  // render null as `N/A`
  if (value === null ||
  // null values in temporal columns are wrapped in a Date object, so make sure we
  // handle them here too
  value instanceof _DateWithFormatter.default && value.input === null) {
    return [false, 'N/A'];
  }
  if (formatter) {
    return [false, formatter(value)];
  }
  if (typeof value === 'string') {
    return (0, _core.isProbablyHTML)(value) ? [true, (0, _core.sanitizeHtml)(value)] : [false, value];
  }
  return [false, value.toString()];
}
function formatColumnValue(column, value) {
  const {
    dataType,
    formatter,
    config = {}
  } = column;
  const isNumber = dataType === _core.GenericDataType.Numeric;
  const smallNumberFormatter = config.d3SmallNumberFormat === undefined ? formatter : config.currencyFormat ? new _core.CurrencyFormatter({
    d3Format: config.d3SmallNumberFormat,
    currency: config.currencyFormat
  }) : (0, _core.getNumberFormatter)(config.d3SmallNumberFormat);
  return formatValue(isNumber && typeof value === 'number' && Math.abs(value) < 1 ? smallNumberFormatter : formatter, value);
}