"use strict";

exports.__esModule = true;
exports.default = exports.cachedBuildQuery = void 0;
exports.getQueryMode = getQueryMode;
var _core = require("@superset-ui/core");
var _chartControls = require("@superset-ui/chart-controls");
var _lodash = require("lodash");
var _externalAPIs = require("./DataTable/utils/externalAPIs");
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); } /**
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
 * Infer query mode from form data. If `all_columns` is set, then raw records mode,
 * otherwise defaults to aggregation mode.
 *
 * The same logic is used in `controlPanel` with control values as well.
 */
function getQueryMode(formData) {
  const {
    query_mode: mode
  } = formData;
  if (mode === _core.QueryMode.Aggregate || mode === _core.QueryMode.Raw) {
    return mode;
  }
  const rawColumns = formData == null ? void 0 : formData.all_columns;
  const hasRawColumns = rawColumns && rawColumns.length > 0;
  return hasRawColumns ? _core.QueryMode.Raw : _core.QueryMode.Aggregate;
}
const buildQuery = (formData, options) => {
  const {
    percent_metrics: percentMetrics,
    order_desc: orderDesc = false,
    extra_form_data
  } = formData;
  const queryMode = getQueryMode(formData);
  const sortByMetric = (0, _core.ensureIsArray)(formData.timeseries_limit_metric)[0];
  const time_grain_sqla = (extra_form_data == null ? void 0 : extra_form_data.time_grain_sqla) || formData.time_grain_sqla;
  let formDataCopy = formData;
  // never include time in raw records mode
  if (queryMode === _core.QueryMode.Raw) {
    formDataCopy = _extends({}, formData, {
      include_time: false
    });
  }
  const addComparisonPercentMetrics = (metrics, suffixes) => metrics.reduce((acc, metric) => {
    const newMetrics = suffixes.map(suffix => `${metric}__${suffix}`);
    return acc.concat([metric, ...newMetrics]);
  }, []);
  return (0, _core.buildQueryContext)(formDataCopy, baseQueryObject => {
    var _options$ownState, _options$extras, _options$extras2, _options$hooks2, _metrics2, _formData$extra_form_;
    let {
      metrics,
      orderby = [],
      columns = []
    } = baseQueryObject;
    const {
      extras = {}
    } = baseQueryObject;
    let postProcessing = [];
    const nonCustomNorInheritShifts = (0, _core.ensureIsArray)(formData.time_compare).filter(shift => shift !== 'custom' && shift !== 'inherit');
    const customOrInheritShifts = (0, _core.ensureIsArray)(formData.time_compare).filter(shift => shift === 'custom' || shift === 'inherit');
    let timeOffsets = [];

    // Shifts for non-custom or non inherit time comparison
    if ((0, _chartControls.isTimeComparison)(formData, baseQueryObject) && !(0, _lodash.isEmpty)(nonCustomNorInheritShifts)) {
      timeOffsets = nonCustomNorInheritShifts;
    }

    // Shifts for custom or inherit time comparison
    if ((0, _chartControls.isTimeComparison)(formData, baseQueryObject) && !(0, _lodash.isEmpty)(customOrInheritShifts)) {
      if (customOrInheritShifts.includes('custom')) {
        timeOffsets = timeOffsets.concat([formData.start_date_offset]);
      }
      if (customOrInheritShifts.includes('inherit')) {
        timeOffsets = timeOffsets.concat(['inherit']);
      }
    }
    let temporalColumnAdded = false;
    let temporalColumn = null;
    if (queryMode === _core.QueryMode.Aggregate) {
      var _metrics;
      metrics = metrics || [];
      // override orderby with timeseries metric when in aggregation mode
      if (sortByMetric) {
        orderby = [[sortByMetric, !orderDesc]];
      } else if (((_metrics = metrics) == null ? void 0 : _metrics.length) > 0) {
        // default to ordering by first metric in descending order
        // when no "sort by" metric is set (regardless if "SORT DESC" is set to true)
        orderby = [[metrics[0], false]];
      }
      // add postprocessing for percent metrics only when in aggregation mode
      if (percentMetrics && percentMetrics.length > 0) {
        const percentMetricsLabelsWithTimeComparison = (0, _chartControls.isTimeComparison)(formData, baseQueryObject) ? addComparisonPercentMetrics(percentMetrics.map(_core.getMetricLabel), timeOffsets) : percentMetrics.map(_core.getMetricLabel);
        const percentMetricLabels = (0, _core.removeDuplicates)(percentMetricsLabelsWithTimeComparison);
        metrics = (0, _core.removeDuplicates)(metrics.concat(percentMetrics), _core.getMetricLabel);
        postProcessing = [{
          operation: 'contribution',
          options: {
            columns: percentMetricLabels,
            rename_columns: percentMetricLabels.map(x => `%${x}`)
          }
        }];
      }
      // Add the operator for the time comparison if some is selected
      if (!(0, _lodash.isEmpty)(timeOffsets)) {
        postProcessing.push((0, _chartControls.timeCompareOperator)(formData, baseQueryObject));
      }
      const temporalColumnsLookup = formData == null ? void 0 : formData.temporal_columns_lookup;
      // Filter out the column if needed and prepare the temporal column object

      columns = columns.filter(col => {
        const shouldBeAdded = (0, _core.isPhysicalColumn)(col) && time_grain_sqla && (temporalColumnsLookup == null ? void 0 : temporalColumnsLookup[col]);
        if (shouldBeAdded && !temporalColumnAdded) {
          temporalColumn = {
            timeGrain: time_grain_sqla,
            columnType: 'BASE_AXIS',
            sqlExpression: col,
            label: col,
            expressionType: 'SQL'
          };
          temporalColumnAdded = true;
          return false; // Do not include this in the output; it's added separately
        }
        return true;
      });

      // So we ensure the temporal column is added first
      if (temporalColumn) {
        columns = [temporalColumn, ...columns];
      }
    }
    const moreProps = {};
    const ownState = (_options$ownState = options == null ? void 0 : options.ownState) != null ? _options$ownState : {};
    if (formDataCopy.server_pagination) {
      var _ownState$pageSize, _ownState$currentPage, _ownState$pageSize2;
      moreProps.row_limit = (_ownState$pageSize = ownState.pageSize) != null ? _ownState$pageSize : formDataCopy.server_page_length;
      moreProps.row_offset = ((_ownState$currentPage = ownState.currentPage) != null ? _ownState$currentPage : 0) * ((_ownState$pageSize2 = ownState.pageSize) != null ? _ownState$pageSize2 : 0);
    }
    let queryObject = _extends({}, baseQueryObject, {
      columns,
      extras,
      orderby,
      metrics,
      post_processing: postProcessing,
      time_offsets: timeOffsets
    }, moreProps);
    if (formData.server_pagination && options != null && (_options$extras = options.extras) != null && (_options$extras = _options$extras.cachedChanges) != null && _options$extras[formData.slice_id] && JSON.stringify(options == null || (_options$extras2 = options.extras) == null || (_options$extras2 = _options$extras2.cachedChanges) == null ? void 0 : _options$extras2[formData.slice_id]) !== JSON.stringify(queryObject.filters)) {
      var _options$hooks, _queryObject$row_limi;
      queryObject = _extends({}, queryObject, {
        row_offset: 0
      });
      (0, _externalAPIs.updateExternalFormData)(options == null || (_options$hooks = options.hooks) == null ? void 0 : _options$hooks.setDataMask, 0, (_queryObject$row_limi = queryObject.row_limit) != null ? _queryObject$row_limi : 0);
    }
    // Because we use same buildQuery for all table on the page we need split them by id
    options == null || (_options$hooks2 = options.hooks) == null || _options$hooks2.setCachedChanges({
      [formData.slice_id]: queryObject.filters
    });
    const extraQueries = [];
    if ((_metrics2 = metrics) != null && _metrics2.length && formData.show_totals && queryMode === _core.QueryMode.Aggregate) {
      extraQueries.push(_extends({}, queryObject, {
        columns: [],
        row_limit: 0,
        row_offset: 0,
        post_processing: [],
        order_desc: undefined,
        // we don't need orderby stuff here,
        orderby: undefined // because this query will be used for get total aggregation.
      }));
    }
    const interactiveGroupBy = (_formData$extra_form_ = formData.extra_form_data) == null ? void 0 : _formData$extra_form_.interactive_groupby;
    if (interactiveGroupBy && queryObject.columns) {
      queryObject.columns = [...new Set([...queryObject.columns, ...interactiveGroupBy])];
    }
    if (formData.server_pagination) {
      return [_extends({}, queryObject), _extends({}, queryObject, {
        time_offsets: [],
        row_limit: 0,
        row_offset: 0,
        post_processing: [],
        is_rowcount: true
      }), ...extraQueries];
    }
    return [queryObject, ...extraQueries];
  });
};

// Use this closure to cache changing of external filters, if we have server pagination we need reset page to 0, after
// external filter changed
const cachedBuildQuery = () => {
  let cachedChanges = {};
  const setCachedChanges = newChanges => {
    cachedChanges = _extends({}, cachedChanges, newChanges);
  };
  return (formData, options) => {
    var _options$ownState2;
    return buildQuery(_extends({}, formData), {
      extras: {
        cachedChanges
      },
      ownState: (_options$ownState2 = options == null ? void 0 : options.ownState) != null ? _options$ownState2 : {},
      hooks: _extends({}, options == null ? void 0 : options.hooks, {
        setDataMask: () => {},
        setCachedChanges
      })
    });
  };
};
exports.cachedBuildQuery = cachedBuildQuery;
var _default = exports.default = cachedBuildQuery();