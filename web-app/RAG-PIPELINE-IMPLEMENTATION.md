# RAG Pipeline Implementation - No-Code Project

## Overview

The **RAG Pipeline** has been successfully implemented as a new menu item in the no-code project's left navigation pane. It appears alongside Dashboard, Editor, Execution, History, and Settings.

## 🎯 What is the RAG Pipeline?

The RAG (Retrieval-Augmented Generation) Pipeline is a complete 10-step workflow for intelligent test case generation:

1. **User Input Validation** - Validate user story input
2. **Query Preprocessing** - Normalize, expand abbreviations and synonyms
3. **Hybrid Search** - BM25 + Vector similarity search
4. **RRF Re-Ranking** - Reciprocal Rank Fusion with cross-encoding
5. **Deduplication** - Remove similar results (cosine > 0.95)
6. **Summarization** - Generate RAG summary from context
7. **Prompt Building** - Build ICEPOT template with context
8. **LLM Generation** - Generate test cases using LLM
9. **JSON Validation** - Validate and parse response
10. **Result Preparation** - Format and display results

## 📁 Project Structure

```
no-code/web-app/src/
├── pages/
│   ├── RagPipeline/              [NEW]
│   │   ├── RagPipeline.tsx       # Main page component
│   │   ├── components/
│   │   │   ├── QueryInput.tsx         # User story input form
│   │   │   ├── WorkflowSteps.tsx      # 10-step progress display
│   │   │   ├── MetricsPanel.tsx       # Real-time metrics
│   │   │   ├── ResultsDisplay.tsx     # Test case results
│   │   │   └── index.ts
│   │   └── index.ts
│   └── index.ts                  # Updated with RagPipeline export
├── services/
│   ├── rag.service.ts            [NEW] # RAG API methods
│   └── index.ts                  # Updated to export ragService
├── types/
│   ├── rag.types.ts              [NEW] # RAG-specific types
│   └── index.ts                  # Updated with RAG type exports
├── components/
│   └── layout/
│       └── Sidebar.tsx           # Updated with RAG Pipeline menu item
└── App.tsx                       # Updated with RAG Pipeline route
```

## 📋 File Changes Summary

### 1. New Files Created

#### Main Page Components
- **RagPipeline.tsx** - Main orchestrator component managing the complete pipeline
- **components/QueryInput.tsx** - User story input with helpful tips
- **components/WorkflowSteps.tsx** - Step-by-step progress indicator
- **components/MetricsPanel.tsx** - Real-time metrics (search results, costs, timing)
- **components/ResultsDisplay.tsx** - Reference and generated test cases display

#### Services
- **rag.service.ts** - Complete API service with methods for:
  - Query preprocessing
  - Hybrid search
  - RRF re-ranking
  - Deduplication
  - Summarization
  - Test case generation
  - Response validation

#### Types
- **rag.types.ts** - TypeScript interfaces for:
  - `WorkflowStep` - Step definition with status and metadata
  - `TestCase` - Test case structure
  - `RagPipelineResult` - Complete pipeline result
  - `PreprocessingResult` - Query preprocessing output
  - `SearchResult` - Search operation results
  - `SummaryResult` - Summarization output
  - `GenerationResult` - LLM generation output
  - `ValidationResult` - JSON validation output

### 2. Modified Files

#### App.tsx
- Added import for `RagPipeline` component
- Added new route: `/rag-pipeline` → `<RagPipeline />`

#### Sidebar.tsx
- Added `Zap` icon import from lucide-react
- Added RAG Pipeline navigation item:
  ```typescript
  {
    path: '/rag-pipeline',
    label: 'RAG Pipeline',
    icon: Zap,
    description: 'AI-powered test generation',
  }
  ```

#### pages/index.ts
- Added export: `export { RagPipeline } from './RagPipeline';`

#### services/index.ts
- Added export: `export { ragService } from './rag.service';`

#### types/index.ts
- Added RAG type exports for all interfaces from `rag.types.ts`

## 🚀 Navigation Integration

The RAG Pipeline appears in the left sidebar with:
- **Icon**: ⚡ Zap (yellow lightning bolt)
- **Label**: "RAG Pipeline"
- **Description**: "AI-powered test generation"
- **Route**: `/rag-pipeline`
- **Position**: Between "Execution" and "History" menu items

### Navigation Order
1. Dashboard
2. Editor
3. Execution
4. **RAG Pipeline** ← NEW
5. History
6. Settings

## 🎨 Component Architecture

### RagPipeline.tsx (Main Component)
**State Management:**
```typescript
interface RagState {
  query: string;              // User story input
  isProcessing: boolean;      // Pipeline execution flag
  progress: number;           // Overall progress (0-100)
  steps: WorkflowStep[];      // 10-step workflow status
  result: RagPipelineResult | null;  // Final results
  error: string | null;       // Error message
  startTime: number | null;   // Pipeline start timestamp
  endTime: number | null;     // Pipeline end timestamp
}
```

**Key Methods:**
- `executeRagPipeline()` - Execute complete pipeline
- `updateStep()` - Update specific workflow step
- `resetPipeline()` - Reset for new query

### QueryInput Component
- Textarea for user story input
- Execute and Reset buttons
- Progress bar during execution
- Helpful tips for users

### WorkflowSteps Component
- 10-step visual progress display
- Real-time status updates (pending, running, completed, failed, warning)
- Metadata display for each step
- Visual connectors between steps

### MetricsPanel Component
- Status indicator (processing or completed)
- Key metrics: search results, relevant results, duplicates removed
- Cost analysis breakdown
- Timing breakdown

### ResultsDisplay Component
- Generation summary with query comparison
- Reference test cases from database
- Generated test cases from LLM
- Copy/Export functionality

## 🔌 API Integration

### RAG Service Methods

```typescript
// Query preprocessing
await ragService.preprocessQuery(query, options)

// Hybrid search (BM25 + Vector)
await ragService.hybridSearch(query, options)

// RRF re-ranking
await ragService.rerankResults(params)

// Deduplication
await ragService.deduplicateResults(results, options)

// Summarization
await ragService.summarizeResults(results, options)

// Get next test case ID
await ragService.getNextTestCaseId()

// Generate test cases
await ragService.generateTestCases(params)

// Validate response
await ragService.validateResponse(response)

// Vector search
await ragService.vectorSearch(query, options)

// List files
await ragService.listFiles()

// Get distinct metadata
await ragService.getDistinctMetadata(field)
```

## 📊 Workflow Execution Flow

```
┌─────────────────────────────────────────────────────────────┐
│  User enters User Story / Feature Description              │
└──────────────────────┬──────────────────────────────────────┘
                       │
        ┌──────────────▼──────────────┐
        │   1. Input Validation       │
        └──────────────┬──────────────┘
                       │
        ┌──────────────▼──────────────┐
        │ 2. Query Preprocessing      │
        │  • Normalize text          │
        │  • Expand abbreviations    │
        │  • Generate synonyms       │
        └──────────────┬──────────────┘
                       │
        ┌──────────────▼──────────────┐
        │  3. Hybrid Search          │
        │  • BM25 (lexical)          │
        │  • Vector (semantic)       │
        │  • Weighted fusion         │
        └──────────────┬──────────────┘
                       │
        ┌──────────────▼──────────────┐
        │  4. RRF Re-Ranking         │
        │  • Reciprocal Rank Fusion  │
        │  • Cross-encoder scoring   │
        │  • Top 10 select           │
        └──────────────┬──────────────┘
                       │
        ┌──────────────▼──────────────┐
        │  5. Deduplication          │
        │  • Cosine similarity > 0.95│
        │  • Unique results only     │
        └──────────────┬──────────────┘
                       │
        ┌──────────────▼──────────────┐
        │  6. Summarization          │
        │  • Generate RAG summary    │
        │  • Context extraction      │
        └──────────────┬──────────────┘
                       │
        ┌──────────────▼──────────────┐
        │  7. Prompt Building        │
        │  • ICEPOT template         │
        │  • Context integration     │
        └──────────────┬──────────────┘
                       │
        ┌──────────────▼──────────────┐
        │  8. LLM Generation         │
        │  • Test case generation    │
        │  • 6 test cases            │
        └──────────────┬──────────────┘
                       │
        ┌──────────────▼──────────────┐
        │  9. JSON Validation        │
        │  • Parse response          │
        │  • Validate structure      │
        └──────────────┬──────────────┘
                       │
        ┌──────────────▼──────────────┐
        │ 10. Result Display         │
        │  • Reference test cases    │
        │  • Generated test cases    │
        │  • Metrics & costs         │
        └──────────────┬──────────────┘
                       │
        ┌──────────────▼──────────────┐
        │  Results Ready for Use     │
        │  • Export JSON             │
        │  • Copy to clipboard       │
        └────────────────────────────┘
```

## 🔑 Key Features

### 1. Real-Time Progress Tracking
- 10-step workflow visualization
- Progress percentage indicator
- Step-by-step status updates
- Estimated time remaining

### 2. Advanced Search
- **BM25 Search**: Lexical/full-text search
- **Vector Search**: Semantic similarity using embeddings
- **Hybrid Ranking**: Combines both approaches
- **RRF Fusion**: Reciprocal Rank Fusion for merging results

### 3. Quality Metrics
- **Search Statistics**: Total results, relevant results
- **Deduplication**: Tracks duplicate removal
- **Similarity Scores**: Average relevance scoring
- **Cost Analysis**: Token usage and API costs
- **Timing Breakdown**: Performance metrics per step

### 4. Smart Processing
- **Abbreviation Expansion**: Healthcare domain terms (50+)
- **Synonym Expansion**: Multiple query variations (100+)
- **Intelligent Deduplication**: Cosine similarity threshold (0.95)
- **Error Recovery**: Fallback strategies for truncated JSON

### 5. Results Export
- **JSON Export**: Download complete results
- **Copy to Clipboard**: Quick sharing functionality
- **Detailed Display**: Reference & generated test cases

## 🛠️ Configuration

### Environment Setup
Ensure `.env` file includes RAG-related configuration (from RAG-INTEGRATION.md):

```bash
# MongoDB
MONGODB_URI=mongodb+srv://...
DB_NAME=your_database
COLLECTION_NAME=your_collection

# Embedding Provider
EMBEDDING_PROVIDER=mistral
MISTRAL_API_KEY=your_key

# Groq LLM
GROQ_API_KEY=your_key

# API Base URL (optional)
VITE_API_BASE_URL=http://localhost:3001
```

### API Base URL
- Development: `http://localhost:3001`
- Production: Configured via `VITE_API_BASE_URL`

## 🧪 Testing the RAG Pipeline

### Step-by-Step Test

1. **Navigate to RAG Pipeline**
   - Click "RAG Pipeline" in left sidebar
   - Verify page loads with input form

2. **Enter Test Query**
   - Example: "As a user, I want to register with email verification and OTP"
   - Click "Execute Pipeline"

3. **Monitor Progress**
   - Watch 10-step workflow progress
   - Observe real-time metrics updates

4. **Review Results**
   - Reference test cases from database
   - Generated test cases from LLM
   - Cost and performance metrics

5. **Export Results**
   - Click "Export JSON" to download
   - Click "Copy JSON" to copy to clipboard

## 📊 Performance Expectations

- **Step 1 (Input Validation)**: ~200ms
- **Step 2 (Preprocessing)**: ~500ms
- **Step 3 (Hybrid Search)**: ~1-2s (MongoDB)
- **Step 4 (Re-Ranking)**: ~1-3s (Groq LLM)
- **Step 5 (Deduplication)**: ~300-500ms
- **Step 6 (Summarization)**: ~2-5s (Groq LLM)
- **Step 7 (Prompt Building)**: ~200ms
- **Step 8 (LLM Generation)**: ~5-10s (LLM API)
- **Step 9 (Validation)**: ~100-200ms
- **Step 10 (Result Prep)**: ~100-200ms

**Total**: Approximately 10-30 seconds depending on API response times

## 🐛 Error Handling

The pipeline includes comprehensive error handling:

1. **Connection Errors**: Graceful fallbacks to hybrid search if reranking fails
2. **JSON Parsing**: Auto-recovery from truncated responses
3. **Validation Errors**: Detailed error messages with recovery suggestions
4. **API Timeouts**: Step-level error tracking without stopping pipeline
5. **Missing Data**: Fallback to default values or skip steps

## 🔮 Future Enhancements

Potential improvements for future versions:

1. **Batch Processing**: Process multiple queries in parallel
2. **Advanced Filtering**: Domain-specific, priority, and module filters
3. **Custom Prompts**: User-defined prompt templates
4. **Quality Metrics**: DeepEval integration for test quality scoring
5. **Scheduled Runs**: Automated pipeline execution on schedule
6. **WebSocket Updates**: Real-time progress via WebSocket
7. **Caching**: Cache preprocessing and search results
8. **Analytics Dashboard**: Track pipeline performance metrics

## 📚 Related Documentation

- [RAG Integration Guide](RAG-INTEGRATION.md) - Complete RAG backend setup
- [Backend API Endpoints](src/api/rag.routes.js) - Available RAG endpoints
- [Type Definitions](src/types/rag.types.ts) - TypeScript interfaces

## ✅ Implementation Checklist

- ✅ Created RagPipeline main component
- ✅ Created QueryInput sub-component
- ✅ Created WorkflowSteps sub-component
- ✅ Created MetricsPanel sub-component
- ✅ Created ResultsDisplay sub-component
- ✅ Created rag.service.ts with all API methods
- ✅ Created rag.types.ts with TypeScript definitions
- ✅ Updated App.tsx with RAG route
- ✅ Updated Sidebar.tsx with navigation item
- ✅ Updated pages/index.ts exports
- ✅ Updated services/index.ts exports
- ✅ Updated types/index.ts exports
- ✅ Created comprehensive documentation

## 🚀 Ready to Use

The RAG Pipeline is now fully integrated into the no-code project and ready for use! 

Navigate to the application, look for the ⚡ **"RAG Pipeline"** menu item in the left navigation bar, and start generating intelligent test cases!

---

**Last Updated**: April 5, 2026
**Version**: 1.0.0
**Status**: Production Ready ✅
