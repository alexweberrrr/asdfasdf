"use strict";

exports.__esModule = true;
exports.default = void 0;
var _react = require("react");
var _reactTable = require("react-table");
var _matchSorter = require("match-sorter");
var _core = require("@superset-ui/core");
var _lodash = require("lodash");
var _GlobalFilter = _interopRequireDefault(require("./components/GlobalFilter"));
var _SelectPageSize = _interopRequireDefault(require("./components/SelectPageSize"));
var _Pagination = _interopRequireDefault(require("./components/Pagination"));
var _useSticky = _interopRequireDefault(require("./hooks/useSticky"));
var _consts = require("../consts");
var _sortAlphanumericCaseInsensitive = require("./utils/sortAlphanumericCaseInsensitive");
const _excluded = ["tableClassName", "columns", "data", "serverPaginationData", "width", "height", "pageSize", "initialState", "pageSizeOptions", "maxPageItemCount", "sticky", "searchInput", "onServerPaginationChange", "rowCount", "selectPageSize", "noResults", "hooks", "serverPagination", "wrapperRef", "onColumnOrderChange", "renderGroupingHeaders", "renderTimeComparisonDropdown"],
  _excluded2 = ["key"],
  _excluded3 = ["key"],
  _excluded4 = ["key"];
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
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function _objectWithoutPropertiesLoose(r, e) { if (null == r) return {}; var t = {}; for (var n in r) if ({}.hasOwnProperty.call(r, n)) { if (e.includes(n)) continue; t[n] = r[n]; } return t; }
const sortTypes = {
  alphanumeric: _sortAlphanumericCaseInsensitive.sortAlphanumericCaseInsensitive
};

// Be sure to pass our updateMyData and the skipReset option
var _default = exports.default = (0, _core.typedMemo)(function DataTable(_ref) {
  let {
      tableClassName,
      columns,
      data,
      serverPaginationData,
      width: initialWidth = '100%',
      height: initialHeight = 300,
      pageSize: initialPageSize = 0,
      initialState: initialState_ = {},
      pageSizeOptions = _consts.PAGE_SIZE_OPTIONS,
      maxPageItemCount = 9,
      sticky: doSticky,
      searchInput = true,
      onServerPaginationChange,
      rowCount,
      selectPageSize,
      noResults: noResultsText = 'No data found',
      hooks,
      serverPagination,
      wrapperRef: userWrapperRef,
      onColumnOrderChange,
      renderGroupingHeaders,
      renderTimeComparisonDropdown
    } = _ref,
    moreUseTableOptions = _objectWithoutPropertiesLoose(_ref, _excluded);
  const tableHooks = [_reactTable.useGlobalFilter, _reactTable.useSortBy, _reactTable.usePagination, _reactTable.useColumnOrder, doSticky ? _useSticky.default : [], hooks || []].flat();
  const columnNames = Object.keys((data == null ? void 0 : data[0]) || {});
  const previousColumnNames = (0, _core.usePrevious)(columnNames);
  const resultsSize = serverPagination ? rowCount : data.length;
  const sortByRef = (0, _react.useRef)([]); // cache initial `sortby` so sorting doesn't trigger page reset
  const pageSizeRef = (0, _react.useRef)([initialPageSize, resultsSize]);
  const hasPagination = initialPageSize > 0 && resultsSize > 0; // pageSize == 0 means no pagination
  const hasGlobalControl = hasPagination || !!searchInput || renderTimeComparisonDropdown;
  const initialState = _extends({}, initialState_, {
    // zero length means all pages, the `usePagination` plugin does not
    // understand pageSize = 0
    sortBy: sortByRef.current,
    pageSize: initialPageSize > 0 ? initialPageSize : resultsSize || 10
  });
  const defaultWrapperRef = (0, _react.useRef)(null);
  const globalControlRef = (0, _react.useRef)(null);
  const paginationRef = (0, _react.useRef)(null);
  const wrapperRef = userWrapperRef || defaultWrapperRef;
  const paginationData = JSON.stringify(serverPaginationData);
  const defaultGetTableSize = (0, _react.useCallback)(() => {
    if (wrapperRef.current) {
      var _globalControlRef$cur, _paginationRef$curren;
      // `initialWidth` and `initialHeight` could be also parameters like `100%`
      // `Number` returns `NaN` on them, then we fallback to computed size
      const width = Number(initialWidth) || wrapperRef.current.clientWidth;
      const height = (Number(initialHeight) || wrapperRef.current.clientHeight) - (((_globalControlRef$cur = globalControlRef.current) == null ? void 0 : _globalControlRef$cur.clientHeight) || 0) - (((_paginationRef$curren = paginationRef.current) == null ? void 0 : _paginationRef$curren.clientHeight) || 0);
      return {
        width,
        height
      };
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialHeight, initialWidth, wrapperRef, hasPagination, hasGlobalControl, paginationRef, resultsSize, paginationData]);
  const defaultGlobalFilter = (0, _react.useCallback)((rows, columnIds, filterValue) => {
    // allow searching by "col1_value col2_value"
    const joinedString = row => columnIds.map(x => row.values[x]).join(' ');
    return (0, _matchSorter.matchSorter)(rows, filterValue, {
      keys: [...columnIds, joinedString],
      threshold: _matchSorter.rankings.ACRONYM
    });
  }, []);
  const {
    getTableProps,
    getTableBodyProps,
    prepareRow,
    headerGroups,
    footerGroups,
    page,
    pageCount,
    gotoPage,
    preGlobalFilteredRows,
    setGlobalFilter,
    setPageSize: setPageSize_,
    wrapStickyTable,
    setColumnOrder,
    allColumns,
    state: {
      pageIndex,
      pageSize,
      globalFilter: filterValue,
      sticky = {}
    }
  } = (0, _reactTable.useTable)(_extends({
    columns,
    data,
    initialState,
    getTableSize: defaultGetTableSize,
    globalFilter: defaultGlobalFilter,
    sortTypes,
    autoResetSortBy: !(0, _lodash.isEqual)(columnNames, previousColumnNames)
  }, moreUseTableOptions), ...tableHooks);
  // make setPageSize accept 0
  const setPageSize = size => {
    if (serverPagination) {
      onServerPaginationChange(0, size);
    }
    // keep the original size if data is empty
    if (size || resultsSize !== 0) {
      setPageSize_(size === 0 ? resultsSize : size);
    }
  };
  const noResults = typeof noResultsText === 'function' ? noResultsText(filterValue) : noResultsText;
  const getNoResults = () => /*#__PURE__*/React.createElement("div", {
    className: "dt-no-results"
  }, noResults);
  if (!columns || columns.length === 0) {
    return wrapStickyTable ? wrapStickyTable(getNoResults) : getNoResults();
  }
  const shouldRenderFooter = columns.some(x => !!x.Footer);
  let columnBeingDragged = -1;
  const onDragStart = e => {
    const el = e.target;
    columnBeingDragged = allColumns.findIndex(col => col.id === el.dataset.columnName);
    e.dataTransfer.setData('text/plain', `${columnBeingDragged}`);
  };
  const onDrop = e => {
    const el = e.target;
    const newPosition = allColumns.findIndex(col => col.id === el.dataset.columnName);
    if (newPosition !== -1) {
      const currentCols = allColumns.map(c => c.id);
      const colToBeMoved = currentCols.splice(columnBeingDragged, 1);
      currentCols.splice(newPosition, 0, colToBeMoved[0]);
      setColumnOrder(currentCols);
      // toggle value in TableChart to trigger column width recalc
      onColumnOrderChange();
    }
    e.preventDefault();
  };
  const renderTable = () => /*#__PURE__*/React.createElement("table", getTableProps({
    className: tableClassName
  }), /*#__PURE__*/React.createElement("thead", null, renderGroupingHeaders ? renderGroupingHeaders() : null, headerGroups.map(headerGroup => {
    const _headerGroup$getHeade = headerGroup.getHeaderGroupProps(),
      {
        key: headerGroupKey
      } = _headerGroup$getHeade,
      headerGroupProps = _objectWithoutPropertiesLoose(_headerGroup$getHeade, _excluded2);
    return /*#__PURE__*/React.createElement("tr", _extends({
      key: headerGroupKey || headerGroup.id
    }, headerGroupProps), headerGroup.headers.map(column => column.render('Header', _extends({
      key: column.id
    }, column.getSortByToggleProps(), {
      onDragStart,
      onDrop
    }))));
  })), /*#__PURE__*/React.createElement("tbody", getTableBodyProps(), page && page.length > 0 ? page.map(row => {
    prepareRow(row);
    const _row$getRowProps = row.getRowProps(),
      {
        key: rowKey
      } = _row$getRowProps,
      rowProps = _objectWithoutPropertiesLoose(_row$getRowProps, _excluded3);
    return /*#__PURE__*/React.createElement("tr", _extends({
      key: rowKey || row.id
    }, rowProps, {
      role: "row"
    }), row.cells.map(cell => cell.render('Cell', {
      key: cell.column.id
    })));
  }) : /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
    className: "dt-no-results",
    colSpan: columns.length
  }, noResults))), shouldRenderFooter && /*#__PURE__*/React.createElement("tfoot", null, footerGroups.map(footerGroup => {
    const _footerGroup$getHeade = footerGroup.getHeaderGroupProps(),
      {
        key: footerGroupKey
      } = _footerGroup$getHeade,
      footerGroupProps = _objectWithoutPropertiesLoose(_footerGroup$getHeade, _excluded4);
    return /*#__PURE__*/React.createElement("tr", _extends({
      key: footerGroupKey || footerGroup.id
    }, footerGroupProps, {
      role: "row"
    }), footerGroup.headers.map(column => column.render('Footer', {
      key: column.id
    })));
  })));

  // force update the pageSize when it's been update from the initial state
  if (pageSizeRef.current[0] !== initialPageSize ||
  // when initialPageSize stays as zero, but total number of records changed,
  // we'd also need to update page size
  initialPageSize === 0 && pageSizeRef.current[1] !== resultsSize) {
    pageSizeRef.current = [initialPageSize, resultsSize];
    setPageSize(initialPageSize);
  }
  const paginationStyle = sticky.height ? {} : {
    visibility: 'hidden'
  };
  let resultPageCount = pageCount;
  let resultCurrentPageSize = pageSize;
  let resultCurrentPage = pageIndex;
  let resultOnPageChange = gotoPage;
  if (serverPagination) {
    var _serverPaginationData, _serverPaginationData2;
    const serverPageSize = (_serverPaginationData = serverPaginationData == null ? void 0 : serverPaginationData.pageSize) != null ? _serverPaginationData : initialPageSize;
    resultPageCount = Math.ceil(rowCount / serverPageSize);
    if (!Number.isFinite(resultPageCount)) {
      resultPageCount = 0;
    }
    resultCurrentPageSize = serverPageSize;
    const foundPageSizeIndex = pageSizeOptions.findIndex(([option]) => option >= resultCurrentPageSize);
    if (foundPageSizeIndex === -1) {
      resultCurrentPageSize = 0;
    }
    resultCurrentPage = (_serverPaginationData2 = serverPaginationData == null ? void 0 : serverPaginationData.currentPage) != null ? _serverPaginationData2 : 0;
    resultOnPageChange = pageNumber => onServerPaginationChange(pageNumber, serverPageSize);
  }
  return /*#__PURE__*/React.createElement("div", {
    ref: wrapperRef,
    style: {
      width: initialWidth,
      height: initialHeight
    }
  }, hasGlobalControl ? /*#__PURE__*/React.createElement("div", {
    ref: globalControlRef,
    className: "form-inline dt-controls"
  }, /*#__PURE__*/React.createElement("div", {
    className: "row"
  }, /*#__PURE__*/React.createElement("div", {
    className: renderTimeComparisonDropdown ? 'col-sm-5' : 'col-sm-6'
  }, hasPagination ? /*#__PURE__*/React.createElement(_SelectPageSize.default, {
    total: resultsSize,
    current: resultCurrentPageSize,
    options: pageSizeOptions,
    selectRenderer: typeof selectPageSize === 'boolean' ? undefined : selectPageSize,
    onChange: setPageSize
  }) : null), searchInput ? /*#__PURE__*/React.createElement("div", {
    className: "col-sm-6"
  }, /*#__PURE__*/React.createElement(_GlobalFilter.default, {
    searchInput: typeof searchInput === 'boolean' ? undefined : searchInput,
    preGlobalFilteredRows: preGlobalFilteredRows,
    setGlobalFilter: setGlobalFilter,
    filterValue: filterValue
  })) : null, renderTimeComparisonDropdown ? /*#__PURE__*/React.createElement("div", {
    className: "col-sm-1",
    style: {
      float: 'right',
      marginTop: '6px'
    }
  }, renderTimeComparisonDropdown()) : null)) : null, wrapStickyTable ? wrapStickyTable(renderTable) : renderTable(), hasPagination && resultPageCount > 1 ? /*#__PURE__*/React.createElement(_Pagination.default, {
    ref: paginationRef,
    style: paginationStyle,
    maxPageItemCount: maxPageItemCount,
    pageCount: resultPageCount,
    currentPage: resultCurrentPage,
    onPageChange: resultOnPageChange
  }) : null);
});