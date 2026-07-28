"use strict";

exports.__esModule = true;
var _exportNames = {
  __hack__: true
};
exports.default = exports.__hack__ = void 0;
var _core = require("@superset-ui/core");
var _transformProps = _interopRequireDefault(require("./transformProps"));
var _thumbnail = _interopRequireDefault(require("./images/thumbnail.png"));
var _Table = _interopRequireDefault(require("./images/Table.jpg"));
var _Table2 = _interopRequireDefault(require("./images/Table2.jpg"));
var _Table3 = _interopRequireDefault(require("./images/Table3.jpg"));
var _controlPanel = _interopRequireDefault(require("./controlPanel"));
var _buildQuery = _interopRequireDefault(require("./buildQuery"));
var _types = _interopRequireWildcard(require("./types"));
exports.__hack__ = _types.default;
Object.keys(_types).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (Object.prototype.hasOwnProperty.call(_exportNames, key)) return;
  if (key in exports && exports[key] === _types[key]) return;
  exports[key] = _types[key];
});
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
function _getRequireWildcardCache(e) { if ("function" != typeof WeakMap) return null; var r = new WeakMap(), t = new WeakMap(); return (_getRequireWildcardCache = function (e) { return e ? t : r; })(e); }
function _interopRequireWildcard(e, r) { if (!r && e && e.__esModule) return e; if (null === e || "object" != typeof e && "function" != typeof e) return { default: e }; var t = _getRequireWildcardCache(r); if (t && t.has(e)) return t.get(e); var n = { __proto__: null }, a = Object.defineProperty && Object.getOwnPropertyDescriptor; for (var u in e) if ("default" !== u && {}.hasOwnProperty.call(e, u)) { var i = a ? Object.getOwnPropertyDescriptor(e, u) : null; i && (i.get || i.set) ? Object.defineProperty(n, u, i) : n[u] = e[u]; } return n.default = e, t && t.set(e, n), n; } /**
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
 */ // must export something for the module to be exist in dev mode
const metadata = new _core.ChartMetadata({
  behaviors: [_core.Behavior.InteractiveChart, _core.Behavior.DrillToDetail, _core.Behavior.DrillBy],
  category: (0, _core.t)('Table'),
  canBeAnnotationTypes: ['EVENT', 'INTERVAL'],
  description: (0, _core.t)('Classic row-by-column spreadsheet like view of a dataset. Use tables to showcase a view into the underlying data or to show aggregated metrics.'),
  exampleGallery: [{
    url: _Table.default
  }, {
    url: _Table2.default
  }, {
    url: _Table3.default
  }],
  name: (0, _core.t)('Table'),
  tags: [(0, _core.t)('Additive'), (0, _core.t)('Business'), (0, _core.t)('Pattern'), (0, _core.t)('Featured'), (0, _core.t)('Report'), (0, _core.t)('Sequential'), (0, _core.t)('Tabular')],
  thumbnail: _thumbnail.default
});
class DrillDownTablePlugin extends _core.ChartPlugin {
  constructor() {
    super({
      loadChart: () => Promise.resolve().then(() => _interopRequireWildcard(require('./SupersetPluginChartDrillDownTable'))),
      metadata,
      transformProps: _transformProps.default,
      controlPanel: _controlPanel.default,
      buildQuery: _buildQuery.default
    });
  }
}
exports.default = DrillDownTablePlugin;