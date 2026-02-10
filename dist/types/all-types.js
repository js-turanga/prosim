"use strict";
/**
 * Flow Types
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReprioritizationTriggerType = exports.InterruptTriggerType = exports.PreemptionAction = exports.PreemptionMode = void 0;
var PreemptionMode;
(function (PreemptionMode) {
    PreemptionMode["NONE"] = "NONE";
    PreemptionMode["PRIORITY_BASED"] = "PRIORITY_BASED";
    PreemptionMode["CLASS_OF_SERVICE"] = "CLASS_OF_SERVICE";
    PreemptionMode["RESOURCE_REALLOCATION"] = "RESOURCE_REALLOCATION";
    PreemptionMode["EMERGENCY_ONLY"] = "EMERGENCY_ONLY";
    PreemptionMode["TIME_SLICING"] = "TIME_SLICING";
    PreemptionMode["CUSTOM"] = "CUSTOM";
})(PreemptionMode || (exports.PreemptionMode = PreemptionMode = {}));
var PreemptionAction;
(function (PreemptionAction) {
    PreemptionAction["PREEMPT_AND_REQUEUE"] = "PREEMPT_AND_REQUEUE";
    PreemptionAction["PREEMPT_AND_HOLD"] = "PREEMPT_AND_HOLD";
    PreemptionAction["PREEMPT_AND_DEPRIORITIZE"] = "PREEMPT_AND_DEPRIORITIZE";
    PreemptionAction["ABORT_AND_RESTART"] = "ABORT_AND_RESTART";
    PreemptionAction["SAVE_STATE_AND_RESUME"] = "SAVE_STATE_AND_RESUME";
})(PreemptionAction || (exports.PreemptionAction = PreemptionAction = {}));
var InterruptTriggerType;
(function (InterruptTriggerType) {
    InterruptTriggerType["HIGH_PRIORITY_ARRIVAL"] = "HIGH_PRIORITY_ARRIVAL";
    InterruptTriggerType["RESOURCE_EMERGENCY"] = "RESOURCE_EMERGENCY";
    InterruptTriggerType["EXTERNAL_EVENT"] = "EXTERNAL_EVENT";
    InterruptTriggerType["DEADLINE_PROXIMITY"] = "DEADLINE_PROXIMITY";
    InterruptTriggerType["ESCALATION"] = "ESCALATION";
    InterruptTriggerType["RANDOM_INTERRUPTION"] = "RANDOM_INTERRUPTION";
    InterruptTriggerType["DEPENDENCY_READY"] = "DEPENDENCY_READY";
    InterruptTriggerType["QUALITY_ALERT"] = "QUALITY_ALERT";
    InterruptTriggerType["RESOURCE_FAILURE"] = "RESOURCE_FAILURE";
    InterruptTriggerType["TIME_SLICE_EXPIRY"] = "TIME_SLICE_EXPIRY";
})(InterruptTriggerType || (exports.InterruptTriggerType = InterruptTriggerType = {}));
var ReprioritizationTriggerType;
(function (ReprioritizationTriggerType) {
    ReprioritizationTriggerType["ON_ENTITY_ARRIVAL"] = "ON_ENTITY_ARRIVAL";
    ReprioritizationTriggerType["ON_ENTITY_COMPLETION"] = "ON_ENTITY_COMPLETION";
    ReprioritizationTriggerType["ON_PROCESSING_START"] = "ON_PROCESSING_START";
    ReprioritizationTriggerType["ON_QUEUE_THRESHOLD"] = "ON_QUEUE_THRESHOLD";
    ReprioritizationTriggerType["ON_TIME_INTERVAL"] = "ON_TIME_INTERVAL";
    ReprioritizationTriggerType["ON_PRIORITY_CHANGE"] = "ON_PRIORITY_CHANGE";
    ReprioritizationTriggerType["ON_DUE_DATE_PROXIMITY"] = "ON_DUE_DATE_PROXIMITY";
    ReprioritizationTriggerType["ON_EXTERNAL_EVENT"] = "ON_EXTERNAL_EVENT";
    ReprioritizationTriggerType["ON_RESOURCE_AVAILABLE"] = "ON_RESOURCE_AVAILABLE";
    ReprioritizationTriggerType["ON_WIP_CHANGE"] = "ON_WIP_CHANGE";
})(ReprioritizationTriggerType || (exports.ReprioritizationTriggerType = ReprioritizationTriggerType = {}));
//# sourceMappingURL=all-types.js.map