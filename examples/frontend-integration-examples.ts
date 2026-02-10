/**
 * Frontend Integration Example
 * 
 * Zeigt wie ein Frontend die Simulation mit Zeitraffer steuern
 * und Echtzeit-Updates empfangen kann.
 */

import { SimulationEngine } from '../src/core/SimulationEngine';
import { SimulationController } from '../src/core/SimulationController';
import { WebSocketServer, WebSocketClient } from '../src/core/WebSocketServer';
import { PlaybackSpeed } from '../src/types/simulation-controller.types';
import { RandomNumberGenerator } from '../src/utils/RandomNumberGenerator';
import { StageFactory } from '../src/stages/StageFactory';
import { ResourceManager } from '../src/resources/ResourceManager';
import { Resource } from '../src/resources/Resource';
import { FlowManager } from '../src/flows/FlowManager';

/**
 * Beispiel 1: Simulation mit Zeitraffer-Steuerung
 */
export function exampleTimelapseControl() {
  console.log('=== Timelapse Control Example ===\n');
  
  // Setup
  const rng = new RandomNumberGenerator(42);
  const stageFactory = new StageFactory(rng);
  
  // Erstelle einfaches 3-Stage-System
  const stages = new Map([
    ['stage1', stageFactory.createSimpleAtomic('stage1', 'Stage 1', 60000, 1)],
    ['stage2', stageFactory.createSimpleAtomic('stage2', 'Stage 2', 90000, 1)],
    ['stage3', stageFactory.createSimpleAtomic('stage3', 'Stage 3', 120000, 1)]
  ]);
  
  const resourceManager = new ResourceManager();
  resourceManager.addResource(new Resource('r1', 'Worker', 'Worker 1', 1));
  
  const flowManager = new FlowManager();
  flowManager.addFlow({ id: 'f1', fromStage: 'stage1', toStage: 'stage2' });
  flowManager.addFlow({ id: 'f2', fromStage: 'stage2', toStage: 'stage3' });
  
  // Simulation Engine (vereinfacht - in Realität mit vollständigem Model)
  const engine = {} as SimulationEngine; // Würde normal initialisiert
  
  // Controller mit Sync-Points
  const controller = new SimulationController(engine, {
    syncInterval: 1000,      // Sync alle 1 Sekunde
    maxSnapshotHistory: 100,
    syncPoints: [
      // Sync nach 1 Minute Simulationszeit
      { id: 'ONE_MINUTE', type: 'TIME', value: 60000, triggered: false },
      // Sync nach 100 abgeschlossenen Entities
      { id: 'HUNDRED_ENTITIES', type: 'ENTITY_COUNT', value: 100, triggered: false }
    ]
  });
  
  // Event-Listener
  controller.onSync('sync', (snapshot) => {
    console.log(`Sync at ${snapshot.simulationTime}ms`);
    console.log(`  Entities: ${snapshot.entities.length}`);
    console.log(`  Progress: ${(snapshot.progress * 100).toFixed(1)}%`);
  });
  
  controller.onSync('syncPoint', (snapshot) => {
    console.log(`Sync-Point reached: ${snapshot.reason}`);
  });
  
  // Simulation starten
  controller.start();
  
  // Nach 2 Sekunden: Speed erhöhen
  setTimeout(() => {
    console.log('\nIncreasing speed to FAST...');
    controller.setSpeed(PlaybackSpeed.FAST);
  }, 2000);
  
  // Nach 4 Sekunden: Pause
  setTimeout(() => {
    console.log('\nPausing simulation...');
    controller.pause();
    
    const snapshot = controller.getCurrentSnapshot();
    console.log(`Paused at simulation time: ${snapshot.simulationTime}ms`);
  }, 4000);
  
  // Nach 6 Sekunden: Resume mit FASTEST
  setTimeout(() => {
    console.log('\nResuming with FASTEST speed...');
    controller.setSpeed(PlaybackSpeed.FASTEST);
    controller.resume();
  }, 6000);
  
  // Nach 8 Sekunden: Stop
  setTimeout(() => {
    console.log('\nStopping simulation...');
    controller.stop();
    
    const stats = controller.getStatistics();
    console.log('\nController Statistics:');
    console.log(`  Snapshots captured: ${stats.snapshotCount}`);
    console.log(`  Sync-Points triggered: ${stats.triggeredSyncPoints}`);
  }, 8000);
}

/**
 * Beispiel 2: WebSocket-Integration für Frontend
 */
export function exampleWebSocketIntegration() {
  console.log('=== WebSocket Integration Example ===\n');
  
  // Setup (wie oben)
  const engine = {} as SimulationEngine;
  const controller = new SimulationController(engine);
  
  // WebSocket-Server
  const wsServer = new WebSocketServer(controller, {
    deltaMode: true,           // Nur Änderungen senden
    compressionEnabled: true,  // Komprimierte Daten
    batchSize: 10,            // Batch 10 Snapshots
    batchInterval: 100        // Oder alle 100ms
  });
  
  wsServer.start();
  
  // Simuliere Frontend-Client
  const mockClient: WebSocketClient = {
    id: 'frontend-1',
    send: (message: string) => {
      const parsed = JSON.parse(message);
      console.log(`Frontend received: ${parsed.type}`);
      
      if (parsed.type === 'SNAPSHOT') {
        console.log(`  Simulation time: ${parsed.payload.simulationTime}ms`);
        console.log(`  Entities: ${parsed.payload.entities?.length || 0}`);
      }
    }
  };
  
  // Client verbinden
  wsServer.connect(mockClient);
  
  // Simulation starten
  controller.start();
  
  // Simuliere Client-Befehle
  setTimeout(() => {
    console.log('\nClient sending CONTROL_PAUSE...');
    wsServer.handleClientMessage(mockClient, JSON.stringify({
      type: 'CONTROL_PAUSE'
    }));
  }, 2000);
  
  setTimeout(() => {
    console.log('\nClient sending CONTROL_SPEED (FASTEST)...');
    wsServer.handleClientMessage(mockClient, JSON.stringify({
      type: 'CONTROL_SPEED',
      payload: { speed: PlaybackSpeed.FASTEST }
    }));
  }, 3000);
  
  setTimeout(() => {
    console.log('\nClient sending CONTROL_RESUME...');
    wsServer.handleClientMessage(mockClient, JSON.stringify({
      type: 'CONTROL_RESUME'
    }));
  }, 4000);
  
  setTimeout(() => {
    console.log('\nClient requesting snapshot...');
    wsServer.handleClientMessage(mockClient, JSON.stringify({
      type: 'REQUEST_SNAPSHOT'
    }));
  }, 5000);
  
  setTimeout(() => {
    wsServer.stop();
    console.log('\nWebSocket server stopped');
  }, 6000);
}

/**
 * Beispiel 3: React/Vue Frontend-Hook (Pseudocode)
 */
export const exampleReactHook = `
// React Hook für Simulation-Control
import { useState, useEffect, useRef } from 'react';

function useSimulationControl(wsUrl: string) {
  const [snapshot, setSnapshot] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState('NORMAL');
  const ws = useRef(null);
  
  useEffect(() => {
    // WebSocket-Verbindung
    ws.current = new WebSocket(wsUrl);
    
    ws.current.onmessage = (event) => {
      const message = JSON.parse(event.data);
      
      switch (message.type) {
        case 'SNAPSHOT':
        case 'SNAPSHOT_DELTA':
          setSnapshot(message.payload);
          break;
        
        case 'PAUSED':
          setIsPaused(true);
          setIsRunning(false);
          break;
        
        case 'RESUMED':
          setIsPaused(false);
          setIsRunning(true);
          break;
        
        case 'STOPPED':
          setIsRunning(false);
          setIsPaused(false);
          break;
      }
    };
    
    return () => ws.current?.close();
  }, [wsUrl]);
  
  const controls = {
    start: () => {
      ws.current?.send(JSON.stringify({ type: 'CONTROL_START' }));
      setIsRunning(true);
    },
    
    pause: () => {
      ws.current?.send(JSON.stringify({ type: 'CONTROL_PAUSE' }));
    },
    
    resume: () => {
      ws.current?.send(JSON.stringify({ type: 'CONTROL_RESUME' }));
    },
    
    stop: () => {
      ws.current?.send(JSON.stringify({ type: 'CONTROL_STOP' }));
    },
    
    setSpeed: (newSpeed) => {
      ws.current?.send(JSON.stringify({
        type: 'CONTROL_SPEED',
        payload: { speed: newSpeed }
      }));
      setSpeed(newSpeed);
    },
    
    step: () => {
      ws.current?.send(JSON.stringify({ type: 'CONTROL_STEP' }));
    }
  };
  
  return {
    snapshot,
    isRunning,
    isPaused,
    speed,
    controls
  };
}

// Verwendung in Component
function SimulationDashboard() {
  const { snapshot, isRunning, isPaused, speed, controls } = 
    useSimulationControl('ws://localhost:8080');
  
  return (
    <div className="dashboard">
      <div className="controls">
        <button onClick={controls.start} disabled={isRunning}>
          Start
        </button>
        <button onClick={controls.pause} disabled={!isRunning || isPaused}>
          Pause
        </button>
        <button onClick={controls.resume} disabled={!isPaused}>
          Resume
        </button>
        <button onClick={controls.stop} disabled={!isRunning}>
          Stop
        </button>
        
        <select value={speed} onChange={(e) => controls.setSpeed(e.target.value)}>
          <option value="SLOW">0.5x</option>
          <option value="NORMAL">1.0x</option>
          <option value="FAST">2.0x</option>
          <option value="FASTEST">10.0x</option>
          <option value="UNLIMITED">MAX</option>
        </select>
      </div>
      
      {snapshot && (
        <div className="metrics">
          <div>Simulation Time: {snapshot.simulationTime}ms</div>
          <div>Progress: {(snapshot.progress * 100).toFixed(1)}%</div>
          <div>Entities: {snapshot.entities.length}</div>
          
          <div className="stages">
            {snapshot.stages.map(stage => (
              <div key={stage.id} className="stage">
                <h3>{stage.name}</h3>
                <div>WIP: {stage.currentWIP}</div>
                <div>Queue: {stage.queueLength}</div>
                <div>Processing: {stage.processingCount}</div>
              </div>
            ))}
          </div>
          
          <div className="resources">
            {snapshot.resources.map(resource => (
              <div key={resource.id} className="resource">
                <h3>{resource.name}</h3>
                <div>Available: {resource.available}/{resource.capacity}</div>
                <div>Utilization: {(resource.utilization * 100).toFixed(1)}%</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
`;

/**
 * Führe Beispiele aus
 */
if (require.main === module) {
  console.log('Running Frontend Integration Examples...\n');
  
  exampleTimelapseControl();
  
  setTimeout(() => {
    console.log('\n' + '='.repeat(60) + '\n');
    exampleWebSocketIntegration();
  }, 10000);
  
  setTimeout(() => {
    console.log('\n' + '='.repeat(60) + '\n');
    console.log('React Hook Example:');
    console.log(exampleReactHook);
  }, 20000);
}