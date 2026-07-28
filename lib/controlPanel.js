"use strict";

exports.__esModule = true;
exports.default = void 0;
var _chartControls = require("@superset-ui/chart-controls");
var _core = require("@superset-ui/core");
var _lodash = require("lodash");
var _consts = require("./consts");
var _types = require("./types");
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); } /* eslint-disable camelcase */ /**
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
function getQueryMode(controls) {
  var _controls$query_mode, _controls$all_columns;
  const mode = controls == null || (_controls$query_mode = controls.query_mode) == null ? void 0 : _controls$query_mode.value;
  if (mode === _core.QueryMode.Aggregate || mode === _core.QueryMode.Raw) {
    return mode;
  }
  const rawColumns = controls == null || (_controls$all_columns = controls.all_columns) == null ? void 0 : _controls$all_columns.value;
  const hasRawColumns = rawColumns && rawColumns.length > 0;
  return hasRawColumns ? _core.QueryMode.Raw : _core.QueryMode.Aggregate;
}

/**
 * Visibility check
 */
function isQueryMode(mode) {
  return ({
    controls
  }) => getQueryMode(controls) === mode;
}
const isAggMode = isQueryMode(_core.QueryMode.Aggregate);
const isRawMode = isQueryMode(_core.QueryMode.Raw);
const validateAggControlValues = (controls, values) => {
  const areControlsEmpty = values.every(val => (0, _core.ensureIsArray)(val).length === 0);
  return areControlsEmpty && isAggMode({
    controls
  }) ? [(0, _core.t)('Group By, Metrics or Percentage Metrics must have a value')] : [];
};
const queryMode = {
  type: 'RadioButtonControl',
  label: (0, _core.t)('Query mode'),
  default: null,
  options: [[_core.QueryMode.Aggregate, _chartControls.QueryModeLabel[_core.QueryMode.Aggregate]], [_core.QueryMode.Raw, _chartControls.QueryModeLabel[_core.QueryMode.Raw]]],
  mapStateToProps: ({
    controls
  }) => ({
    value: getQueryMode(controls)
  }),
  rerender: ['all_columns', 'groupby', 'metrics', 'percent_metrics']
};
const allColumnsControl = _extends({}, _chartControls.sharedControls.groupby, {
  label: (0, _core.t)('Columns'),
  description: (0, _core.t)('Columns to display'),
  multi: true,
  freeForm: true,
  allowAll: true,
  commaChoosesOption: false,
  optionRenderer: c => /*#__PURE__*/React.createElement(_chartControls.ColumnOption, {
    showType: true,
    column: c
  }),
  valueRenderer: c => /*#__PURE__*/React.createElement(_chartControls.ColumnOption, {
    column: c
  }),
  valueKey: 'column_name',
  mapStateToProps: ({
    datasource,
    controls
  }, controlState) => ({
    options: (datasource == null ? void 0 : datasource.columns) || [],
    queryMode: getQueryMode(controls),
    externalValidationErrors: isRawMode({
      controls
    }) && (0, _core.ensureIsArray)(controlState == null ? void 0 : controlState.value).length === 0 ? [(0, _core.t)('must have a value')] : []
  }),
  visibility: isRawMode,
  resetOnHide: false
});
const percentMetricsControl = _extends({}, _chartControls.sharedControls.metrics, {
  label: (0, _core.t)('Percentage metrics'),
  description: (0, _core.t)('Select one or many metrics to display, that will be displayed in the percentages of total. ' + 'Percentage metrics will be calculated only from data within the row limit. ' + 'You can use an aggregation function on a column or write custom SQL to create a percentage metric.'),
  visibility: isAggMode,
  resetOnHide: false,
  mapStateToProps: ({
    datasource,
    controls
  }, controlState) => {
    var _controls$groupby, _controls$metrics;
    return {
      columns: (datasource == null ? void 0 : datasource.columns) || [],
      savedMetrics: (0, _chartControls.defineSavedMetrics)(datasource),
      datasource,
      datasourceType: datasource == null ? void 0 : datasource.type,
      queryMode: getQueryMode(controls),
      externalValidationErrors: validateAggControlValues(controls, [(_controls$groupby = controls.groupby) == null ? void 0 : _controls$groupby.value, (_controls$metrics = controls.metrics) == null ? void 0 : _controls$metrics.value, controlState == null ? void 0 : controlState.value])
    };
  },
  rerender: ['groupby', 'metrics'],
  default: [],
  validators: []
});

/**
 * Generate comparison column names for a given column.
 */
const generateComparisonColumns = colname => [`${(0, _core.t)('Main')} ${colname}`, `# ${colname}`, `△ ${colname}`, `% ${colname}`];
/**
 * Generate column types for the comparison columns.
 */
const generateComparisonColumnTypes = count => Array(count).fill(_core.GenericDataType.Numeric);
const processComparisonColumns = (columns, suffix) => columns.map(col => {
  if (!col.label.includes(suffix)) {
    return [{
      label: `${(0, _core.t)('Main')} ${col.label}`,
      value: `${(0, _core.t)('Main')} ${col.value}`
    }, {
      label: `# ${col.label}`,
      value: `# ${col.value}`
    }, {
      label: `△ ${col.label}`,
      value: `△ ${col.value}`
    }, {
      label: `% ${col.label}`,
      value: `% ${col.value}`
    }];
  }
  return [];
}).flat();
const config = {
  controlPanelSections: [{
    label: (0, _core.t)('Query'),
    expanded: true,
    controlSetRows: [[{
      name: 'query_mode',
      config: queryMode
    }], [{
      name: 'groupby',
      override: {
        visibility: isAggMode,
        resetOnHide: false,
        mapStateToProps: (state, controlState) => {
          var _sharedControls$group, _originalMapStateToPr, _controls$metrics2, _controls$percent_met;
          const {
            controls
          } = state;
          const originalMapStateToProps = _chartControls.sharedControls == null || (_sharedControls$group = _chartControls.sharedControls.groupby) == null ? void 0 : _sharedControls$group.mapStateToProps;
          const newState = (_originalMapStateToPr = originalMapStateToProps == null ? void 0 : originalMapStateToProps(state, controlState)) != null ? _originalMapStateToPr : {};
          newState.externalValidationErrors = validateAggControlValues(controls, [(_controls$metrics2 = controls.metrics) == null ? void 0 : _controls$metrics2.value, (_controls$percent_met = controls.percent_metrics) == null ? void 0 : _controls$percent_met.value, controlState.value]);
          return newState;
        },
        rerender: ['metrics', 'percent_metrics']
      }
    }], [{
      name: 'time_grain_sqla',
      config: _extends({}, _chartControls.sharedControls.time_grain_sqla, {
        visibility: ({
          controls
        }) => {
          var _controls$groupby2;
          const dttmLookup = Object.fromEntries((0, _core.ensureIsArray)(controls == null || (_controls$groupby2 = controls.groupby) == null ? void 0 : _controls$groupby2.options).map(option => [option.column_name, option.is_dttm]));
          return (0, _core.ensureIsArray)(controls == null ? void 0 : controls.groupby.value).map(selection => {
            if ((0, _core.isAdhocColumn)(selection)) {
              return true;
            }
            if ((0, _core.isPhysicalColumn)(selection)) {
              return !!dttmLookup[selection];
            }
            return false;
          }).some(Boolean);
        }
      })
    }, 'temporal_columns_lookup'], [{
      name: 'metrics',
      override: {
        validators: [],
        visibility: isAggMode,
        resetOnHide: false,
        mapStateToProps: ({
          controls,
          datasource,
          form_data
        }, controlState) => {
          var _datasource$columns$, _columns, _controls$groupby3, _controls$percent_met2;
          return {
            columns: datasource != null && (_datasource$columns$ = datasource.columns[0]) != null && _datasource$columns$.hasOwnProperty('filterable') ? datasource == null || (_columns = datasource.columns) == null ? void 0 : _columns.filter(c => c.filterable) : datasource == null ? void 0 : datasource.columns,
            savedMetrics: (0, _chartControls.defineSavedMetrics)(datasource),
            // current active adhoc metrics
            selectedMetrics: form_data.metrics || (form_data.metric ? [form_data.metric] : []),
            datasource,
            externalValidationErrors: validateAggControlValues(controls, [(_controls$groupby3 = controls.groupby) == null ? void 0 : _controls$groupby3.value, (_controls$percent_met2 = controls.percent_metrics) == null ? void 0 : _controls$percent_met2.value, controlState.value])
          };
        },
        rerender: ['groupby', 'percent_metrics']
      }
    }, {
      name: 'all_columns',
      config: allColumnsControl
    }], [{
      name: 'percent_metrics',
      config: percentMetricsControl
    }], ['adhoc_filters'], [{
      name: 'timeseries_limit_metric',
      override: {
        visibility: isAggMode,
        resetOnHide: false
      }
    }, {
      name: 'order_by_cols',
      config: {
        type: 'SelectControl',
        label: (0, _core.t)('Ordering'),
        description: (0, _core.t)('Order results by selected columns'),
        multi: true,
        default: [],
        mapStateToProps: ({
          datasource
        }) => ({
          choices: datasource != null && datasource.hasOwnProperty('order_by_choices') ? datasource == null ? void 0 : datasource.order_by_choices : (datasource == null ? void 0 : datasource.columns) || []
        }),
        visibility: isRawMode,
        resetOnHide: false
      }
    }], [{
      name: 'order_desc',
      config: {
        type: 'CheckboxControl',
        label: (0, _core.t)('Sort descending'),
        default: true,
        description: (0, _core.t)('If enabled, this control sorts the results/values descending, otherwise it sorts the results ascending.'),
        visibility: ({
          controls
        }) => {
          var _controls$timeseries_;
          const hasSortMetric = Boolean(controls == null || (_controls$timeseries_ = controls.timeseries_limit_metric) == null ? void 0 : _controls$timeseries_.value);
          return hasSortMetric && isAggMode({
            controls
          });
        },
        resetOnHide: false
      }
    }], [{
      name: 'server_pagination',
      config: {
        type: 'CheckboxControl',
        label: (0, _core.t)('Server pagination'),
        description: (0, _core.t)('Enable server side pagination of results (experimental feature)'),
        default: false
      }
    }], [{
      name: 'row_limit',
      override: {
        default: 1000,
        visibility: ({
          controls
        }) => {
          var _controls$server_pagi;
          return !(controls != null && (_controls$server_pagi = controls.server_pagination) != null && _controls$server_pagi.value);
        }
      }
    }, {
      name: 'server_page_length',
      config: {
        type: 'SelectControl',
        freeForm: true,
        label: (0, _core.t)('Server Page Length'),
        default: 10,
        choices: _consts.PAGE_SIZE_OPTIONS,
        description: (0, _core.t)('Rows per page, 0 means no pagination'),
        visibility: ({
          controls
        }) => {
          var _controls$server_pagi2;
          return Boolean(controls == null || (_controls$server_pagi2 = controls.server_pagination) == null ? void 0 : _controls$server_pagi2.value);
        }
      }
    }], [{
      name: 'show_totals',
      config: {
        type: 'CheckboxControl',
        label: (0, _core.t)('Show summary'),
        default: false,
        description: (0, _core.t)('Show total aggregations of selected metrics. Note that row limit does not apply to the result.'),
        visibility: isAggMode,
        resetOnHide: false
      }
    }]]
  }, {
    label: (0, _core.t)('Options'),
    expanded: true,
    controlSetRows: [[{
      name: 'table_timestamp_format',
      config: {
        type: 'SelectControl',
        freeForm: true,
        label: (0, _core.t)('Timestamp format'),
        default: _core.SMART_DATE_ID,
        renderTrigger: true,
        clearable: false,
        choices: _chartControls.D3_TIME_FORMAT_OPTIONS,
        description: (0, _core.t)('D3 time format for datetime columns')
      }
    }], [{
      name: 'page_length',
      config: {
        type: 'SelectControl',
        freeForm: true,
        renderTrigger: true,
        label: (0, _core.t)('Page length'),
        default: null,
        choices: _consts.PAGE_SIZE_OPTIONS,
        description: (0, _core.t)('Rows per page, 0 means no pagination'),
        visibility: ({
          controls
        }) => {
          var _controls$server_pagi3;
          return !(controls != null && (_controls$server_pagi3 = controls.server_pagination) != null && _controls$server_pagi3.value);
        }
      }
    }, null], [{
      name: 'include_search',
      config: {
        type: 'CheckboxControl',
        label: (0, _core.t)('Search box'),
        renderTrigger: true,
        default: false,
        description: (0, _core.t)('Whether to include a client-side search box')
      }
    }], [{
      name: 'allow_rearrange_columns',
      config: {
        type: 'CheckboxControl',
        label: (0, _core.t)('Allow columns to be rearranged'),
        renderTrigger: true,
        default: false,
        description: (0, _core.t)("Allow end user to drag-and-drop column headers to rearrange them. Note their changes won't persist for the next time they open the chart."),
        visibility: ({
          controls
        }) => {
          var _controls$time_compar;
          return (0, _lodash.isEmpty)(controls == null || (_controls$time_compar = controls.time_compare) == null ? void 0 : _controls$time_compar.value);
        }
      }
    }], [{
      name: 'allow_render_html',
      config: {
        type: 'CheckboxControl',
        label: (0, _core.t)('Render columns in HTML format'),
        renderTrigger: true,
        default: true,
        description: (0, _core.t)('Renders table cells as HTML when applicable. For example, HTML <a> tags will be rendered as hyperlinks.')
      }
    }], [{
      name: 'column_config',
      config: {
        type: 'ColumnConfigControl',
        label: (0, _core.t)('Customize columns'),
        description: (0, _core.t)('Further customize how to display each column'),
        width: 400,
        height: 320,
        renderTrigger: true,
        shouldMapStateToProps() {
          return true;
        },
        mapStateToProps(explore, _, chart) {
          var _explore$controls, _chart$queriesRespons, _chart$queriesRespons2;
          const timeComparisonStatus = !(0, _lodash.isEmpty)(explore == null || (_explore$controls = explore.controls) == null || (_explore$controls = _explore$controls.time_compare) == null ? void 0 : _explore$controls.value);
          const {
            colnames: _colnames,
            coltypes: _coltypes
          } = (_chart$queriesRespons = chart == null || (_chart$queriesRespons2 = chart.queriesResponse) == null ? void 0 : _chart$queriesRespons2[0]) != null ? _chart$queriesRespons : {};
          let colnames = _colnames || [];
          let coltypes = _coltypes || [];
          if (timeComparisonStatus) {
            /**
             * Replace numeric columns with sets of comparison columns.
             */
            const updatedColnames = [];
            const updatedColtypes = [];
            colnames.forEach((colname, index) => {
              if (coltypes[index] === _core.GenericDataType.Numeric) {
                updatedColnames.push(...generateComparisonColumns(colname));
                updatedColtypes.push(...generateComparisonColumnTypes(4));
              } else {
                updatedColnames.push(colname);
                updatedColtypes.push(coltypes[index]);
              }
            });
            colnames = updatedColnames;
            coltypes = updatedColtypes;
          }
          return {
            columnsPropsObject: {
              colnames,
              coltypes
            }
          };
        }
      }
    }]]
  }, {
    label: (0, _core.t)('Visual formatting'),
    expanded: true,
    controlSetRows: [[{
      name: 'show_cell_bars',
      config: {
        type: 'CheckboxControl',
        label: (0, _core.t)('Show Cell bars'),
        renderTrigger: true,
        default: true,
        description: (0, _core.t)('Whether to display a bar chart background in table columns')
      }
    }], [{
      name: 'align_pn',
      config: {
        type: 'CheckboxControl',
        label: (0, _core.t)('Align +/-'),
        renderTrigger: true,
        default: false,
        description: (0, _core.t)('Whether to align background charts with both positive and negative values at 0')
      }
    }], [{
      name: 'color_pn',
      config: {
        type: 'CheckboxControl',
        label: (0, _core.t)('add colors to cell bars for +/-'),
        renderTrigger: true,
        default: true,
        description: (0, _core.t)('Whether to colorize numeric values by whether they are positive or negative')
      }
    }], [{
      name: 'comparison_color_enabled',
      config: {
        type: 'CheckboxControl',
        label: (0, _core.t)('basic conditional formatting'),
        renderTrigger: true,
        visibility: ({
          controls
        }) => {
          var _controls$time_compar2;
          return !(0, _lodash.isEmpty)(controls == null || (_controls$time_compar2 = controls.time_compare) == null ? void 0 : _controls$time_compar2.value);
        },
        default: false,
        description: (0, _core.t)('This will be applied to the whole table. Arrows (↑ and ↓) will be added to ' + 'main columns for increase and decrease. Basic conditional formatting can be ' + 'overwritten by conditional formatting below.')
      }
    }], [{
      name: 'comparison_color_scheme',
      config: {
        type: 'SelectControl',
        label: (0, _core.t)('color type'),
        default: _types.ColorSchemeEnum.Green,
        renderTrigger: true,
        choices: [[_types.ColorSchemeEnum.Green, 'Green for increase, red for decrease'], [_types.ColorSchemeEnum.Red, 'Red for increase, green for decrease']],
        visibility: ({
          controls
        }) => {
          var _controls$time_compar3, _controls$comparison_;
          return !(0, _lodash.isEmpty)(controls == null || (_controls$time_compar3 = controls.time_compare) == null ? void 0 : _controls$time_compar3.value) && Boolean(controls == null || (_controls$comparison_ = controls.comparison_color_enabled) == null ? void 0 : _controls$comparison_.value);
        },
        description: (0, _core.t)('Adds color to the chart symbols based on the positive or ' + 'negative change from the comparison value.')
      }
    }], [{
      name: 'conditional_formatting',
      config: {
        type: 'ConditionalFormattingControl',
        renderTrigger: true,
        label: (0, _core.t)('Custom Conditional Formatting'),
        extraColorChoices: [{
          value: _types.ColorSchemeEnum.Green,
          label: (0, _core.t)('Green for increase, red for decrease')
        }, {
          value: _types.ColorSchemeEnum.Red,
          label: (0, _core.t)('Red for increase, green for decrease')
        }],
        description: (0, _core.t)('Apply conditional color formatting to numeric columns'),
        shouldMapStateToProps() {
          return true;
        },
        mapStateToProps(explore, _, chart) {
          var _explore$datasource, _explore$datasource2, _explore$datasource$c, _explore$datasource3, _chart$queriesRespons3, _chart$queriesRespons4, _explore$controls2, _ensureIsArray$, _explore$controls3;
          const verboseMap = explore != null && (_explore$datasource = explore.datasource) != null && _explore$datasource.hasOwnProperty('verbose_map') ? explore == null || (_explore$datasource2 = explore.datasource) == null ? void 0 : _explore$datasource2.verbose_map : (_explore$datasource$c = explore == null || (_explore$datasource3 = explore.datasource) == null ? void 0 : _explore$datasource3.columns) != null ? _explore$datasource$c : {};
          const chartStatus = chart == null ? void 0 : chart.chartStatus;
          const {
            colnames,
            coltypes
          } = (_chart$queriesRespons3 = chart == null || (_chart$queriesRespons4 = chart.queriesResponse) == null ? void 0 : _chart$queriesRespons4[0]) != null ? _chart$queriesRespons3 : {};
          const numericColumns = Array.isArray(colnames) && Array.isArray(coltypes) ? colnames.filter((colname, index) => coltypes[index] === _core.GenericDataType.Numeric).map(colname => {
            var _verboseMap$colname;
            return {
              value: colname,
              label: Array.isArray(verboseMap) ? colname : (_verboseMap$colname = verboseMap[colname]) != null ? _verboseMap$colname : colname
            };
          }) : [];
          const columnOptions = explore != null && (_explore$controls2 = explore.controls) != null && (_explore$controls2 = _explore$controls2.time_compare) != null && _explore$controls2.value ? processComparisonColumns(numericColumns || [], ((_ensureIsArray$ = (0, _core.ensureIsArray)(explore == null || (_explore$controls3 = explore.controls) == null || (_explore$controls3 = _explore$controls3.time_compare) == null ? void 0 : _explore$controls3.value)[0]) == null ? void 0 : _ensureIsArray$.toString()) || '') : numericColumns;
          return {
            removeIrrelevantConditions: chartStatus === 'success',
            columnOptions,
            verboseMap
          };
        }
      }
    }]]
  }, _extends({}, _chartControls.sections.timeComparisonControls({
    multi: false,
    showCalculationType: false,
    showFullChoices: false
  }), {
    visibility: isAggMode
  })],
  formDataOverrides: formData => _extends({}, formData, {
    metrics: (0, _chartControls.getStandardizedControls)().popAllMetrics(),
    groupby: (0, _chartControls.getStandardizedControls)().popAllColumns()
  })
};
var _default = exports.default = config;