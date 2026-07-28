"use strict";

exports.__esModule = true;
exports.default = void 0;
var _memoizeOne = _interopRequireDefault(require("memoize-one"));
var _core = require("@superset-ui/core");
var _chartControls = require("@superset-ui/chart-controls");
var _lodash = require("lodash");
var _isEqualColumns = _interopRequireDefault(require("./utils/isEqualColumns"));
var _DateWithFormatter = _interopRequireDefault(require("./utils/DateWithFormatter"));
var _types = require("./types");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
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
const {
  PERCENT_3_POINT
} = _core.NumberFormats;
const {
  DATABASE_DATETIME
} = _core.TimeFormats;
function isNumeric(key, data = []) {
  return data.every(x => x[key] === null || x[key] === undefined || typeof x[key] === 'number');
}
const processDataRecords = (0, _memoizeOne.default)(function processDataRecords(data, columns) {
  if (!(data != null && data[0])) {
    return data || [];
  }
  const timeColumns = columns.filter(column => column.dataType === _core.GenericDataType.Temporal);
  if (timeColumns.length > 0) {
    return data.map(x => {
      const datum = _extends({}, x);
      timeColumns.forEach(({
        key,
        formatter
      }) => {
        // Convert datetime with a custom date class so we can use `String(...)`
        // formatted value for global search, and `date.getTime()` for sorting.
        datum[key] = new _DateWithFormatter.default(x[key], {
          formatter: formatter
        });
      });
      return datum;
    });
  }
  return data;
});
const calculateDifferences = (originalValue, comparisonValue) => {
  const valueDifference = originalValue - comparisonValue;
  let percentDifferenceNum;
  if (!originalValue && !comparisonValue) {
    percentDifferenceNum = 0;
  } else if (!originalValue || !comparisonValue) {
    percentDifferenceNum = originalValue ? 1 : -1;
  } else {
    percentDifferenceNum = (originalValue - comparisonValue) / Math.abs(comparisonValue);
  }
  return {
    valueDifference,
    percentDifferenceNum
  };
};
const processComparisonTotals = (comparisonSuffix, totals) => {
  if (!totals) {
    return totals;
  }
  const transformedTotals = {};
  totals.map(totalRecord => Object.keys(totalRecord).forEach(key => {
    if (totalRecord[key] !== undefined && !key.includes(comparisonSuffix)) {
      var _transformedTotals, _totalRecord$key, _transformedTotals2, _totalRecord;
      transformedTotals[`Main ${key}`] = parseInt(((_transformedTotals = transformedTotals[`Main ${key}`]) == null ? void 0 : _transformedTotals.toString()) || '0', 10) + parseInt(((_totalRecord$key = totalRecord[key]) == null ? void 0 : _totalRecord$key.toString()) || '0', 10);
      transformedTotals[`# ${key}`] = parseInt(((_transformedTotals2 = transformedTotals[`# ${key}`]) == null ? void 0 : _transformedTotals2.toString()) || '0', 10) + parseInt(((_totalRecord = totalRecord[`${key}__${comparisonSuffix}`]) == null ? void 0 : _totalRecord.toString()) || '0', 10);
      const {
        valueDifference,
        percentDifferenceNum
      } = calculateDifferences(transformedTotals[`Main ${key}`], transformedTotals[`# ${key}`]);
      transformedTotals[`△ ${key}`] = valueDifference;
      transformedTotals[`% ${key}`] = percentDifferenceNum;
    }
  }));
  return transformedTotals;
};
const processComparisonDataRecords = (0, _memoizeOne.default)(function processComparisonDataRecords(originalData, originalColumns, comparisonSuffix) {
  // Transform data
  return originalData == null ? void 0 : originalData.map(originalItem => {
    const transformedItem = {};
    originalColumns.forEach(origCol => {
      if ((origCol.isMetric || origCol.isPercentMetric) && !origCol.key.includes(comparisonSuffix) && origCol.isNumeric) {
        const originalValue = originalItem[origCol.key] || 0;
        const comparisonValue = origCol.isMetric ? (originalItem == null ? void 0 : originalItem[`${origCol.key}__${comparisonSuffix}`]) || 0 : originalItem[`%${origCol.key.slice(1)}__${comparisonSuffix}`] || 0;
        const {
          valueDifference,
          percentDifferenceNum
        } = calculateDifferences(originalValue, comparisonValue);
        transformedItem[`Main ${origCol.key}`] = originalValue;
        transformedItem[`# ${origCol.key}`] = comparisonValue;
        transformedItem[`△ ${origCol.key}`] = valueDifference;
        transformedItem[`% ${origCol.key}`] = percentDifferenceNum;
      }
    });
    Object.keys(originalItem).forEach(key => {
      const isMetricOrPercentMetric = originalColumns.some(col => col.key === key && (col.isMetric || col.isPercentMetric));
      if (!isMetricOrPercentMetric) {
        transformedItem[key] = originalItem[key];
      }
    });
    return transformedItem;
  });
});
const processColumns = (0, _memoizeOne.default)(function processColumns(props) {
  const {
    datasource: {
      columnFormats,
      currencyFormats,
      verboseMap
    },
    rawFormData: {
      table_timestamp_format: tableTimestampFormat,
      metrics: metrics_,
      percent_metrics: percentMetrics_,
      column_config: columnConfig = {}
    },
    queriesData
  } = props;
  const granularity = (0, _core.extractTimegrain)(props.rawFormData);
  const {
    data: records,
    colnames,
    coltypes
  } = queriesData[0] || {};
  // convert `metrics` and `percentMetrics` to the key names in `data.records`
  const metrics = (metrics_ != null ? metrics_ : []).map(_core.getMetricLabel);
  const rawPercentMetrics = (percentMetrics_ != null ? percentMetrics_ : []).map(_core.getMetricLabel);
  // column names for percent metrics always starts with a '%' sign.
  const percentMetrics = rawPercentMetrics.map(x => `%${x}`);
  const metricsSet = new Set(metrics);
  const percentMetricsSet = new Set(percentMetrics);
  const rawPercentMetricsSet = new Set(rawPercentMetrics);
  const columns = (colnames || []).filter(key =>
  // if a metric was only added to percent_metrics, they should not show up in the table.
  !(rawPercentMetricsSet.has(key) && !metricsSet.has(key))).map((key, i) => {
    var _config$currencyForma;
    const dataType = coltypes[i];
    const config = columnConfig[key] || {};
    // for the purpose of presentation, only numeric values are treated as metrics
    // because users can also add things like `MAX(str_col)` as a metric.
    const isMetric = metricsSet.has(key) && isNumeric(key, records);
    const isPercentMetric = percentMetricsSet.has(key);
    const label = isPercentMetric && verboseMap != null && verboseMap.hasOwnProperty(key.replace('%', '')) ? `%${verboseMap[key.replace('%', '')]}` : (verboseMap == null ? void 0 : verboseMap[key]) || key;
    const isTime = dataType === _core.GenericDataType.Temporal;
    const isNumber = dataType === _core.GenericDataType.Numeric;
    const savedFormat = columnFormats == null ? void 0 : columnFormats[key];
    const savedCurrency = currencyFormats == null ? void 0 : currencyFormats[key];
    const numberFormat = config.d3NumberFormat || savedFormat;
    const currency = (_config$currencyForma = config.currencyFormat) != null && _config$currencyForma.symbol ? config.currencyFormat : savedCurrency;
    let formatter;
    if (isTime || config.d3TimeFormat) {
      // string types may also apply d3-time format
      // pick adhoc format first, fallback to column level formats defined in
      // datasource
      const customFormat = config.d3TimeFormat || savedFormat;
      const timeFormat = customFormat || tableTimestampFormat;
      // When format is "Adaptive Formatting" (smart_date)
      if (timeFormat === _core.SMART_DATE_ID) {
        if (granularity) {
          // time column use formats based on granularity
          formatter = (0, _core.getTimeFormatterForGranularity)(granularity);
        } else if (customFormat) {
          // other columns respect the column-specific format
          formatter = (0, _core.getTimeFormatter)(customFormat);
        } else if (isNumeric(key, records)) {
          // if column is numeric values, it is considered a timestamp64
          formatter = (0, _core.getTimeFormatter)(DATABASE_DATETIME);
        } else {
          // if no column-specific format, print cell as is
          formatter = String;
        }
      } else if (timeFormat) {
        formatter = (0, _core.getTimeFormatter)(timeFormat);
      }
    } else if (isPercentMetric) {
      // percent metrics have a default format
      formatter = (0, _core.getNumberFormatter)(numberFormat || PERCENT_3_POINT);
    } else if (isMetric || isNumber && (numberFormat || currency)) {
      formatter = currency ? new _core.CurrencyFormatter({
        d3Format: numberFormat,
        currency
      }) : (0, _core.getNumberFormatter)(numberFormat);
    }
    return {
      key,
      label,
      dataType,
      isNumeric: dataType === _core.GenericDataType.Numeric,
      isMetric,
      isPercentMetric,
      formatter,
      config
    };
  });
  return [metrics, percentMetrics, columns];
}, _isEqualColumns.default);
const getComparisonColConfig = (label, parentColKey, columnConfig) => {
  const comparisonKey = `${label} ${parentColKey}`;
  const comparisonColConfig = columnConfig[comparisonKey] || {};
  return comparisonColConfig;
};
const getComparisonColFormatter = (label, parentCol, columnConfig, savedFormat, savedCurrency) => {
  var _currentColConfig$cur, _parentCol$config;
  const currentColConfig = getComparisonColConfig(label, parentCol.key, columnConfig);
  const hasCurrency = (_currentColConfig$cur = currentColConfig.currencyFormat) == null ? void 0 : _currentColConfig$cur.symbol;
  const currentColNumberFormat =
  // fallback to parent's number format if not set
  currentColConfig.d3NumberFormat || ((_parentCol$config = parentCol.config) == null ? void 0 : _parentCol$config.d3NumberFormat);
  let {
    formatter
  } = parentCol;
  if (label === '%') {
    formatter = (0, _core.getNumberFormatter)(currentColNumberFormat || PERCENT_3_POINT);
  } else if (currentColNumberFormat || hasCurrency) {
    const currency = currentColConfig.currencyFormat || savedCurrency;
    const numberFormat = currentColNumberFormat || savedFormat;
    formatter = currency ? new _core.CurrencyFormatter({
      d3Format: numberFormat,
      currency
    }) : (0, _core.getNumberFormatter)(numberFormat);
  }
  return formatter;
};
const processComparisonColumns = (columns, props, comparisonSuffix) => columns.map(col => {
  const {
    datasource: {
      columnFormats,
      currencyFormats
    },
    rawFormData: {
      column_config: columnConfig = {}
    }
  } = props;
  const savedFormat = columnFormats == null ? void 0 : columnFormats[col.key];
  const savedCurrency = currencyFormats == null ? void 0 : currencyFormats[col.key];
  const originalLabel = col.label;
  if ((col.isMetric || col.isPercentMetric) && !col.key.includes(comparisonSuffix) && col.isNumeric) {
    return [_extends({}, col, {
      originalLabel,
      label: (0, _core.t)('Main'),
      key: `${(0, _core.t)('Main')} ${col.key}`,
      config: getComparisonColConfig((0, _core.t)('Main'), col.key, columnConfig),
      formatter: getComparisonColFormatter((0, _core.t)('Main'), col, columnConfig, savedFormat, savedCurrency)
    }), _extends({}, col, {
      originalLabel,
      label: `#`,
      key: `# ${col.key}`,
      config: getComparisonColConfig(`#`, col.key, columnConfig),
      formatter: getComparisonColFormatter(`#`, col, columnConfig, savedFormat, savedCurrency)
    }), _extends({}, col, {
      originalLabel,
      label: `△`,
      key: `△ ${col.key}`,
      config: getComparisonColConfig(`△`, col.key, columnConfig),
      formatter: getComparisonColFormatter(`△`, col, columnConfig, savedFormat, savedCurrency)
    }), _extends({}, col, {
      originalLabel,
      label: `%`,
      key: `% ${col.key}`,
      config: getComparisonColConfig(`%`, col.key, columnConfig),
      formatter: getComparisonColFormatter(`%`, col, columnConfig, savedFormat, savedCurrency)
    })];
  }
  if (!col.isMetric && !col.isPercentMetric && !col.key.includes(comparisonSuffix)) {
    return [col];
  }
  return [];
}).flat();

/**
 * Automatically set page size based on number of cells.
 */
const getPageSize = (pageSize, numRecords, numColumns) => {
  if (typeof pageSize === 'number') {
    // NaN is also has typeof === 'number'
    return pageSize || 0;
  }
  if (typeof pageSize === 'string') {
    return Number(pageSize) || 0;
  }
  // when pageSize not set, automatically add pagination if too many records
  return numRecords * numColumns > 5000 ? 200 : 0;
};
const defaultServerPaginationData = {};
const defaultColorFormatters = [];
const transformProps = chartProps => {
  var _baseQuery2, _baseQuery3, _totalQuery, _totalQuery2, _baseQuery4, _getColorFormatters, _baseQuery5, _chartProps$rawFormDa;
  const {
    height,
    width,
    rawFormData: formData,
    queriesData = [],
    filterState,
    ownState: serverPaginationData,
    hooks: {
      onAddFilter: onChangeFilter,
      setDataMask = () => {},
      onContextMenu
    },
    emitCrossFilters
  } = chartProps;
  const {
    align_pn: alignPositiveNegative = true,
    color_pn: colorPositiveNegative = true,
    show_cell_bars: showCellBars = true,
    include_search: includeSearch = false,
    page_length: pageLength,
    server_pagination: serverPagination = false,
    server_page_length: serverPageLength = 10,
    order_desc: sortDesc = false,
    query_mode: queryMode,
    show_totals: showTotals,
    conditional_formatting: conditionalFormatting,
    allow_rearrange_columns: allowRearrangeColumns,
    allow_render_html: allowRenderHtml,
    time_compare,
    comparison_color_enabled: comparisonColorEnabled = false,
    comparison_color_scheme: comparisonColorScheme = _types.ColorSchemeEnum.Green,
    comparison_type
  } = formData;
  const isUsingTimeComparison = !(0, _lodash.isEmpty)(time_compare) && queryMode === _core.QueryMode.Aggregate && comparison_type === _core.ComparisonType.Values;
  const calculateBasicStyle = (percentDifferenceNum, colorOption) => {
    if (percentDifferenceNum === 0) {
      return {
        arrow: '',
        arrowColor: '',
        // eslint-disable-next-line theme-colors/no-literal-colors
        backgroundColor: 'rgba(0,0,0,0.2)'
      };
    }
    const isPositive = percentDifferenceNum > 0;
    const arrow = isPositive ? '↑' : '↓';
    const arrowColor = colorOption === _types.ColorSchemeEnum.Green ? isPositive ? _types.ColorSchemeEnum.Green : _types.ColorSchemeEnum.Red : isPositive ? _types.ColorSchemeEnum.Red : _types.ColorSchemeEnum.Green;
    const backgroundColor = colorOption === _types.ColorSchemeEnum.Green ? `rgba(${isPositive ? '0,150,0' : '150,0,0'},0.2)` : `rgba(${isPositive ? '150,0,0' : '0,150,0'},0.2)`;
    return {
      arrow,
      arrowColor,
      backgroundColor
    };
  };
  const getBasicColorFormatter = (0, _memoizeOne.default)(function getBasicColorFormatter(originalData, originalColumns, selectedColumns) {
    // Transform data
    const relevantColumns = selectedColumns ? originalColumns.filter(col => selectedColumns.some(scol => {
      var _scol$column;
      return scol == null || (_scol$column = scol.column) == null ? void 0 : _scol$column.includes(col.key);
    })) : originalColumns;
    return originalData == null ? void 0 : originalData.map(originalItem => {
      const item = {};
      relevantColumns.forEach(origCol => {
        if ((origCol.isMetric || origCol.isPercentMetric) && !origCol.key.includes((0, _core.ensureIsArray)(timeOffsets)[0]) && origCol.isNumeric) {
          const originalValue = originalItem[origCol.key] || 0;
          const comparisonValue = origCol.isMetric ? (originalItem == null ? void 0 : originalItem[`${origCol.key}__${(0, _core.ensureIsArray)(timeOffsets)[0]}`]) || 0 : originalItem[`%${origCol.key.slice(1)}__${(0, _core.ensureIsArray)(timeOffsets)[0]}`] || 0;
          const {
            percentDifferenceNum
          } = calculateDifferences(originalValue, comparisonValue);
          if (selectedColumns) {
            selectedColumns.forEach(col => {
              var _col$column;
              if (col != null && (_col$column = col.column) != null && _col$column.includes(origCol.key)) {
                const {
                  arrow,
                  arrowColor,
                  backgroundColor
                } = calculateBasicStyle(percentDifferenceNum, col.colorScheme || comparisonColorScheme);
                item[col.column] = {
                  mainArrow: arrow,
                  arrowColor,
                  backgroundColor
                };
              }
            });
          } else {
            const {
              arrow,
              arrowColor,
              backgroundColor
            } = calculateBasicStyle(percentDifferenceNum, comparisonColorScheme);
            item[`${origCol.key}`] = {
              mainArrow: arrow,
              arrowColor,
              backgroundColor
            };
          }
        }
      });
      return item;
    });
  });
  const getBasicColorFormatterForColumn = (originalData, originalColumns, conditionalFormatting) => {
    const selectedColumns = conditionalFormatting == null ? void 0 : conditionalFormatting.filter(config => config.column && (config.colorScheme === _types.ColorSchemeEnum.Green || config.colorScheme === _types.ColorSchemeEnum.Red));
    return selectedColumns != null && selectedColumns.length ? getBasicColorFormatter(originalData, originalColumns, selectedColumns) : undefined;
  };
  const timeGrain = (0, _core.extractTimegrain)(formData);
  const nonCustomNorInheritShifts = (0, _core.ensureIsArray)(formData.time_compare).filter(shift => shift !== 'custom' && shift !== 'inherit');
  const customOrInheritShifts = (0, _core.ensureIsArray)(formData.time_compare).filter(shift => shift === 'custom' || shift === 'inherit');
  let timeOffsets = [];
  if (isUsingTimeComparison && !(0, _lodash.isEmpty)(nonCustomNorInheritShifts)) {
    timeOffsets = nonCustomNorInheritShifts;
  }

  // Shifts for custom or inherit time comparison
  if (isUsingTimeComparison && !(0, _lodash.isEmpty)(customOrInheritShifts)) {
    if (customOrInheritShifts.includes('custom')) {
      timeOffsets = timeOffsets.concat([formData.start_date_offset]);
    }
    if (customOrInheritShifts.includes('inherit')) {
      timeOffsets = timeOffsets.concat(['inherit']);
    }
  }
  const comparisonSuffix = isUsingTimeComparison ? (0, _core.ensureIsArray)(timeOffsets)[0] : '';
  const [metrics, percentMetrics, columns] = processColumns(chartProps);
  let comparisonColumns = [];
  if (isUsingTimeComparison) {
    comparisonColumns = processComparisonColumns(columns, chartProps, comparisonSuffix);
  }
  let baseQuery;
  let countQuery;
  let totalQuery;
  let rowCount;
  if (serverPagination) {
    var _ref, _countQuery;
    [baseQuery, countQuery, totalQuery] = queriesData;
    rowCount = (_ref = (_countQuery = countQuery) == null || (_countQuery = _countQuery.data) == null || (_countQuery = _countQuery[0]) == null ? void 0 : _countQuery.rowcount) != null ? _ref : 0;
  } else {
    var _baseQuery$rowcount, _baseQuery;
    [baseQuery, totalQuery] = queriesData;
    rowCount = (_baseQuery$rowcount = (_baseQuery = baseQuery) == null ? void 0 : _baseQuery.rowcount) != null ? _baseQuery$rowcount : 0;
  }
  const data = processDataRecords((_baseQuery2 = baseQuery) == null ? void 0 : _baseQuery2.data, columns);
  const comparisonData = processComparisonDataRecords((_baseQuery3 = baseQuery) == null ? void 0 : _baseQuery3.data, columns, comparisonSuffix);
  const totals = showTotals && queryMode === _core.QueryMode.Aggregate ? isUsingTimeComparison ? processComparisonTotals(comparisonSuffix, (_totalQuery = totalQuery) == null ? void 0 : _totalQuery.data) : (_totalQuery2 = totalQuery) == null ? void 0 : _totalQuery2.data[0] : undefined;
  const passedData = isUsingTimeComparison ? comparisonData || [] : data;
  const passedColumns = isUsingTimeComparison ? comparisonColumns : columns;
  const basicColorFormatters = comparisonColorEnabled && getBasicColorFormatter((_baseQuery4 = baseQuery) == null ? void 0 : _baseQuery4.data, columns);
  const columnColorFormatters = (_getColorFormatters = (0, _chartControls.getColorFormatters)(conditionalFormatting, passedData)) != null ? _getColorFormatters : defaultColorFormatters;
  const basicColorColumnFormatters = getBasicColorFormatterForColumn((_baseQuery5 = baseQuery) == null ? void 0 : _baseQuery5.data, columns, conditionalFormatting);
  const startDateOffset = (_chartProps$rawFormDa = chartProps.rawFormData) == null ? void 0 : _chartProps$rawFormDa.start_date_offset;
  return {
    height,
    width,
    isRawRecords: queryMode === _core.QueryMode.Raw,
    data: passedData,
    totals,
    columns: passedColumns,
    serverPagination,
    metrics,
    percentMetrics,
    serverPaginationData: serverPagination ? serverPaginationData : defaultServerPaginationData,
    setDataMask,
    alignPositiveNegative,
    colorPositiveNegative,
    showCellBars,
    sortDesc,
    includeSearch,
    rowCount,
    pageSize: serverPagination ? serverPageLength : getPageSize(pageLength, data.length, columns.length),
    filters: filterState.filters,
    emitCrossFilters,
    onChangeFilter,
    columnColorFormatters,
    timeGrain,
    allowRearrangeColumns,
    allowRenderHtml,
    onContextMenu,
    isUsingTimeComparison,
    basicColorFormatters,
    startDateOffset,
    basicColorColumnFormatters
  };
};
var _default = exports.default = transformProps;