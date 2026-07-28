"use strict";

exports.__esModule = true;
exports.ReducerActions = void 0;
exports.default = useSticky;
var _react = require("react");
var _getScrollBarSize = _interopRequireDefault(require("../utils/getScrollBarSize"));
var _needScrollBar = _interopRequireDefault(require("../utils/needScrollBar"));
var _useMountedMemo = _interopRequireDefault(require("../utils/useMountedMemo"));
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
let ReducerActions = exports.ReducerActions = /*#__PURE__*/function (ReducerActions) {
  ReducerActions["Init"] = "init";
  // this is from global reducer
  ReducerActions["SetStickyState"] = "setStickyState";
  return ReducerActions;
}({});
const sum = (a, b) => a + b;
const mergeStyleProp = (node, style) => ({
  style: _extends({}, node.props.style, style)
});
const fixedTableLayout = {
  tableLayout: 'fixed'
};

/**
 * An HOC for generating sticky header and fixed-height scrollable area
 */
function StickyWrap({
  sticky = {},
  width: maxWidth,
  height: maxHeight,
  children: table,
  setStickyState
}) {
  if (!table || table.type !== 'table') {
    throw new Error('<StickyWrap> must have only one <table> element as child');
  }
  let thead;
  let tbody;
  let tfoot;
  _react.Children.forEach(table.props.children, node => {
    if (!node) {
      return;
    }
    if (node.type === 'thead') {
      thead = node;
    } else if (node.type === 'tbody') {
      tbody = node;
    } else if (node.type === 'tfoot') {
      tfoot = node;
    }
  });
  if (!thead || !tbody) {
    throw new Error('<table> in <StickyWrap> must contain both thead and tbody.');
  }
  const columnCount = (0, _react.useMemo)(() => {
    var _thead;
    const headerRows = _react.Children.toArray((_thead = thead) == null ? void 0 : _thead.props.children).pop();
    return headerRows.props.children.length;
  }, [thead]);
  const theadRef = (0, _react.useRef)(null); // original thead for layout computation
  const tfootRef = (0, _react.useRef)(null); // original tfoot for layout computation
  const scrollHeaderRef = (0, _react.useRef)(null); // fixed header
  const scrollFooterRef = (0, _react.useRef)(null); // fixed footer
  const scrollBodyRef = (0, _react.useRef)(null); // main body

  const scrollBarSize = (0, _getScrollBarSize.default)();
  const {
    bodyHeight,
    columnWidths
  } = sticky;
  const needSizer = !columnWidths || sticky.width !== maxWidth || sticky.height !== maxHeight || sticky.setStickyState !== setStickyState;

  // update scrollable area and header column sizes when mounted
  (0, _react.useLayoutEffect)(() => {
    var _bodyThead$childNodes, _bodyThead$childNodes2;
    if (!theadRef.current) {
      return;
    }
    const bodyThead = theadRef.current;
    const theadHeight = bodyThead.clientHeight;
    const tfootHeight = tfootRef.current ? tfootRef.current.clientHeight : 0;
    if (!theadHeight) {
      return;
    }
    const fullTableHeight = bodyThead.parentNode.clientHeight;
    // instead of always using the first tr, we use the last one to support
    // multi-level headers assuming the last one is the more detailed one
    const ths = (_bodyThead$childNodes = bodyThead.childNodes) == null ? void 0 : _bodyThead$childNodes[((_bodyThead$childNodes2 = bodyThead.childNodes) == null ? void 0 : _bodyThead$childNodes2.length) - 1 || 0].childNodes;
    const widths = Array.from(ths).map(th => {
      var _th$getBoundingClient;
      return ((_th$getBoundingClient = th.getBoundingClientRect()) == null ? void 0 : _th$getBoundingClient.width) || th.clientWidth;
    });
    const [hasVerticalScroll, hasHorizontalScroll] = (0, _needScrollBar.default)({
      width: maxWidth,
      height: maxHeight - theadHeight - tfootHeight,
      innerHeight: fullTableHeight,
      innerWidth: widths.reduce(sum),
      scrollBarSize
    });
    // real container height, include table header, footer and space for
    // horizontal scroll bar
    const realHeight = Math.min(maxHeight, hasHorizontalScroll ? fullTableHeight + scrollBarSize : fullTableHeight);
    setStickyState({
      hasVerticalScroll,
      hasHorizontalScroll,
      setStickyState,
      width: maxWidth,
      height: maxHeight,
      realHeight,
      tableHeight: fullTableHeight,
      bodyHeight: realHeight - theadHeight - tfootHeight,
      columnWidths: widths
    });
  }, [maxWidth, maxHeight, setStickyState, scrollBarSize]);
  let sizerTable;
  let headerTable;
  let footerTable;
  let bodyTable;
  if (needSizer) {
    const theadWithRef = /*#__PURE__*/(0, _react.cloneElement)(thead, {
      ref: theadRef
    });
    const tfootWithRef = tfoot && /*#__PURE__*/(0, _react.cloneElement)(tfoot, {
      ref: tfootRef
    });
    sizerTable = /*#__PURE__*/React.createElement("div", {
      key: "sizer",
      style: {
        height: maxHeight,
        overflow: 'auto',
        visibility: 'hidden',
        scrollbarGutter: 'stable'
      },
      role: "presentation"
    }, /*#__PURE__*/(0, _react.cloneElement)(table, {
      role: 'presentation'
    }, theadWithRef, tbody, tfootWithRef));
  }

  // reuse previously column widths, will be updated by `useLayoutEffect` above
  const colWidths = columnWidths == null ? void 0 : columnWidths.slice(0, columnCount);
  if (colWidths && bodyHeight) {
    const colgroup = /*#__PURE__*/React.createElement("colgroup", null, colWidths.map((w, i) =>
    /*#__PURE__*/
    // eslint-disable-next-line react/no-array-index-key
    React.createElement("col", {
      key: i,
      width: w
    })));
    headerTable = /*#__PURE__*/React.createElement("div", {
      key: "header",
      ref: scrollHeaderRef,
      style: {
        overflow: 'hidden',
        scrollbarGutter: 'stable'
      },
      role: "presentation"
    }, /*#__PURE__*/(0, _react.cloneElement)(/*#__PURE__*/(0, _react.cloneElement)(table, {
      role: 'presentation'
    }), mergeStyleProp(table, fixedTableLayout), colgroup, thead), headerTable);
    footerTable = tfoot && /*#__PURE__*/React.createElement("div", {
      key: "footer",
      ref: scrollFooterRef,
      style: {
        overflow: 'hidden',
        scrollbarGutter: 'stable'
      },
      role: "presentation"
    }, /*#__PURE__*/(0, _react.cloneElement)(/*#__PURE__*/(0, _react.cloneElement)(table, {
      role: 'presentation'
    }), mergeStyleProp(table, fixedTableLayout), colgroup, tfoot), footerTable);
    const onScroll = e => {
      if (scrollHeaderRef.current) {
        scrollHeaderRef.current.scrollLeft = e.currentTarget.scrollLeft;
      }
      if (scrollFooterRef.current) {
        scrollFooterRef.current.scrollLeft = e.currentTarget.scrollLeft;
      }
    };
    bodyTable = /*#__PURE__*/React.createElement("div", {
      key: "body",
      ref: scrollBodyRef,
      style: {
        height: bodyHeight,
        overflow: 'auto',
        scrollbarGutter: 'stable'
      },
      onScroll: sticky.hasHorizontalScroll ? onScroll : undefined,
      role: "presentation"
    }, /*#__PURE__*/(0, _react.cloneElement)(/*#__PURE__*/(0, _react.cloneElement)(table, {
      role: 'presentation'
    }), mergeStyleProp(table, fixedTableLayout), colgroup, tbody));
  }
  return /*#__PURE__*/React.createElement("div", {
    style: {
      width: maxWidth,
      height: sticky.realHeight || maxHeight,
      overflow: 'hidden'
    },
    role: "table"
  }, headerTable, bodyTable, footerTable, sizerTable);
}
function useInstance(instance) {
  const {
    dispatch,
    state: {
      sticky
    },
    data,
    page,
    rows,
    allColumns,
    getTableSize = () => undefined
  } = instance;
  const setStickyState = (0, _react.useCallback)(size => {
    dispatch({
      type: ReducerActions.SetStickyState,
      size
    });
  },
  // turning pages would also trigger a resize
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [dispatch, getTableSize, page, rows]);
  const useStickyWrap = renderer => {
    const {
      width,
      height
    } = (0, _useMountedMemo.default)(getTableSize, [getTableSize]) || sticky;
    // only change of data should trigger re-render
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const table = (0, _react.useMemo)(renderer, [page, rows, allColumns]);
    (0, _react.useLayoutEffect)(() => {
      if (!width || !height) {
        setStickyState();
      }
    }, [width, height]);
    if (!width || !height) {
      return null;
    }
    if (data.length === 0) {
      return table;
    }
    return /*#__PURE__*/React.createElement(StickyWrap, {
      width: width,
      height: height,
      sticky: sticky,
      setStickyState: setStickyState
    }, table);
  };
  Object.assign(instance, {
    setStickyState,
    wrapStickyTable: useStickyWrap
  });
}
function useSticky(hooks) {
  hooks.useInstance.push(useInstance);
  hooks.stateReducers.push((newState, action_, prevState) => {
    const action = action_;
    if (action.type === ReducerActions.Init) {
      return _extends({}, newState, {
        sticky: _extends({}, prevState == null ? void 0 : prevState.sticky)
      });
    }
    if (action.type === ReducerActions.SetStickyState) {
      const {
        size
      } = action;
      if (!size) {
        return _extends({}, newState);
      }
      return _extends({}, newState, {
        sticky: _extends({}, prevState == null ? void 0 : prevState.sticky, newState == null ? void 0 : newState.sticky, action.size)
      });
    }
    return newState;
  });
}
useSticky.pluginName = 'useSticky';