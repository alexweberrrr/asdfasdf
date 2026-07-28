/// <reference types="react" />
export type SizeOption = [number, string];
export interface SelectPageSizeRendererProps {
    current: number;
    options: SizeOption[];
    onChange: SelectPageSizeProps['onChange'];
}
declare function DefaultSelectRenderer({ current, options, onChange, }: SelectPageSizeRendererProps): import("react").JSX.Element;
export interface SelectPageSizeProps extends SelectPageSizeRendererProps {
    total?: number;
    selectRenderer?: typeof DefaultSelectRenderer;
    onChange: (pageSize: number) => void;
}
declare const _default: import("react").NamedExoticComponent<SelectPageSizeProps>;
export default _default;
//# sourceMappingURL=SelectPageSize.d.ts.map