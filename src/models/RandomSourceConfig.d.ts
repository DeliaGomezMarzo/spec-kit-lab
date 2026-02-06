/**
 * RandomSourceConfig - configuration for the random number generator
 * Singleton pattern - one instance per application
 */
export interface RandomSourceConfig {
    type: 'standard' | 'cryptographic';
    description?: string;
}
export type RandomSourceType = 'standard' | 'cryptographic';
//# sourceMappingURL=RandomSourceConfig.d.ts.map