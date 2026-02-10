"use strict";
/**
 * Stage und Queue Typen
 *
 * Stages sind die zentralen Verarbeitungseinheiten im System.
 * Sie können Atomic (führen Arbeit aus) oder Composite (delegieren an Children) sein.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransportMode = exports.QueueDiscipline = exports.StageType = void 0;
/**
 * Stage-Typ
 */
var StageType;
(function (StageType) {
    /** Führt tatsächliche Verarbeitung durch */
    StageType["ATOMIC"] = "ATOMIC";
    /** Delegiert an Child-Stages */
    StageType["COMPOSITE"] = "COMPOSITE";
    /** Atomic mit Triage-Funktionalität */
    StageType["INTAKE"] = "INTAKE";
    /** Atomic für Transport/Bewegung */
    StageType["TRANSPORT"] = "TRANSPORT";
})(StageType || (exports.StageType = StageType = {}));
/**
 * Queue-Disziplin
 */
var QueueDiscipline;
(function (QueueDiscipline) {
    /** First In, First Out */
    QueueDiscipline["FIFO"] = "FIFO";
    /** Last In, First Out (Stack) */
    QueueDiscipline["LIFO"] = "LIFO";
    /** Priority-basiert */
    QueueDiscipline["PRIORITY"] = "PRIORITY";
    /** Shortest Job First */
    QueueDiscipline["SJF"] = "SJF";
    /** Earliest Due Date */
    QueueDiscipline["EDD"] = "EDD";
    /** Dynamische Repriorisierung */
    QueueDiscipline["DYNAMIC"] = "DYNAMIC";
})(QueueDiscipline || (exports.QueueDiscipline = QueueDiscipline = {}));
/**
 * Transport-Modi
 */
var TransportMode;
(function (TransportMode) {
    /** Sofortiger Transport */
    TransportMode["IMMEDIATE"] = "IMMEDIATE";
    /** Batch-Transport */
    TransportMode["BATCHED"] = "BATCHED";
    /** Geplanter Transport */
    TransportMode["SCHEDULED"] = "SCHEDULED";
})(TransportMode || (exports.TransportMode = TransportMode = {}));
//# sourceMappingURL=stage.types.js.map