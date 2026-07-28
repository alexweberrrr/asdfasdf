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
import { ReactNode, ReactElement, ComponentPropsWithRef } from 'react';
import { Hooks } from 'react-table';
type ReactElementWithChildren<T extends keyof JSX.IntrinsicElements, C extends ReactNode = ReactNode> = ReactElement<ComponentPropsWithRef<T> & {
    children: C;
}, T>;
type Th = ReactElementWithChildren<'th'>;
type Td = ReactElementWithChildren<'td'>;
type TrWithTh = ReactElementWithChildren<'tr', Th[]>;
type TrWithTd = ReactElementWithChildren<'tr', Td[]>;
type Thead = ReactElementWithChildren<'thead', TrWithTh>;
type Tbody = ReactElementWithChildren<'tbody', TrWithTd>;
type Tfoot = ReactElementWithChildren<'tfoot', TrWithTd>;
type Col = ReactElementWithChildren<'col', null>;
type ColGroup = ReactElementWithChildren<'colgroup', Col>;
export type Table = ReactElementWithChildren<'table', (Thead | Tbody | Tfoot | ColGroup)[]>;
export type TableRenderer = () => Table;
export type GetTableSize = () => Partial<StickyState> | undefined;
export type SetStickyState = (size?: Partial<StickyState>) => void;
export declare enum ReducerActions {
    Init = "init",
    SetStickyState = "setStickyState"
}
export type ReducerAction<T extends string, P extends Record<string, unknown>> = P & {
    type: T;
};
export type ColumnWidths = number[];
export interface StickyState {
    width?: number;
    height?: number;
    realHeight?: number;
    bodyHeight?: number;
    tableHeight?: number;
    columnWidths?: ColumnWidths;
    hasHorizontalScroll?: boolean;
    hasVerticalScroll?: boolean;
    rendering?: boolean;
    setStickyState?: SetStickyState;
}
export interface UseStickyTableOptions {
    getTableSize?: GetTableSize;
}
export interface UseStickyInstanceProps {
    wrapStickyTable: (renderer: TableRenderer) => ReactNode;
    setStickyState: SetStickyState;
}
export type UseStickyState = {
    sticky: StickyState;
};
declare function useSticky<D extends object>(hooks: Hooks<D>): void;
declare namespace useSticky {
    var pluginName: string;
}
export default useSticky;
//# sourceMappingURL=useSticky.d.ts.map