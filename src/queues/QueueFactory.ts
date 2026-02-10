/**
 * Queue Factory
 * 
 * Erstellt Queue-Instanzen basierend auf Konfiguration.
 */

import { Queue as IQueue, QueueDiscipline } from '../types/stage.types';
import { Queue } from './Queue';
import { FIFOQueue } from './FIFOQueue';
import { PriorityQueue } from './PriorityQueue';

export class QueueFactory {
  /**
   * Erstellt eine Queue basierend auf Konfiguration
   */
  static create(config: IQueue): Queue {
    const { id, name, capacity, discipline, wipLimit } = config;
    
    switch (discipline) {
      case QueueDiscipline.FIFO:
        return new FIFOQueue(id, name, capacity, wipLimit);
      
      case QueueDiscipline.PRIORITY:
      case QueueDiscipline.DYNAMIC:
        return new PriorityQueue(id, name, capacity, wipLimit);
      
      case QueueDiscipline.LIFO:
        // TODO: Implement LIFOQueue
        throw new Error('LIFO Queue not yet implemented');
      
      case QueueDiscipline.SJF:
        // TODO: Implement SJFQueue
        throw new Error('SJF Queue not yet implemented');
      
      case QueueDiscipline.EDD:
        // TODO: Implement EDDQueue
        throw new Error('EDD Queue not yet implemented');
      
      default:
        throw new Error(`Unknown queue discipline: ${discipline}`);
    }
  }
  
  /**
   * Erstellt eine einfache FIFO Queue
   */
  static createFIFO(id: string, name: string, capacity: number = Infinity): FIFOQueue {
    return new FIFOQueue(id, name, capacity);
  }
  
  /**
   * Erstellt eine Priority Queue
   */
  static createPriority(id: string, name: string, capacity: number = Infinity): PriorityQueue {
    return new PriorityQueue(id, name, capacity);
  }
}
