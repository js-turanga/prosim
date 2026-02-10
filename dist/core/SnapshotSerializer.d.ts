/**
 * Snapshot Serializer
 *
 * Serialisiert Simulation-Snapshots für effiziente Übertragung an Frontend.
 * Unterstützt verschiedene Formate und Kompression.
 */
import { SimulationSnapshot } from '../types/simulation-controller.types';
export declare class SnapshotSerializer {
    /**
     * Serialisiert Snapshot zu JSON
     */
    toJSON(snapshot: SimulationSnapshot, pretty?: boolean): string;
    /**
     * Deserialisiert JSON zu Snapshot
     */
    fromJSON(json: string): SimulationSnapshot;
    /**
     * Serialisiert zu kompaktem Format (nur Änderungen zum vorherigen Snapshot)
     */
    toDelta(current: SimulationSnapshot, previous: SimulationSnapshot | null): SnapshotDelta;
    /**
     * Berechnet Entity-Deltas
     */
    private calculateEntityDeltas;
    /**
     * Prüft ob Entity sich geändert hat
     */
    private hasEntityChanged;
    /**
     * Gibt geänderte Entity-Felder zurück
     */
    private getEntityChanges;
    /**
     * Berechnet Stage-Deltas
     */
    private calculateStageDeltas;
    /**
     * Prüft ob Stage sich geändert hat
     */
    private hasStageChanged;
    /**
     * Berechnet Resource-Deltas
     */
    private calculateResourceDeltas;
    /**
     * Berechnet Queue-Deltas
     */
    private calculateQueueDeltas;
    /**
     * Serialisiert zu komprimiertem Format
     */
    toCompressed(snapshot: SimulationSnapshot): CompressedSnapshot;
    /**
     * Komprimiert Entity-Daten
     */
    private compressEntity;
    /**
     * Komprimiert Stage-Daten
     */
    private compressStage;
    /**
     * Komprimiert Resource-Daten
     */
    private compressResource;
    /**
     * Komprimiert Queue-Daten
     */
    private compressQueue;
    /**
     * Erstellt Message für WebSocket/SSE
     */
    createMessage(type: string, snapshot: SimulationSnapshot): string;
    /**
     * Erstellt Delta-Message
     */
    createDeltaMessage(type: string, delta: SnapshotDelta): string;
    /**
     * Batch-Serialisierung für mehrere Snapshots
     */
    batchSerialize(snapshots: SimulationSnapshot[]): string;
}
/**
 * Snapshot-Delta (nur Änderungen)
 */
export interface SnapshotDelta {
    type: 'FULL' | 'DELTA';
    timestamp: number;
    data: any;
}
/**
 * Komprimiertes Snapshot-Format
 */
export interface CompressedSnapshot {
    t: number;
    rt: number;
    r: string;
    p: number;
    st: number;
    er: number;
    e: any[];
    s: any[];
    rs: any[];
    q: any[];
}
//# sourceMappingURL=SnapshotSerializer.d.ts.map