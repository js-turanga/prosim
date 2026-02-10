/**
 * TOC Types
 */

export interface SystemConstraint {
  name: string;
  constraintType: string;
  constrainedStage?: string;
  description?: string;
  thresholds?: {
    warning?: number;
    critical?: number;
  };
  constraintBuffer?: ConstraintBuffer;
  ropeReleasePolicy?: RopeReleasePolicy;
}

export interface ConstraintBuffer {
  bufferTime: number;
  greenZone: number;
  yellowZone: number;
  redZone: number;
  bufferStatus?: 'GREEN' | 'YELLOW' | 'RED';
}

export interface RopeReleasePolicy {
  releaseStrategy: string;
  maxReleaseRate?: number;
  condition?: TriggerCondition;
  releaseInterval?: number;
}