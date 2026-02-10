/**
 * Ressourcen-Management Typen
 */
/**
 * Ressource
 */
export interface Resource {
    /** Eindeutige Ressourcen-ID */
    id: string;
    /** Ressourcen-Typ (z.B. "Developer", "Machine") */
    type: string;
    /** Ressourcen-Name */
    name: string;
    /** Gesamt-Kapazität */
    capacity: number;
    /** Aktuell verfügbar (Runtime) */
    available: number;
    /** Skill-Set (optional) */
    skillSet?: string[];
    /** Kosten pro Zeiteinheit (optional) */
    costPerTimeUnit?: number;
    /** Verfügbarkeits-Schedule */
    availability?: AvailabilitySchedule;
    /** Aktuelle Allokationen (Runtime) */
    allocations: ResourceAllocation[];
    /** Metriken */
    metrics: ResourceMetrics;
}
/**
 * Ressourcen-Anforderung
 */
export interface ResourceRequirement {
    /** Spezifische Ressourcen-ID */
    resourceId?: string;
    /** Oder Ressourcen-Typ */
    resourceType?: string;
    /** Benötigte Menge */
    quantity: number;
    /** Dauer der Nutzung */
    duration?: number | string;
    /** Optional (nicht zwingend erforderlich) */
    optional?: boolean;
    /** Erforderliche Skills */
    requiredSkills?: string[];
}
/**
 * Ressourcen-Allokation (Runtime)
 */
export interface ResourceAllocation {
    /** Entity-ID */
    entityId: string;
    /** Stage-ID */
    stageId: string;
    /** Allokierte Menge */
    quantity: number;
    /** Start-Zeit */
    startTime: number;
    /** Erwartete Dauer */
    expectedDuration: number;
    /** Tatsächliche End-Zeit (nach Release) */
    actualEndTime?: number;
}
/**
 * Verfügbarkeits-Schedule
 */
export interface AvailabilitySchedule {
    /** Schichten */
    shifts?: Shift[];
    /** Pausen */
    breaks?: Break[];
    /** Meetings */
    meetings?: Meeting[];
    /** Deployment Windows */
    deploymentWindows?: DeploymentWindow[];
    /** On-Call Schedule */
    oncall?: OnCallSchedule;
    /** Wartungsfenster */
    maintenanceWindows?: MaintenanceWindow[];
}
/**
 * Schicht
 */
export interface Shift {
    /** Start-Zeit (HH:MM Format) */
    start: string;
    /** End-Zeit (HH:MM Format) */
    end: string;
    /** Wochentage */
    daysOfWeek: DayOfWeek[];
    /** Kapazitäts-Multiplikator (default: 1.0) */
    capacity?: number;
}
/**
 * Pause
 */
export interface Break {
    /** Start-Zeit */
    start: string;
    /** Dauer in Minuten */
    duration: number;
    /** Wochentage (optional, default: alle) */
    daysOfWeek?: DayOfWeek[];
}
/**
 * Meeting
 */
export interface Meeting {
    /** Titel */
    title: string;
    /** Wochentage */
    daysOfWeek: DayOfWeek[];
    /** Start-Zeit */
    start: string;
    /** Dauer in Minuten */
    duration: number;
}
/**
 * Deployment Window
 */
export interface DeploymentWindow {
    /** Wochentage */
    daysOfWeek: DayOfWeek[];
    /** Start-Zeit */
    start: string;
    /** End-Zeit */
    end: string;
}
/**
 * On-Call Schedule
 */
export interface OnCallSchedule {
    /** Start-Zeit */
    start: string;
    /** End-Zeit */
    end: string;
    /** Wochentage */
    daysOfWeek: DayOfWeek[];
    /** Kapazität während On-Call */
    capacity: number;
}
/**
 * Wartungsfenster
 */
export interface MaintenanceWindow {
    /** Wochentag */
    dayOfWeek: DayOfWeek;
    /** Start-Zeit */
    start: string;
    /** Dauer in Minuten */
    duration: number;
}
/**
 * Wochentage
 */
export declare enum DayOfWeek {
    Monday = "Monday",
    Tuesday = "Tuesday",
    Wednesday = "Wednesday",
    Thursday = "Thursday",
    Friday = "Friday",
    Saturday = "Saturday",
    Sunday = "Sunday"
}
/**
 * Ressourcen-Metriken
 */
export interface ResourceMetrics {
    /** Auslastung (0.0-1.0) */
    utilization: number;
    /** Anzahl Allokationen */
    totalAllocations: number;
    /** Durchschnittliche Allokations-Zeit */
    averageAllocationTime: number;
    /** Leerlauf-Zeit */
    idleTime: number;
    /** Blockierungs-Zeit (verfügbar aber nicht genutzt) */
    blockingTime: number;
    /** Auslastung pro Flow */
    utilizationByFlow: Map<string, number>;
    /** Anzahl Ressourcen-Konflikte */
    contentionCount: number;
    /** Kosten */
    totalCost: number;
}
//# sourceMappingURL=resource.types.d.ts.map