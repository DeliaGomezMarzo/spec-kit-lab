/**
 * DiceComponent - represents a single component in a dice expression
 * Transient object used during parsing
 */
export interface DiceComponent {
    type: 'dice' | 'modifier';
    count?: number;
    sides?: number;
    notation?: string;
    modifier?: number;
    operator?: '+' | '-';
}
//# sourceMappingURL=DiceComponent.d.ts.map