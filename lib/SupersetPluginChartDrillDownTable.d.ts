/// <reference types="react" />
import { DataRecord } from '@superset-ui/core';
import { DrillDownTableTransformedProps } from './types';
import { DataTableProps } from './DataTable';
export default function SupersetPluginChartDrillDownTable<D extends DataRecord = DataRecord>(props: DrillDownTableTransformedProps<D> & {
    sticky?: DataTableProps<D>['sticky'];
}): import("react").JSX.Element;
//# sourceMappingURL=SupersetPluginChartDrillDownTable.d.ts.map