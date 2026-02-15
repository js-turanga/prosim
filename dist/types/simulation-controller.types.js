"use strict";
/**
 * Zusätzliche Type Definitions für Simulation Controller
 * (Ergänzung zu existierendem all-types.ts)
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncPointType = exports.PlaybackSpeed = void 0;
/**
 * Playback-Geschwindigkeiten
 */
var PlaybackSpeed;
(function (PlaybackSpeed) {
    PlaybackSpeed["PAUSED"] = "PAUSED";
    PlaybackSpeed["SLOW"] = "SLOW";
    PlaybackSpeed["NORMAL"] = "NORMAL";
    PlaybackSpeed["FAST"] = "FAST";
    PlaybackSpeed["FASTEST"] = "FASTEST";
    PlaybackSpeed["UNLIMITED"] = "UNLIMITED";
    PlaybackSpeed["CUSTOM"] = "CUSTOM"; // Benutzer-definiert
})(PlaybackSpeed || (exports.PlaybackSpeed = PlaybackSpeed = {}));
/**
 * Sync Point Types
 */
var SyncPointType;
(function (SyncPointType) {
    SyncPointType["TIME"] = "TIME";
    SyncPointType["EVENT_COUNT"] = "EVENT_COUNT";
    SyncPointType["ENTITY_COUNT"] = "ENTITY_COUNT";
    SyncPointType["CUSTOM"] = "CUSTOM"; // Custom condition
})(SyncPointType || (exports.SyncPointType = SyncPointType = {}));
//# sourceMappingURL=simulation-controller.types.js.map