// @ts-check

/**
 * @typedef {'binary' | 'decimal'} PrecisionMode
 * @typedef {'+' | '-' | '*' | '×' | '/' | '÷'} MathOperation
 */

/**
 * Error thrown when an unsupported arithmetic operator is passed to `preciseCalc`.
 */
export class UnsupportedOperationError extends Error {
    /**
     * @param {string} operation - The invalid operation symbol.
     */
    constructor(operation) {
        super(`Unsupported operation: ${operation}`);
        this.name = 'UnsupportedOperationError';
    }
}

/**
 * Lightweight arbitrary-precision decimal and standard binary number wrapper.
 */
export class PreciseNumber {             
    /**
     * @param {number | string | bigint} value - The numeric value to wrap.
     * @param {PrecisionMode} [mode='decimal'] - Calculation mode (`'binary'` or `'decimal'`).
     */
    constructor(value, mode = 'decimal') {                 
        /** @type {PrecisionMode} */
        this.mode = mode; // 'binary' or 'decimal'              
        if (this.mode === 'decimal') {                 
            const stringValue = value.toString();                 
            if (stringValue.includes('.')) {                     
                const [decimalPart, fractionalPart] = stringValue.split('.');                     
                /** @type {bigint | undefined} */
                this.base = BigInt(decimalPart + fractionalPart);                     
                /** @type {number | undefined} */
                this.exponent = -fractionalPart.length;                 
            } else {                     
                this.base = BigInt(value);                     
                this.exponent = 0;                 
            }                 
        } else {                 
            /** @type {number | undefined} */
            this.value = Number(value);                 
        }             
    }              

    /**
     * Performs arithmetic between this `PreciseNumber` and another instance.
     *
     * @param {PreciseNumber | number | string} other - The second operand.
     * @param {MathOperation} operation - Operator (`'+'`, `'-'`, `'*'`, `'×'`, `'/'`, `'÷'`).
     * @returns {PreciseNumber} A new `PreciseNumber` containing the result.
     * @throws {UnsupportedOperationError} If `operation` is not supported.
     * @throws {RangeError} If dividing by zero in decimal mode.
     */
    preciseCalc(other, operation) { 
        if(typeof other === "number" || typeof other === "string") { other=new PreciseNumber(other);}                
        if (this.mode === 'binary' && other.mode === 'binary') {                 
            if (operation === '+') return new PreciseNumber(Number(this.value) + Number(other.value), 'binary'); 
            else if (operation === '-') return new PreciseNumber(Number(this.value) - Number(other.value), 'binary');
            else if (operation === '*' || operation === '×') return new PreciseNumber(Number(this.value) * Number(other.value), 'binary');
            else if (operation === '/' || operation === '÷') return new PreciseNumber(Number(this.value) / Number(other.value), 'binary');                
            else throw new UnsupportedOperationError(operation);
        }                  

        const num1 = this.mode === 'decimal' ? this : new PreciseNumber(Number(this.value), 'decimal');                 
        const num2 = other.mode === 'decimal' ? other : new PreciseNumber(Number(other.value), 'decimal');                  
        const exp1 = num1.exponent ?? 0;
        const exp2 = num2.exponent ?? 0;
        const base1 = num1.base ?? 0n;
        const base2 = num2.base ?? 0n;

        let targetExp = Math.min(exp1, exp2);                        
        const scale1 = 10n ** BigInt(exp1 - targetExp);                 
        const scale2 = 10n ** BigInt(exp2 - targetExp);
        /** @type {bigint} */
        let newBase;
        switch(operation) {                               
            case '+': newBase = (base1 * BigInt(scale1)) + (base2 * BigInt(scale2)); break;
            case '-': newBase = (base1 * BigInt(scale1)) - (base2 * BigInt(scale2)); break;
            case '*': case '×': 
                newBase = base1 * base2; 
                targetExp = exp1 + exp2;
                break;
            case '/': case '÷':
                if(base2 === 0n) throw new RangeError('Division by zero');
                newBase = (base1 * (10n ** 22n)) / base2;
                targetExp = exp1 - exp2 - 22;
                break;
            default: throw new UnsupportedOperationError(operation);
        }
        const result = new PreciseNumber(0, 'decimal');
        result.base = newBase;
        result.exponent = targetExp;
        return result;
    }   
    
    /**
     * @param {PreciseNumber | number | string} addend
     * @returns {PreciseNumber}
     */
    add(addend) {return(this.preciseCalc(addend, '+'));}
    /**
     * @param {PreciseNumber | number | string} subtrahend
     * @returns {PreciseNumber}
     */
    sub(subtrahend){return(this.preciseCalc(subtrahend, '-'))}
    /**
     * @param {PreciseNumber | number | string} factor
     * @returns {PreciseNumber}
     */
    mul(factor) {return(this.preciseCalc(factor, '*'));}
    /**
     * @param {PreciseNumber | number | string} divisor
     * @returns {PreciseNumber}
     */
    div(divisor){return(this.preciseCalc(divisor, '/'));}

    /**
     * Formats the number as a string without floating-point rounding artifacts.
     *
     * @param {boolean} [debug=false] - Appends mode and precision warnings when `true`.
     * @returns {string}
     */
    toString(debug = false) {                 
        if (this.mode === 'decimal') {
            const base = this.base ?? 0n;
            const exponent = this.exponent ?? 0;
            // Reconstruct the exact number as a string without doing floating-point division
            let displayValue;
            if (exponent === 0) {
                displayValue = base.toString();
            } else {
                const baseStr = base.toString();
                const isNegative = baseStr.startsWith('-');
                const cleanStr = isNegative ? baseStr.slice(1) : baseStr;
                const absExp = Math.abs(exponent);

                if (cleanStr.length > absExp) {
                    const dotIndex = cleanStr.length - absExp;
                    displayValue = (isNegative ? '-' : '') + cleanStr.slice(0, dotIndex) + '.' + cleanStr.slice(dotIndex);
                } else {
                    const padding = '0'.repeat(absExp - cleanStr.length);
                    displayValue = (isNegative ? '-' : '') + '0.' + padding + cleanStr;
                }
            }

            // Check if it hits standard JS number limits where truncation or formatting breaks
            const digitalLength = Math.max(
                base.toString().replace('-', '').length, 
                Math.abs(exponent)
            );
            
            const prefix = digitalLength > 22 && debug ? "Imprecise: " : "";
            return `${prefix}${displayValue}` + (debug ? `(Precise Mode)` : ``);
        }
        
        return `${this.value} (Binary Mode)`;
    }         
}
