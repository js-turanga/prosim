/**
 * Snapshot Serializer
 * 
 * Serialisiert Simulation-Snapshots für effiziente Übertragung an Frontend.
 * Unterstützt verschiedene Formate und Kompression.
 */

import { SimulationSnapshot } from '../types/simulation-controller.types';

export class SnapshotSerializer {
  /**
   * Serialisiert Snapshot zu JSON
   */
  toJSON(snapshot: SimulationSnapshot, pretty: boolean = false): string {
    return pretty 
      ? JSON.stringify(snapshot, null, 2)
      : JSON.stringify(snapshot);
  }
  
  /**
   * Deserialisiert JSON zu Snapshot
   */
  fromJSON(json: string): SimulationSnapshot {
    return JSON.parse(json);
  }
  
  /**
   * Serialisiert zu kompaktem Format (nur Änderungen zum vorherigen Snapshot)
   */
  toDelta(current: SimulationSnapshot, previous: SimulationSnapshot | null): SnapshotDelta {
    if (!previous) {
      // Erster Snapshot - vollständig
      return {
        type: 'FULL',
        timestamp: current.timestamp,
        data: current
      };
    }
    
    // Berechne Unterschiede
    const delta: SnapshotDelta = {
      type: 'DELTA',
      timestamp: current.timestamp,
      data: {}
    };
    
    // System-Status Änderungen
    if (current.isRunning !== previous.isRunning) {
      delta.data.isRunning = current.isRunning;
    }
    if (current.isPaused !== previous.isPaused) {
      delta.data.isPaused = current.isPaused;
    }
    if (current.speed !== previous.speed) {
      delta.data.speed = current.speed;
    }
    
    // Simulation-Status
    delta.data.simulationTime = current.simulationTime;
    delta.data.eventsRemaining = current.eventsRemaining;
    delta.data.progress = current.progress;
    
    // Entity-Änderungen
    delta.data.entities = this.calculateEntityDeltas(current.entities, previous.entities);
    
    // Stage-Änderungen
    delta.data.stages = this.calculateStageDeltas(current.stages, previous.stages);
    
    // Resource-Änderungen
    delta.data.resources = this.calculateResourceDeltas(current.resources, previous.resources);
    
    // Queue-Änderungen
    delta.data.queues = this.calculateQueueDeltas(current.queues, previous.queues);
    
    return delta;
  }
  
  /**
   * Berechnet Entity-Deltas
   */
  private calculateEntityDeltas(current: any[], previous: any[]): any {
    const previousMap = new Map(previous.map(e => [e.id, e]));
    const changes: any = {
      added: [],
      removed: [],
      updated: []
    };
    
    // Finde neue und geänderte Entities
    for (const entity of current) {
      const prev = previousMap.get(entity.id);
      
      if (!prev) {
        // Neu
        changes.added.push(entity);
      } else if (this.hasEntityChanged(entity, prev)) {
        // Geändert
        changes.updated.push({
          id: entity.id,
          changes: this.getEntityChanges(entity, prev)
        });
      }
      
      previousMap.delete(entity.id);
    }
    
    // Übrige sind entfernt
    changes.removed = Array.from(previousMap.keys());
    
    return changes;
  }
  
  /**
   * Prüft ob Entity sich geändert hat
   */
  private hasEntityChanged(current: any, previous: any): boolean {
    return (
      current.status !== previous.status ||
      current.currentStage !== previous.currentStage ||
      current.priority !== previous.priority ||
      current.isPreempted !== previous.isPreempted
    );
  }
  
  /**
   * Gibt geänderte Entity-Felder zurück
   */
  private getEntityChanges(current: any, previous: any): any {
    const changes: any = {};
    
    if (current.status !== previous.status) {
      changes.status = current.status;
    }
    if (current.currentStage !== previous.currentStage) {
      changes.currentStage = current.currentStage;
    }
    if (current.priority !== previous.priority) {
      changes.priority = current.priority;
    }
    if (current.isPreempted !== previous.isPreempted) {
      changes.isPreempted = current.isPreempted;
    }
    
    return changes;
  }
  
  /**
   * Berechnet Stage-Deltas
   */
  private calculateStageDeltas(current: any[], previous: any[]): any {
    const changes: any[] = [];
    
    for (let i = 0; i < current.length; i++) {
      const curr = current[i];
      const prev = previous[i];
      
      if (!prev || this.hasStageChanged(curr, prev)) {
        changes.push({
          id: curr.id,
          currentWIP: curr.currentWIP,
          processingCount: curr.processingCount,
          queueLength: curr.queueLength,
          blocked: curr.blocked
        });
      }
    }
    
    return changes;
  }
  
  /**
   * Prüft ob Stage sich geändert hat
   */
  private hasStageChanged(current: any, previous: any): boolean {
    return (
      current.currentWIP !== previous.currentWIP ||
      current.processingCount !== previous.processingCount ||
      current.queueLength !== previous.queueLength ||
      current.blocked !== previous.blocked
    );
  }
  
  /**
   * Berechnet Resource-Deltas
   */
  private calculateResourceDeltas(current: any[], previous: any[]): any {
    const changes: any[] = [];
    
    for (let i = 0; i < current.length; i++) {
      const curr = current[i];
      const prev = previous[i];
      
      if (!prev || curr.available !== prev.available || curr.allocations.length !== prev.allocations.length) {
        changes.push({
          id: curr.id,
          available: curr.available,
          allocated: curr.allocated,
          allocations: curr.allocations
        });
      }
    }
    
    return changes;
  }
  
  /**
   * Berechnet Queue-Deltas
   */
  private calculateQueueDeltas(current: any[], previous: any[]): any {
    const changes: any[] = [];
    
    for (let i = 0; i < current.length; i++) {
      const curr = current[i];
      const prev = previous[i];
      
      if (!prev || curr.length !== prev.length) {
        changes.push({
          id: curr.id,
          length: curr.length,
          entities: curr.entities
        });
      }
    }
    
    return changes;
  }
  
  /**
   * Serialisiert zu komprimiertem Format
   */
  toCompressed(snapshot: SimulationSnapshot): CompressedSnapshot {
    // Verwende kürzere Feldnamen
    return {
      t: snapshot.timestamp,
      rt: snapshot.realTimestamp,
      r: snapshot.reason,
      p: snapshot.progress,
      st: snapshot.simulationTime,
      er: snapshot.eventsRemaining,
      e: snapshot.entities.map(this.compressEntity),
      s: snapshot.stages.map(this.compressStage),
      rs: snapshot.resources.map(this.compressResource),
      q: snapshot.queues.map(this.compressQueue)
    };
  }
  
  /**
   * Komprimiert Entity-Daten
   */
  private compressEntity(entity: any): any {
    return {
      i: entity.id,
      t: entity.type,
      p: entity.priority,
      st: entity.status,
      cs: entity.currentStage,
      ip: entity.isPreempted ? 1 : 0
    };
  }
  
  /**
   * Komprimiert Stage-Daten
   */
  private compressStage(stage: any): any {
    return {
      i: stage.id,
      w: stage.currentWIP,
      p: stage.processingCount,
      q: stage.queueLength,
      b: stage.blocked ? 1 : 0
    };
  }
  
  /**
   * Komprimiert Resource-Daten
   */
  private compressResource(resource: any): any {
    return {
      i: resource.id,
      a: resource.available,
      al: resource.allocated,
      u: Math.round(resource.utilization * 100)
    };
  }
  
  /**
   * Komprimiert Queue-Daten
   */
  private compressQueue(queue: any): any {
    return {
      i: queue.id,
      l: queue.length,
      e: queue.entities
    };
  }
  
  /**
   * Erstellt Message für WebSocket/SSE
   */
  createMessage(type: string, snapshot: SimulationSnapshot): string {
    const message = {
      type,
      timestamp: Date.now(),
      payload: snapshot
    };
    
    return JSON.stringify(message);
  }
  
  /**
   * Erstellt Delta-Message
   */
  createDeltaMessage(type: string, delta: SnapshotDelta): string {
    const message = {
      type,
      timestamp: Date.now(),
      payload: delta
    };
    
    return JSON.stringify(message);
  }
  
  /**
   * Batch-Serialisierung für mehrere Snapshots
   */
  batchSerialize(snapshots: SimulationSnapshot[]): string {
    const batch = {
      type: 'BATCH',
      count: snapshots.length,
      snapshots: snapshots.map(s => this.toCompressed(s))
    };
    
    return JSON.stringify(batch);
  }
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
  t: number;    // timestamp
  rt: number;   // realTimestamp
  r: string;    // reason
  p: number;    // progress
  st: number;   // simulationTime
  er: number;   // eventsRemaining
  e: any[];     // entities (compressed)
  s: any[];     // stages (compressed)
  rs: any[];    // resources (compressed)
  q: any[];     // queues (compressed)
}
