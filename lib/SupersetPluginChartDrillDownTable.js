"use strict";

exports.__esModule = true;
exports.default = SupersetPluginChartDrillDownTable;
var _react = require("react");
var _d3Array = require("d3-array");
var _FaSort = require("@react-icons/all-files/fa/FaSort");
var _FaSortDown = require("@react-icons/all-files/fa/FaSortDown");
var _FaSortUp = require("@react-icons/all-files/fa/FaSortUp");
var _classnames = _interopRequireDefault(require("classnames"));
var _core = require("@superset-ui/core");
var _chartControls = require("@superset-ui/chart-controls");
var _icons = require("@ant-design/icons");
var _lodash = require("lodash");
var _types = require("./types");
var _DataTable = _interopRequireDefault(require("./DataTable"));
var _Styles = _interopRequireDefault(require("./Styles"));
var _formatValue = require("./utils/formatValue");
var _consts = require("./consts");
var _externalAPIs = require("./DataTable/utils/externalAPIs");
var _getScrollBarSize = _interopRequireDefault(require("./DataTable/utils/getScrollBarSize"));
let _ = t => t,
  _t,
  _t2,
  _t3,
  _t4,
  _t5,
  _t6,
  _t7,
  _t8,
  _t9,
  _t10;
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
const ACTION_KEYS = {
  enter: 'Enter',
  spacebar: 'Spacebar',
  space: ' '
};

/**
 * Return sortType based on data type
 */
function getSortTypeByDataType(dataType) {
  if (dataType === _core.GenericDataType.Temporal) {
    return 'datetime';
  }
  if (dataType === _core.GenericDataType.String) {
    return 'alphanumeric';
  }
  return 'basic';
}

/**
 * Cell background width calculation for horizontal bar chart
 */
function cellWidth({
  value,
  valueRange,
  alignPositiveNegative
}) {
  const [minValue, maxValue] = valueRange;
  if (alignPositiveNegative) {
    const perc = Math.abs(Math.round(value / maxValue * 100));
    return perc;
  }
  const posExtent = Math.abs(Math.max(maxValue, 0));
  const negExtent = Math.abs(Math.min(minValue, 0));
  const tot = posExtent + negExtent;
  const perc2 = Math.round(Math.abs(value) / tot * 100);
  return perc2;
}

/**
 * Cell left margin (offset) calculation for horizontal bar chart elements
 * when alignPositiveNegative is not set
 */
function cellOffset({
  value,
  valueRange,
  alignPositiveNegative
}) {
  if (alignPositiveNegative) {
    return 0;
  }
  const [minValue, maxValue] = valueRange;
  const posExtent = Math.abs(Math.max(maxValue, 0));
  const negExtent = Math.abs(Math.min(minValue, 0));
  const tot = posExtent + negExtent;
  return Math.round(Math.min(negExtent + value, negExtent) / tot * 100);
}

/**
 * Cell background color calculation for horizontal bar chart
 */
function cellBackground({
  value,
  colorPositiveNegative = false
}) {
  const r = colorPositiveNegative && value < 0 ? 150 : 0;
  return `rgba(${r},0,0,0.2)`;
}
function SortIcon({
  column
}) {
  const {
    isSorted,
    isSortedDesc
  } = column;
  let sortIcon = /*#__PURE__*/React.createElement(_FaSort.FaSort, null);
  if (isSorted) {
    sortIcon = isSortedDesc ? /*#__PURE__*/React.createElement(_FaSortDown.FaSortDown, null) : /*#__PURE__*/React.createElement(_FaSortUp.FaSortUp, null);
  }
  return sortIcon;
}
function SearchInput({
  count,
  value,
  onChange
}) {
  return /*#__PURE__*/React.createElement("span", {
    className: "dt-global-filter"
  }, (0, _core.t)('Search'), ' ', /*#__PURE__*/React.createElement("input", {
    "aria-label": (0, _core.t)('Search %s records', count),
    className: "form-control input-sm",
    placeholder: (0, _core.tn)('search.num_records', count),
    value: value,
    onChange: onChange
  }));
}
function SelectPageSize({
  options,
  current,
  onChange
}) {
  return /*#__PURE__*/React.createElement("span", {
    className: "dt-select-page-size form-inline",
    role: "group",
    "aria-label": (0, _core.t)('Select page size')
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "pageSizeSelect",
    className: "sr-only"
  }, (0, _core.t)('Select page size')), (0, _core.t)('Show'), ' ', /*#__PURE__*/React.createElement("select", {
    id: "pageSizeSelect",
    className: "form-control input-sm",
    value: current,
    onChange: e => {
      onChange(Number(e.target.value));
    },
    "aria-label": (0, _core.t)('Show entries per page')
  }, options.map(option => {
    const [size, text] = Array.isArray(option) ? option : [option, option];
    return /*#__PURE__*/React.createElement("option", {
      key: size,
      value: size
    }, text);
  })), ' ', (0, _core.t)('entries per page'));
}
const getNoResultsMessage = filter => filter ? (0, _core.t)('No matching records found') : (0, _core.t)('No records found');
function SupersetPluginChartDrillDownTable(props) {
  const {
    timeGrain,
    height,
    width,
    data,
    totals,
    isRawRecords,
    rowCount = 0,
    columns: columnsMeta,
    alignPositiveNegative: defaultAlignPN = false,
    colorPositiveNegative: defaultColorPN = false,
    includeSearch = false,
    pageSize = 0,
    serverPagination = false,
    serverPaginationData,
    setDataMask,
    showCellBars = true,
    sortDesc = false,
    filters,
    sticky = true,
    // whether to use sticky header
    columnColorFormatters,
    allowRearrangeColumns = false,
    allowRenderHtml = true,
    onContextMenu,
    emitCrossFilters,
    isUsingTimeComparison,
    basicColorFormatters,
    basicColorColumnFormatters
  } = props;
  const comparisonColumns = [{
    key: 'all',
    label: (0, _core.t)('Display all')
  }, {
    key: '#',
    label: '#'
  }, {
    key: '△',
    label: '△'
  }, {
    key: '%',
    label: '%'
  }];
  const timestampFormatter = (0, _react.useCallback)(value => (0, _core.getTimeFormatterForGranularity)(timeGrain)(value), [timeGrain]);
  const [tableSize, setTableSize] = (0, _react.useState)({
    width: 0,
    height: 0
  });
  // keep track of whether column order changed, so that column widths can too
  const [columnOrderToggle, setColumnOrderToggle] = (0, _react.useState)(false);
  const [showComparisonDropdown, setShowComparisonDropdown] = (0, _react.useState)(false);
  const [selectedComparisonColumns, setSelectedComparisonColumns] = (0, _react.useState)([comparisonColumns[0].key]);
  const [hideComparisonKeys, setHideComparisonKeys] = (0, _react.useState)([]);
  const theme = (0, _core.useTheme)();

  // only take relevant page size options
  const pageSizeOptions = (0, _react.useMemo)(() => {
    const getServerPagination = n => n <= rowCount;
    return _consts.PAGE_SIZE_OPTIONS.filter(([n]) => serverPagination ? getServerPagination(n) : n <= 2 * data.length);
  }, [data.length, rowCount, serverPagination]);
  const getValueRange = (0, _react.useCallback)(function getValueRange(key, alignPositiveNegative) {
    var _data$;
    if (typeof (data == null || (_data$ = data[0]) == null ? void 0 : _data$[key]) === 'number') {
      const nums = data.map(row => row[key]);
      return alignPositiveNegative ? [0, (0, _d3Array.max)(nums.map(Math.abs))] : (0, _d3Array.extent)(nums);
    }
    return null;
  }, [data]);
  const isActiveFilterValue = (0, _react.useCallback)(function isActiveFilterValue(key, val) {
    var _filters$key;
    return !!filters && ((_filters$key = filters[key]) == null ? void 0 : _filters$key.includes(val));
  }, [filters]);
  const getCrossFilterDataMask = (keys, values) => {
    let updatedFilters = _extends({}, filters || {});
    keys.forEach((key, i) => {
      const value = values[i];
      if (filters && isActiveFilterValue(key, value)) {
        // Same behavior as original: reset everything
        updatedFilters = {};
      } else {
        // Assign the value as array
        updatedFilters = _extends({}, updatedFilters, {
          [key]: [value]
        });
      }
    });

    // Cleanup: remove keys with empty arrays
    keys.forEach(key => {
      if (Array.isArray(updatedFilters[key]) && updatedFilters[key].length === 0) {
        delete updatedFilters[key];
      }
    });
    const groupBy = Object.keys(updatedFilters);
    const groupByValues = Object.values(updatedFilters);
    const labelElements = [];
    groupBy.forEach(col => {
      var _updatedFilters;
      const isTimestamp = col === _core.DTTM_ALIAS;
      const filterValues = (0, _core.ensureIsArray)((_updatedFilters = updatedFilters) == null ? void 0 : _updatedFilters[col]);
      if (filterValues.length) {
        const valueLabels = filterValues.map(value => isTimestamp ? timestampFormatter(value) : value);
        labelElements.push(`${valueLabels.join(', ')}`);
      }
    });
    return {
      dataMask: {
        extraFormData: {
          filters: groupBy.length === 0 ? [] : groupBy.map(col => {
            var _updatedFilters2;
            const val = (0, _core.ensureIsArray)((_updatedFilters2 = updatedFilters) == null ? void 0 : _updatedFilters2[col]);
            if (!val.length) return {
              col,
              op: 'IS NULL'
            };
            return {
              col,
              op: 'IN',
              val: val.map(el => el instanceof Date ? el.getTime() : el),
              grain: col === _core.DTTM_ALIAS ? timeGrain : undefined
            };
          })
        },
        filterState: {
          label: labelElements.join(', '),
          value: groupByValues.length ? groupByValues : null,
          filters: updatedFilters && Object.keys(updatedFilters).length ? updatedFilters : null
        }
      }
      // isCurrentValueSelected: isActiveFilterValue(key, value),
    };
  };
  const toggleFilter = (0, _react.useCallback)(function toggleFilter(keys, vals) {
    if (!emitCrossFilters) {
      return;
    }
    setDataMask(getCrossFilterDataMask(keys, vals).dataMask);
  }, [emitCrossFilters, getCrossFilterDataMask, setDataMask]);
  const getSharedStyle = column => {
    const {
      isNumeric,
      config = {}
    } = column;
    const textAlign = config.horizontalAlign || (isNumeric && !isUsingTimeComparison ? 'right' : 'left');
    return {
      textAlign
    };
  };
  const comparisonLabels = [(0, _core.t)('Main'), '#', '△', '%'];
  const filteredColumnsMeta = (0, _react.useMemo)(() => {
    if (!isUsingTimeComparison) {
      return columnsMeta;
    }
    const allColumns = comparisonColumns[0].key;
    const main = comparisonLabels[0];
    const showAllColumns = selectedComparisonColumns.includes(allColumns);
    return columnsMeta.filter(({
      label,
      key
    }) => {
      // Extract the key portion after the space, assuming the format is always "label key"
      const keyPortion = key.substring(label.length);
      const isKeyHidded = hideComparisonKeys.includes(keyPortion);
      const isLableMain = label === main;
      return isLableMain || !isKeyHidded && (!comparisonLabels.includes(label) || showAllColumns || selectedComparisonColumns.includes(label));
    });
  }, [columnsMeta, comparisonColumns, comparisonLabels, isUsingTimeComparison, hideComparisonKeys, selectedComparisonColumns]);
  const handleContextMenu = onContextMenu && !isRawRecords ? (value, cellPoint, clientX, clientY) => {
    const drillToDetailFilters = [];
    filteredColumnsMeta.forEach(col => {
      if (!col.isMetric) {
        const dataRecordValue = value[col.key];
        drillToDetailFilters.push({
          col: col.key,
          op: '==',
          val: dataRecordValue,
          formattedVal: (0, _formatValue.formatColumnValue)(col, dataRecordValue)[1]
        });
      }
    });
    onContextMenu(clientX, clientY, {
      drillToDetail: drillToDetailFilters,
      crossFilter: cellPoint.isMetric ? undefined : getCrossFilterDataMask([cellPoint.key], [cellPoint.value]),
      drillBy: cellPoint.isMetric ? undefined : {
        filters: [{
          col: cellPoint.key,
          op: '==',
          val: cellPoint.value
        }],
        groupbyFieldName: 'groupby'
      }
    });
  } : undefined;
  const getHeaderColumns = (columnsMeta, enableTimeComparison) => {
    const resultMap = {};
    if (!enableTimeComparison) {
      return resultMap;
    }
    columnsMeta.forEach((element, index) => {
      // Check if element's label is one of the comparison labels
      if (comparisonLabels.includes(element.label)) {
        // Extract the key portion after the space, assuming the format is always "label key"
        const keyPortion = element.key.substring(element.label.length);

        // If the key portion is not in the map, initialize it with the current index
        if (!resultMap[keyPortion]) {
          resultMap[keyPortion] = [index];
        } else {
          // Add the index to the existing array
          resultMap[keyPortion].push(index);
        }
      }
    });
    return resultMap;
  };
  const renderTimeComparisonDropdown = () => {
    const allKey = comparisonColumns[0].key;
    const handleOnClick = data => {
      const {
        key
      } = data;
      // Toggle 'All' key selection
      if (key === allKey) {
        setSelectedComparisonColumns([allKey]);
      } else if (selectedComparisonColumns.includes(allKey)) {
        setSelectedComparisonColumns([key]);
      } else {
        // Toggle selection for other keys
        setSelectedComparisonColumns(selectedComparisonColumns.includes(key) ? selectedComparisonColumns.filter(k => k !== key) // Deselect if already selected
        : [...selectedComparisonColumns, key]); // Select if not already selected
      }
    };
    const handleOnBlur = () => {
      if (selectedComparisonColumns.length === 3) {
        setSelectedComparisonColumns([comparisonColumns[0].key]);
      }
    };
    return /*#__PURE__*/React.createElement(_chartControls.Dropdown, {
      placement: "bottomRight",
      visible: showComparisonDropdown,
      onVisibleChange: flag => {
        setShowComparisonDropdown(flag);
      },
      overlay: /*#__PURE__*/React.createElement(_chartControls.Menu, {
        multiple: true,
        onClick: handleOnClick,
        onBlur: handleOnBlur,
        selectedKeys: selectedComparisonColumns
      }, /*#__PURE__*/React.createElement("div", {
        css: (0, _core.css)(_t || (_t = _`
                max-width: 242px;
                padding: 0 ${0}px;
                color: ${0};
                font-size: ${0}px;
              `), theme.gridUnit * 2, theme.colors.grayscale.base, theme.typography.sizes.s)
      }, (0, _core.t)('Select columns that will be displayed in the table. You can multiselect columns.')), comparisonColumns.map(column => /*#__PURE__*/React.createElement(_chartControls.Menu.Item, {
        key: column.key
      }, /*#__PURE__*/React.createElement("span", {
        css: (0, _core.css)(_t2 || (_t2 = _`
                    color: ${0};
                  `), theme.colors.grayscale.dark2)
      }, column.label), /*#__PURE__*/React.createElement("span", {
        css: (0, _core.css)(_t3 || (_t3 = _`
                    float: right;
                    font-size: ${0}px;
                  `), theme.typography.sizes.s)
      }, selectedComparisonColumns.includes(column.key) && /*#__PURE__*/React.createElement(_icons.CheckOutlined, null))))),
      trigger: ['click']
    }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement(_icons.TableOutlined, null), " ", /*#__PURE__*/React.createElement(_icons.DownOutlined, null)));
  };
  const renderGroupingHeaders = () => {
    // TODO: Make use of ColumnGroup to render the aditional headers
    const headers = [];
    let currentColumnIndex = 0;
    Object.entries(groupHeaderColumns || {}).forEach(([key, value]) => {
      var _columnsMeta$value$;
      // Calculate the number of placeholder columns needed before the current header
      const startPosition = value[0];
      const colSpan = value.length;
      // Retrieve the originalLabel from the first column in this group
      const originalLabel = ((_columnsMeta$value$ = columnsMeta[value[0]]) == null ? void 0 : _columnsMeta$value$.originalLabel) || key;

      // Add placeholder <th> for columns before this header
      for (let i = currentColumnIndex; i < startPosition; i += 1) {
        headers.push(/*#__PURE__*/React.createElement("th", {
          key: `placeholder-${i}`,
          style: {
            borderBottom: 0
          },
          "aria-label": `Header-${i}`
        }));
      }

      // Add the current header <th>
      headers.push(/*#__PURE__*/React.createElement("th", {
        key: `header-${key}`,
        colSpan: colSpan,
        style: {
          borderBottom: 0
        }
      }, originalLabel, /*#__PURE__*/React.createElement("span", {
        css: (0, _core.css)(_t4 || (_t4 = _`
              float: right;
              & svg {
                color: ${0} !important;
              }
            `), theme.colors.grayscale.base)
      }, hideComparisonKeys.includes(key) ? /*#__PURE__*/React.createElement(_icons.PlusCircleOutlined, {
        onClick: () => setHideComparisonKeys(hideComparisonKeys.filter(k => k !== key))
      }) : /*#__PURE__*/React.createElement(_icons.MinusCircleOutlined, {
        onClick: () => setHideComparisonKeys([...hideComparisonKeys, key])
      }))));

      // Update the current column index
      currentColumnIndex = startPosition + colSpan;
    });
    return /*#__PURE__*/React.createElement("tr", {
      css: (0, _core.css)(_t5 || (_t5 = _`
          th {
            border-right: 2px solid ${0};
          }
          th:first-child {
            border-left: none;
          }
          th:last-child {
            border-right: none;
          }
        `), theme.colors.grayscale.light2)
    }, headers);
  };
  const groupHeaderColumns = (0, _react.useMemo)(() => getHeaderColumns(filteredColumnsMeta, isUsingTimeComparison), [filteredColumnsMeta, isUsingTimeComparison]);
  const getColumnConfigs = (0, _react.useCallback)((column, i) => {
    const {
      key,
      label,
      isNumeric,
      dataType,
      isMetric,
      isPercentMetric,
      config = {}
    } = column;
    const columnWidth = Number.isNaN(Number(config.columnWidth)) ? config.columnWidth : Number(config.columnWidth);

    // inline style for both th and td cell
    const sharedStyle = getSharedStyle(column);
    const alignPositiveNegative = config.alignPositiveNegative === undefined ? defaultAlignPN : config.alignPositiveNegative;
    const colorPositiveNegative = config.colorPositiveNegative === undefined ? defaultColorPN : config.colorPositiveNegative;
    const {
      truncateLongCells
    } = config;
    const hasColumnColorFormatters = isNumeric && Array.isArray(columnColorFormatters) && columnColorFormatters.length > 0;
    const hasBasicColorFormatters = isUsingTimeComparison && Array.isArray(basicColorFormatters) && basicColorFormatters.length > 0;
    const valueRange = !hasBasicColorFormatters && !hasColumnColorFormatters && (config.showCellBars === undefined ? showCellBars : config.showCellBars) && (isMetric || isRawRecords || isPercentMetric) && getValueRange(key, alignPositiveNegative);
    let className = '';
    if (emitCrossFilters && !isMetric) {
      className += ' dt-is-filter';
    }
    if (!isMetric && !isPercentMetric) {
      className += ' right-border-only';
    } else if (comparisonLabels.includes(label)) {
      const groupinHeader = key.substring(label.length);
      const columnsUnderHeader = groupHeaderColumns[groupinHeader] || [];
      if (i === columnsUnderHeader[columnsUnderHeader.length - 1]) {
        className += ' right-border-only';
      }
    }
    return {
      id: String(i),
      // to allow duplicate column keys
      // must use custom accessor to allow `.` in column names
      // typing is incorrect in current version of `@types/react-table`
      // so we ask TS not to check.
      accessor: datum => datum[key],
      Cell: ({
        value,
        row
      }) => {
        var _basicColorFormatters3;
        const [isHtml, text] = (0, _formatValue.formatColumnValue)(column, value);
        const html = isHtml && allowRenderHtml ? {
          __html: text
        } : undefined;
        let backgroundColor;
        let arrow = '';
        const originKey = column.key.substring(column.label.length).trim();
        if (!hasColumnColorFormatters && hasBasicColorFormatters) {
          var _basicColorFormatters, _basicColorFormatters2;
          backgroundColor = (_basicColorFormatters = basicColorFormatters[row.index][originKey]) == null ? void 0 : _basicColorFormatters.backgroundColor;
          arrow = column.label === comparisonLabels[0] ? (_basicColorFormatters2 = basicColorFormatters[row.index][originKey]) == null ? void 0 : _basicColorFormatters2.mainArrow : '';
        }
        if (hasColumnColorFormatters) {
          columnColorFormatters.filter(formatter => formatter.column === column.key).forEach(formatter => {
            const formatterResult = value || value === 0 ? formatter.getColorFromValue(value) : false;
            if (formatterResult) {
              backgroundColor = formatterResult;
            }
          });
        }
        if (basicColorColumnFormatters && (basicColorColumnFormatters == null ? void 0 : basicColorColumnFormatters.length) > 0) {
          var _basicColorColumnForm, _basicColorColumnForm2;
          backgroundColor = ((_basicColorColumnForm = basicColorColumnFormatters[row.index][column.key]) == null ? void 0 : _basicColorColumnForm.backgroundColor) || backgroundColor;
          arrow = column.label === comparisonLabels[0] ? (_basicColorColumnForm2 = basicColorColumnFormatters[row.index][column.key]) == null ? void 0 : _basicColorColumnForm2.mainArrow : '';
        }
        const StyledCell = _core.styled.td(_t6 || (_t6 = _`
            text-align: ${0};
            white-space: ${0};
            position: relative;
            background: ${0};
          `), sharedStyle.textAlign, value instanceof Date ? 'nowrap' : undefined, backgroundColor || undefined);
        const cellBarStyles = (0, _core.css)(_t7 || (_t7 = _`
            position: absolute;
            height: 100%;
            display: block;
            top: 0;
            ${0}
          `), valueRange && `
                width: ${`${cellWidth({
          value: value,
          valueRange,
          alignPositiveNegative
        })}%`};
                left: ${`${cellOffset({
          value: value,
          valueRange,
          alignPositiveNegative
        })}%`};
                background-color: ${cellBackground({
          value: value,
          colorPositiveNegative
        })};
              `);
        let arrowStyles = (0, _core.css)(_t8 || (_t8 = _`
            color: ${0};
            margin-right: ${0}px;
          `), basicColorFormatters && ((_basicColorFormatters3 = basicColorFormatters[row.index][originKey]) == null ? void 0 : _basicColorFormatters3.arrowColor) === _types.ColorSchemeEnum.Green ? theme.colors.success.base : theme.colors.error.base, theme.gridUnit);
        if (basicColorColumnFormatters && (basicColorColumnFormatters == null ? void 0 : basicColorColumnFormatters.length) > 0) {
          var _basicColorColumnForm3;
          arrowStyles = (0, _core.css)(_t9 || (_t9 = _`
              color: ${0};
              margin-right: ${0}px;
            `), ((_basicColorColumnForm3 = basicColorColumnFormatters[row.index][column.key]) == null ? void 0 : _basicColorColumnForm3.arrowColor) === _types.ColorSchemeEnum.Green ? theme.colors.success.base : theme.colors.error.base, theme.gridUnit);
        }
        const cellProps = {
          'aria-labelledby': `header-${column.key}`,
          role: 'cell',
          // show raw number in title in case of numeric values
          title: typeof value === 'number' ? String(value) : undefined,
          onClick: emitCrossFilters && !valueRange && !isMetric ? () => {
            // allow selecting text in a cell
            if (!(0, _core.getSelectedText)()) {
              toggleFilter([key], [value]);
            }
          } : emitCrossFilters ? () => {
            if (!(0, _core.getSelectedText)()) {
              const filteredColumsAndValues = columnsMeta.map((m, i) => ({
                key: m.key,
                value: row.values[i],
                isMetric: m.isMetric,
                isNumeric: m.isNumeric
              })).filter(item => item.isMetric === false && item.isNumeric === false);
              const filteredColumns = filteredColumsAndValues.map(item => item.key);
              const filteredValues = filteredColumsAndValues.map(item => item.value);
              toggleFilter(filteredColumns, filteredValues);
            }
          } : undefined,
          onContextMenu: e => {
            if (handleContextMenu) {
              e.preventDefault();
              e.stopPropagation();
              handleContextMenu(row.original, {
                key,
                value,
                isMetric
              }, e.nativeEvent.clientX, e.nativeEvent.clientY);
            }
          },
          className: [className, value == null ? 'dt-is-null' : '', isActiveFilterValue(key, value) ? ' dt-is-active-filter' : ''].join(' '),
          tabIndex: 0
        };
        if (html) {
          if (truncateLongCells) {
            // eslint-disable-next-line react/no-danger
            return /*#__PURE__*/React.createElement(StyledCell, cellProps, /*#__PURE__*/React.createElement("div", {
              className: "dt-truncate-cell",
              style: columnWidth ? {
                width: columnWidth
              } : undefined,
              dangerouslySetInnerHTML: html
            }));
          }
          // eslint-disable-next-line react/no-danger
          return /*#__PURE__*/React.createElement(StyledCell, _extends({}, cellProps, {
            dangerouslySetInnerHTML: html
          }));
        }
        // If cellProps renders textContent already, then we don't have to
        // render `Cell`. This saves some time for large tables.
        return /*#__PURE__*/React.createElement(StyledCell, cellProps, valueRange && /*#__PURE__*/React.createElement("div", {
          /* The following classes are added to support custom CSS styling */
          className: (0, _classnames.default)('cell-bar', typeof value === 'number' && value < 0 ? 'negative' : 'positive'),
          css: cellBarStyles,
          role: "presentation"
        }), truncateLongCells ? /*#__PURE__*/React.createElement("div", {
          className: "dt-truncate-cell",
          style: columnWidth ? {
            width: columnWidth
          } : undefined
        }, arrow && /*#__PURE__*/React.createElement("span", {
          css: arrowStyles
        }, arrow), text) : /*#__PURE__*/React.createElement(React.Fragment, null, arrow && /*#__PURE__*/React.createElement("span", {
          css: arrowStyles
        }, arrow), text));
      },
      Header: ({
        column: col,
        onClick,
        style,
        onDragStart,
        onDrop
      }) => /*#__PURE__*/React.createElement("th", _extends({
        id: `header-${column.key}`,
        title: (0, _core.t)('Shift + Click to sort by multiple columns'),
        className: [className, col.isSorted ? 'is-sorted' : ''].join(' '),
        style: _extends({}, sharedStyle, style),
        onKeyDown: e => {
          // programatically sort column on keypress
          if (Object.values(ACTION_KEYS).includes(e.key)) {
            col.toggleSortBy();
          }
        },
        role: "columnheader button",
        onClick: onClick,
        "data-column-name": col.id
      }, allowRearrangeColumns && {
        draggable: 'true',
        onDragStart,
        onDragOver: e => e.preventDefault(),
        onDragEnter: e => e.preventDefault(),
        onDrop
      }, {
        tabIndex: 0
      }), config.columnWidth ?
      /*#__PURE__*/
      // column width hint
      React.createElement("div", {
        style: {
          width: columnWidth,
          height: 0.01
        }
      }) : null, /*#__PURE__*/React.createElement("div", {
        "data-column-name": col.id,
        css: {
          display: 'inline-flex',
          alignItems: 'flex-end'
        }
      }, /*#__PURE__*/React.createElement("span", {
        "data-column-name": col.id
      }, label), /*#__PURE__*/React.createElement(SortIcon, {
        column: col
      }))),
      Footer: totals ? i === 0 ? /*#__PURE__*/React.createElement("th", {
        key: `footer-summary-${i}`
      }, /*#__PURE__*/React.createElement("div", {
        css: (0, _core.css)(_t10 || (_t10 = _`
                  display: flex;
                  align-items: center;
                  & svg {
                    margin-left: ${0}px;
                    color: ${0} !important;
                  }
                `), theme.gridUnit, theme.colors.grayscale.dark1)
      }, (0, _core.t)('Summary'), /*#__PURE__*/React.createElement(_chartControls.Tooltip, {
        overlay: (0, _core.t)('Show total aggregations of selected metrics. Note that row limit does not apply to the result.')
      }, /*#__PURE__*/React.createElement(_icons.InfoCircleOutlined, null)))) : /*#__PURE__*/React.createElement("td", {
        key: `footer-total-${i}`,
        style: sharedStyle
      }, /*#__PURE__*/React.createElement("strong", null, (0, _formatValue.formatColumnValue)(column, totals[key])[1])) : undefined,
      sortDescFirst: sortDesc,
      sortType: getSortTypeByDataType(dataType)
    };
  }, [defaultAlignPN, defaultColorPN, emitCrossFilters, getValueRange, isActiveFilterValue, isRawRecords, showCellBars, sortDesc, toggleFilter, totals, columnColorFormatters, columnOrderToggle]);
  const columns = (0, _react.useMemo)(() => filteredColumnsMeta.map(getColumnConfigs), [filteredColumnsMeta, getColumnConfigs]);
  const handleServerPaginationChange = (0, _react.useCallback)((pageNumber, pageSize) => {
    (0, _externalAPIs.updateExternalFormData)(setDataMask, pageNumber, pageSize);
  }, [setDataMask]);
  const handleSizeChange = (0, _react.useCallback)(({
    width,
    height
  }) => {
    setTableSize({
      width,
      height
    });
  }, []);
  (0, _react.useLayoutEffect)(() => {
    // After initial load the table should resize only when the new sizes
    // Are not only scrollbar updates, otherwise, the table would twitch
    const scrollBarSize = (0, _getScrollBarSize.default)();
    const {
      width: tableWidth,
      height: tableHeight
    } = tableSize;
    // Table is increasing its original size
    if (width - tableWidth > scrollBarSize || height - tableHeight > scrollBarSize) {
      handleSizeChange({
        width: width - scrollBarSize,
        height: height - scrollBarSize
      });
    } else if (tableWidth - width > scrollBarSize || tableHeight - height > scrollBarSize) {
      // Table is decreasing its original size
      handleSizeChange({
        width,
        height
      });
    }
  }, [width, height, handleSizeChange, tableSize]);
  const {
    width: widthFromState,
    height: heightFromState
  } = tableSize;
  return /*#__PURE__*/React.createElement(_Styles.default, null, /*#__PURE__*/React.createElement(_DataTable.default, {
    columns: columns,
    data: data,
    rowCount: rowCount,
    tableClassName: "table table-striped table-condensed",
    pageSize: pageSize,
    serverPaginationData: serverPaginationData,
    pageSizeOptions: pageSizeOptions,
    width: widthFromState,
    height: heightFromState,
    serverPagination: serverPagination,
    onServerPaginationChange: handleServerPaginationChange,
    onColumnOrderChange: () => setColumnOrderToggle(!columnOrderToggle)
    // 9 page items in > 340px works well even for 100+ pages
    ,
    maxPageItemCount: width > 340 ? 9 : 7,
    noResults: getNoResultsMessage,
    searchInput: includeSearch && SearchInput,
    selectPageSize: pageSize !== null && SelectPageSize
    // not in use in Superset, but needed for unit tests
    ,
    sticky: sticky,
    renderGroupingHeaders: !(0, _lodash.isEmpty)(groupHeaderColumns) ? renderGroupingHeaders : undefined,
    renderTimeComparisonDropdown: isUsingTimeComparison ? renderTimeComparisonDropdown : undefined
  }));
}