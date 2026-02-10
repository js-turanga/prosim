/**
 * Model Validator
 *
 * Validiert Process Flow Models auf Konsistenz und Vollständigkeit.
 */
import { ProcessFlowModel } from '../types/all-types';
export declare class ModelValidator {
    private errors;
    private warnings;
    /**
     * Validiert ein vollständiges Model
     */
    validate(model: ProcessFlowModel): ValidationResult;
    /**
     * Validiert Basis-Struktur
     */
    private validateBasicStructure;
    /**
     * Validiert einen Process
     */
    private validateProcess;
    /**
     * Validiert Arrival-Konfiguration
     */
    private validateArrivalConfig;
    /**
     * Validiert eine Stage
     */
    private validateStage;
    /**
     * Validiert Composite Stage
     */
    private validateCompositeStage;
    /**
     * Validiert Atomic Stage
     */
    private validateAtomicStage;
    /**
     * Validiert Resource-Requirement
     */
    private validateResourceRequirement;
    /**
     * Validiert einen Flow
     */
    private validateFlow;
    /**
     * Validiert eine Resource
     */
    private validateResource;
    /**
     * Validiert globale Konsistenz
     */
    private validateGlobalConsistency;
    /**
     * Detektiert Zyklen
     */
    private detectCycles;
    /**
     * Findet unerreichbare Stages
     */
    private findUnreachableStages;
    /**
     * Findet Dead-End Stages
     */
    private findDeadEndStages;
    /**
     * Detektiert Ressourcen-Konflikte
     */
    private detectResourceConflicts;
    /**
     * Fügt einen Fehler hinzu
     */
    private addError;
    /**
     * Fügt eine Warnung hinzu
     */
    private addWarning;
}
/**
 * Validation Result
 */
export interface ValidationResult {
    valid: boolean;
    errors: ValidationError[];
    warnings: ValidationWarning[];
}
/**
 * Validation Error
 */
export interface ValidationError {
    code: string;
    message: string;
    context?: string;
}
/**
 * Validation Warning
 */
export interface ValidationWarning {
    code: string;
    message: string;
    context?: string;
}
//# sourceMappingURL=ModelValidator.d.ts.map