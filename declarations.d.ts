
declare module 'react' {
  export type FC<P = {}> = (props: P) => any;
  export function useState<T>(initialState: T | (() => T)): [T, (newState: T | ((prevState: T) => T)) => void];
  export function useEffect(effect: () => void | (() => void), deps?: any[]): void;
  export function useCallback<T extends (...args: any[]) => any>(callback: T, deps: any[]): T;
  export function useMemo<T>(factory: () => T, deps: any[]): T;
  export function useRef<T>(initialValue: T): { current: T };
  export type FormEvent<T = any> = {
    preventDefault(): void;
    target: T;
  };
  export type ReactNode = any;
  export const Fragment: any;
  export const StrictMode: any;
}

declare module 'react-dom' {
  export const createRoot: any;
  export const render: any;
}

declare module 'react-dom/client' {
  export const createRoot: any;
}

declare module 'jspdf' {
  // Fix: Use interface instead of class to avoid "Duplicate identifier" error when augmenting jspdf.
  // This allows merging with the existing class definition while adding missing methods like 'output'.
  export interface jsPDF {
    save(filename: string): void;
    // Fix: Add output method to jsPDF declaration to allow generating Blob for sharing features.
    output(type?: string): any;
    text(text: string, x: number, y: number, options?: any): void;
    setFontSize(size: number): void;
    setFont(fontName: string, fontStyle?: string): void;
    setTextColor(r: number, g: number, b: number): void;
    setFillColor(r: number, g: number, b: number): void;
    rect(x: number, y: number, w: number, h: number, style?: string): void;
  }
}

declare module 'jspdf-autotable' {
  export default function autoTable(doc: any, options: any): void;
}
