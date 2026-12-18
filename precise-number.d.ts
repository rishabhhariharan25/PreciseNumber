export type PrecisionMode = 'binary' | 'decimal';
export type MathOperation = '+' | '-' | '*' | '×' | '/' | '÷';
/**
 * @typedef {'binary' | 'decimal'} PrecisionMode
 * @typedef {'+' | '-' | '*' | '×' | '/' | '÷'} MathOperation
 */
/**
 * Error thrown when an unsupported arithmetic operator is passed to `preciseCalc`.
 */
export declare class UnsupportedOperationError extends Error {
    /**
     * @param {string} operation - The invalid operation symbol.
     */
    constructor(operation: string);
}
/**
 * Lightweight arbitrary-precision decimal and standard binary number wrapper.
 */
export declare class PreciseNumber {
    /** @type {PrecisionMode} */
    mode: PrecisionMode;
    /** @type {bigint | undefined} */
    base: bigint | undefined;
    /** @type {number | undefined} */
    exponent: number | undefined;
    /** @type {number | undefined} */
    value: number | undefined;
    /**
     * @param {number | string | bigint} value - The numeric value to wrap.
     * @param {PrecisionMode} [mode='decimal'] - Calculation mode (`'binary'` or `'decimal'`).
     */
    constructor(value: number | string | bigint, mode?: PrecisionMode);
    /**
     * Performs arithmetic between this `PreciseNumber` and another instance.
     *
     * @param {PreciseNumber | number | string} other - The second operand.
     * @param {MathOperation} operation - Operator (`'+'`, `'-'`, `'*'`, `'×'`, `'/'`, `'÷'`).
     * @returns {PreciseNumber} A new `PreciseNumber` containing the result.
     * @throws {UnsupportedOperationError} If `operation` is not supported.
     * @throws {RangeError} If dividing by zero in decimal mode.
     */
    preciseCalc(other: PreciseNumber | number | string, operation: MathOperation): PreciseNumber;
    /**
     * @param {PreciseNumber | number | string} addend
     * @returns {PreciseNumber}
     */
    add(addend: PreciseNumber | number | string): PreciseNumber;
    /**
     * @param {PreciseNumber | number | string} subtrahend
     * @returns {PreciseNumber}
     */
    sub(subtrahend: PreciseNumber | number | string): PreciseNumber;
    /**
     * @param {PreciseNumber | number | string} factor
     * @returns {PreciseNumber}
     */
    mul(factor: PreciseNumber | number | string): PreciseNumber;
    /**
     * @param {PreciseNumber | number | string} divisor
     * @returns {PreciseNumber}
     */
    div(divisor: PreciseNumber | number | string): PreciseNumber;
    /**
     * Formats the number as a string without floating-point rounding artifacts.
     *
     * @param {boolean} [debug=false] - Appends mode and precision warnings when `true`.
     * @returns {string}
     */
    toString(debug?: boolean): string;
}
