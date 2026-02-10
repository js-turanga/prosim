"use strict";
/**
 * Preemption Types
 *
 * Type definitions für Preemption/Interrupt-System.
 * Alle Zeitwerte in SEKUNDEN.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.PreemptionAction = exports.InterruptTriggerType = exports.PreemptionMode = void 0;
/**
 * Preemption Modes
 */
var PreemptionMode;
(function (PreemptionMode) {
    PreemptionMode["NONE"] = "NONE";
    PreemptionMode["PRIORITY_BASED"] = "PRIORITY_BASED";
    PreemptionMode["RESOURCE_BASED"] = "RESOURCE_BASED";
    PreemptionMode["TIME_BASED"] = "TIME_BASED";
    PreemptionMode["CUSTOM"] = "CUSTOM";
})(PreemptionMode || (exports.PreemptionMode = PreemptionMode = {}));
/**
 * Interrupt Trigger Types
 */
var InterruptTriggerType;
(function (InterruptTriggerType) {
    InterruptTriggerType["PRIORITY_THRESHOLD"] = "PRIORITY_THRESHOLD";
    InterruptTriggerType["RESOURCE_CONTENTION"] = "RESOURCE_CONTENTION";
    InterruptTriggerType["SLA_PROXIMITY"] = "SLA_PROXIMITY";
    InterruptTriggerType["PROCESSING_TIME"] = "PROCESSING_TIME";
    InterruptTriggerType["QUEUE_LENGTH"] = "QUEUE_LENGTH";
    InterruptTriggerType["BUSINESS_VALUE"] = "BUSINESS_VALUE";
    InterruptTriggerType["EMERGENCY"] = "EMERGENCY";
    InterruptTriggerType["TIME_SLICE"] = "TIME_SLICE";
    InterruptTriggerType["DEADLINE"] = "DEADLINE";
    InterruptTriggerType["CUSTOM"] = "CUSTOM";
})(InterruptTriggerType || (exports.InterruptTriggerType = InterruptTriggerType = {}));
/**
 * Preemption Action
 */
var PreemptionAction;
(function (PreemptionAction) {
    PreemptionAction["SUSPEND"] = "SUSPEND";
    PreemptionAction["QUEUE"] = "QUEUE";
    PreemptionAction["ABORT"] = "ABORT";
    PreemptionAction["SHARE"] = "SHARE"; // Time-slice sharing
})(PreemptionAction || (exports.PreemptionAction = PreemptionAction = {}));
//# sourceMappingURL=preemption.types.js.map