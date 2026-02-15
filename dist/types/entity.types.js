"use strict";
/**
 * Entity (Work Item) Types v2.0
 *
 * WICHTIG: Alle Zeitwerte in SEKUNDEN (nicht Millisekunden)
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.PriorityChangeReason = exports.EntityEventType = void 0;
var EntityEventType;
(function (EntityEventType) {
    EntityEventType["CREATED"] = "CREATED";
    EntityEventType["ARRIVED"] = "ARRIVED";
    EntityEventType["QUEUE_ENTERED"] = "QUEUE_ENTERED";
    EntityEventType["QUEUE_EXITED"] = "QUEUE_EXITED";
    EntityEventType["PROCESSING_STARTED"] = "PROCESSING_STARTED";
    EntityEventType["PROCESSING_COMPLETED"] = "PROCESSING_COMPLETED";
    EntityEventType["STAGE_ENTERED"] = "STAGE_ENTERED";
    EntityEventType["STAGE_EXITED"] = "STAGE_EXITED";
    EntityEventType["RESOURCE_ALLOCATED"] = "RESOURCE_ALLOCATED";
    EntityEventType["RESOURCE_RELEASED"] = "RESOURCE_RELEASED";
    EntityEventType["PRIORITY_CHANGED"] = "PRIORITY_CHANGED";
    EntityEventType["PREEMPTED"] = "PREEMPTED";
    EntityEventType["RESUMED"] = "RESUMED";
    EntityEventType["REPRIORITIZED"] = "REPRIORITIZED";
    EntityEventType["BLOCKED"] = "BLOCKED";
    EntityEventType["UNBLOCKED"] = "UNBLOCKED";
    EntityEventType["QUALITY_PASSED"] = "QUALITY_PASSED";
    EntityEventType["QUALITY_FAILED"] = "QUALITY_FAILED";
    EntityEventType["REWORK_REQUIRED"] = "REWORK_REQUIRED";
    EntityEventType["COMPLETED"] = "COMPLETED";
    EntityEventType["ABORTED"] = "ABORTED";
})(EntityEventType || (exports.EntityEventType = EntityEventType = {}));
var PriorityChangeReason;
(function (PriorityChangeReason) {
    PriorityChangeReason["INITIAL"] = "INITIAL";
    PriorityChangeReason["REPRIORITIZATION"] = "REPRIORITIZATION";
    PriorityChangeReason["PREEMPTION"] = "PREEMPTION";
    PriorityChangeReason["MANUAL"] = "MANUAL";
    PriorityChangeReason["TRIAGE"] = "TRIAGE";
    PriorityChangeReason["SLA_ESCALATION"] = "SLA_ESCALATION";
    PriorityChangeReason["SLA_PROXIMITY"] = "SLA_PROXIMITY";
    PriorityChangeReason["AGING"] = "AGING";
    PriorityChangeReason["VALUE_ADJUSTMENT"] = "VALUE_ADJUSTMENT";
})(PriorityChangeReason || (exports.PriorityChangeReason = PriorityChangeReason = {}));
//# sourceMappingURL=entity.types.js.map