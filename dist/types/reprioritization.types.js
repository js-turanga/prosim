"use strict";
/**
 * Reprioritization Types
 *
 * Type definitions für dynamische Repriorisierung.
 * Alle Zeitwerte in SEKUNDEN.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.PriorityChangeReason = exports.ReprioritizationTriggerType = exports.ReprioritizationAlgorithm = void 0;
/**
 * Reprioritization Algorithms
 */
var ReprioritizationAlgorithm;
(function (ReprioritizationAlgorithm) {
    ReprioritizationAlgorithm["WEIGHTED_SCORE"] = "WEIGHTED_SCORE";
    ReprioritizationAlgorithm["CRITICAL_RATIO"] = "CRITICAL_RATIO";
    ReprioritizationAlgorithm["EDD"] = "EDD";
    ReprioritizationAlgorithm["SLACK"] = "SLACK";
    ReprioritizationAlgorithm["WSPT"] = "WSPT";
    ReprioritizationAlgorithm["ATC"] = "ATC";
    ReprioritizationAlgorithm["CUSTOM"] = "CUSTOM"; // Benutzerdefiniert
})(ReprioritizationAlgorithm || (exports.ReprioritizationAlgorithm = ReprioritizationAlgorithm = {}));
/**
 * Reprioritization Trigger Types
 */
var ReprioritizationTriggerType;
(function (ReprioritizationTriggerType) {
    ReprioritizationTriggerType["ARRIVAL"] = "ARRIVAL";
    ReprioritizationTriggerType["COMPLETION"] = "COMPLETION";
    ReprioritizationTriggerType["QUEUE_LENGTH"] = "QUEUE_LENGTH";
    ReprioritizationTriggerType["WAIT_TIME"] = "WAIT_TIME";
    ReprioritizationTriggerType["SLA_PROXIMITY"] = "SLA_PROXIMITY";
    ReprioritizationTriggerType["TIME_INTERVAL"] = "TIME_INTERVAL";
    ReprioritizationTriggerType["CUSTOM"] = "CUSTOM"; // Benutzerdefiniert
})(ReprioritizationTriggerType || (exports.ReprioritizationTriggerType = ReprioritizationTriggerType = {}));
/**
 * Priority Change Reason
 */
var PriorityChangeReason;
(function (PriorityChangeReason) {
    PriorityChangeReason["INITIAL"] = "INITIAL";
    PriorityChangeReason["REPRIORITIZATION"] = "REPRIORITIZATION";
    PriorityChangeReason["PREEMPTION"] = "PREEMPTION";
    PriorityChangeReason["MANUAL"] = "MANUAL";
    PriorityChangeReason["TRIAGE"] = "TRIAGE";
    PriorityChangeReason["SLA_ESCALATION"] = "SLA_ESCALATION";
})(PriorityChangeReason || (exports.PriorityChangeReason = PriorityChangeReason = {}));
//# sourceMappingURL=reprioritization.types.js.map