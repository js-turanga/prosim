# Process Flow Simulation - Frontend

Web-based frontend for the Process Flow Simulation Framework, built with Svelte 5 and SvelteKit.

## 🚀 Tech Stack

- **Framework:** Svelte 5 (Runes) + SvelteKit
- **Flow Editor:** @xyflow/svelte (SvelteFlow)
- **Auto-Layout:** dagre + elkjs (lazy loaded)
- **Styling:** TailwindCSS
- **Charts:** Apache ECharts
- **Persistence:** IndexedDB (client) + SQLite (server)
- **Backend:** process-flow-sim (local npm dependency)

## 📁 Project Structure

```
process-flow-sim-frontend/
├── src/
│   ├── lib/
│   │   ├── components/    # Svelte components
│   │   ├── stores/        # Svelte stores (state management)
│   │   ├── db/            # IndexedDB & SQLite wrappers
│   │   ├── utils/         # Utility functions
│   │   └── types/         # TypeScript type definitions
│   ├── routes/            # SvelteKit routes
│   │   ├── +layout.svelte
│   │   ├── +page.svelte   # Homepage
│   │   ├── editor/        # Model editor
│   │   ├── simulation/    # Simulation runner
│   │   └── analytics/     # Metrics & charts
│   ├── app.html           # HTML template
│   └── app.css            # Global styles
├── static/                # Static assets
├── package.json
├── svelte.config.js
├── vite.config.ts
├── tailwind.config.js
└── tsconfig.json
```

## 🛠️ Setup & Development

### Prerequisites

- Bun 1.x (recommended) or Node.js 18+

### Installation

```bash
# Install dependencies
bun install

# Build backend simulation engine (if not already built)
cd ../process-flow-sim
bun run build
cd ../process-flow-sim-frontend
```

### Development

```bash
# Start dev server (with HMR)
bun run dev

# Open browser at http://localhost:5173
```

### Build for Production

```bash
# Build the application
bun run build

# Preview production build
bun run preview
```

## 🎨 Features

### Phase 1: Foundation ✅
- [x] SvelteKit project setup
- [x] TailwindCSS styling
- [x] Backend integration via npm dependency
- [x] Type-safe imports from simulation engine
- [x] Basic routing structure

### Phase 2: Flow Editor (In Progress)
- [ ] Custom Stage Nodes (Atomic, Composite, Transport)
- [ ] Drag & Drop from palette
- [ ] Auto-Layout with Dagre
- [ ] Properties panel
- [ ] Save/Load to IndexedDB

### Phase 3: Persistence
- [ ] Server API routes
- [ ] SQLite integration
- [ ] Model CRUD operations
- [ ] Simulation storage
- [ ] Sync mechanism

### Phase 4: Simulation
- [ ] Live simulation view
- [ ] Entity animation
- [ ] Recording playback
- [ ] Metrics collection
- [ ] WebSocket real-time updates

### Phase 5: Analytics
- [ ] Dashboard with key metrics
- [ ] ECharts visualizations
- [ ] Fairness analysis
- [ ] Bottleneck highlighting
- [ ] Export functionality

## 🔗 Backend Integration

The frontend uses the backend simulation engine as a local npm dependency:

```json
{
  "dependencies": {
    "process-flow-sim": "file:../process-flow-sim"
  }
}
```

This allows type-safe imports:

```typescript
import { SimulationEngine, Entity, Stage } from 'process-flow-sim';

const engine = new SimulationEngine();
```

## 📝 Development Notes

### Backend Changes

When you make changes to the backend (`process-flow-sim`):

```bash
# 1. Rebuild the backend
cd ../process-flow-sim
bun run build

# 2. The frontend will automatically pick up changes
# (no need to reinstall)
```

### Type Safety

All types from the backend are automatically available:

```typescript
import type { 
  ProcessFlowModel, 
  Stage, 
  Entity, 
  Resource 
} from 'process-flow-sim';
```

## 🧪 Testing

```bash
# Type checking
bun run check

# Linting
bun run lint

# Format code
bun run format
```

## 📦 Bundle Size

Estimated bundle sizes:
- Core (Svelte + SvelteKit): ~80 KB
- SvelteFlow: ~50 KB
- Dagre: ~50 KB
- TailwindCSS: ~10 KB (purged)
- **Total (initial):** ~200 KB
- ELK (lazy loaded): ~200 KB when needed

## 🎯 Next Steps

1. ✅ Project setup complete
2. ⏭️ Implement Flow Editor with SvelteFlow
3. ⏭️ Add Auto-Layout algorithms
4. ⏭️ Implement persistence layer
5. ⏭️ Build simulation runner
6. ⏭️ Create analytics dashboard

---

**Ready to build!** 🎉
