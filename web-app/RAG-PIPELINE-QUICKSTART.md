# 🚀 RAG Pipeline - Quick Start Guide

## Menu Navigation

The RAG Pipeline is now accessible as a main menu item in the left sidebar:

```
┌─────────────────────────────────────┐
│  NO-CODE UI AUTOMATION PLATFORM     │
├─────────────────────────────────────┤
│                                     │
│ 📊 Dashboard                        │
│ 📝 Editor                           │
│ ▶️  Execution                        │
│ ⚡ RAG Pipeline        ← NEW        │
│ 📜 History                          │
│ ⚙️  Settings                        │
│                                     │
└─────────────────────────────────────┘
```

## 🎯 How to Access

1. Open the no-code project in your browser
2. Look for the **⚡ RAG Pipeline** menu item (with lightning bolt icon)
3. Click to navigate to `/rag-pipeline`
4. The RAG Pipeline page will load with the query input form

## 💡 What You Can Do

### 1. Enter User Story
```
Input: "As a user, I want to register with email verification and OTP"
```

### 2. Execute Pipeline
Click "Execute Pipeline" button to start the 10-step RAG workflow

### 3. Monitor Progress
Real-time progress bar shows:
- ⏳ Current step being executed
- 📊 Metrics for completed steps
- ✅ Completion percentage

### 4. Review Results
- **Reference Test Cases**: Similar test cases from your database
- **Generated Test Cases**: New test cases created by the AI
- **Metrics Panel**: Cost, timing, and performance data

### 5. Export Results
- Download as JSON file
- Copy to clipboard
- Share with team

## 📋 Workflow Steps

```
1️⃣  Input Validation
      ↓
2️⃣  Query Preprocessing (normalize, expand abbreviations, synonyms)
      ↓
3️⃣  Hybrid Search (BM25 + Vector similarity)
      ↓
4️⃣  RRF Re-Ranking (reciprocal rank fusion)
      ↓
5️⃣  Deduplication (remove similar results)
      ↓
6️⃣  Summarization (generate RAG summary)
      ↓
7️⃣  Prompt Building (add context)
      ↓
8️⃣  LLM Generation (create test cases)
      ↓
9️⃣  JSON Validation (parse and validate)
      ↓
🔟 Result Display (format for UI)
```

## 🔑 Key Features

✨ **AI-Powered** - Uses LLM for intelligent test generation  
🔍 **Smart Search** - Hybrid approach combining lexical & semantic search  
📊 **Real-Time Metrics** - Cost tracking, performance monitoring  
🏋️ **Robust** - Auto-recovery from errors with fallback strategies  
💾 **Export** - Download or copy results instantly  
🎨 **User-Friendly** - Clear visual workflow with progress tracking  

## ⚙️ Behind the Scenes

### Components Created
- `RagPipeline.tsx` - Main orchestrator
- `QueryInput.tsx` - User input form
- `WorkflowSteps.tsx` - Progress indicator
- `MetricsPanel.tsx` - Statistics display
- `ResultsDisplay.tsx` - Results viewer

### Services Created
- `rag.service.ts` - API integration with 10+ methods

### Types Created
- `rag.types.ts` - TypeScript definitions for all data structures

### Files Modified
- `App.tsx` - Added `/rag-pipeline` route
- `Sidebar.tsx` - Added menu item with icon
- `pages/index.ts` - Exported RagPipeline component
- `services/index.ts` - Exported ragService
- `types/index.ts` - Exported RAG types

## 📱 Responsive Design

The RAG Pipeline works on all screen sizes:
- **Desktop**: Full sidebar with all text + metrics panel on right
- **Tablet**: Collapsible sidebar with full-width content
- **Mobile**: Slide-in menu with stacked layouts

## 🎨 Visual Example

### Query Input
```
┌────────────────────────────────────────────┐
│ User Story Input                           │
├────────────────────────────────────────────┤
│                                            │
│ Enter a user story or feature...          │
│                                            │
│ ┌──────────────────────────────────────┐  │
│ │ As a patient, I want to register     │  │
│ │ with OTP verification for secure     │  │
│ │ account creation...                   │  │
│ └──────────────────────────────────────┘  │
│                                            │
│ [Execute Pipeline]  [Reset]              │
│                                            │
└────────────────────────────────────────────┘
```

### Workflow Progress
```
┌────────────────────────────────────────────┐
│ Workflow Progress                ✅ 6/10   │
├────────────────────────────────────────────┤
│                                            │
│ ✅ 1. Input Validation                    │
│ ─ ⏳ 2. Query Preprocessing (Running)     │
│ ⟳  3. Hybrid Search                      │
│    4. RRF Re-Ranking                     │
│    5. Deduplication                      │
│    6. Summarization                      │
│    7. Prompt Building                    │
│    8. LLM Generation                     │
│    9. JSON Validation                    │
│    10. Result Display                    │
│                                            │
└────────────────────────────────────────────┘
```

### Metrics Panel
```
┌────────────────────────────────────────────┐
│ Status: ✅ Completed                      │
│ Execution Time: 15.42s                    │
├────────────────────────────────────────────┤
│ Search Results: 47                        │
│ Relevant Results: 10                      │
│ Duplicates Removed: 5                     │
│ Avg Similarity: 0.823                     │
│ Generated Test Cases: 6                   │
├────────────────────────────────────────────┤
│ Cost Analysis                              │
│ Preprocessing: $0.0012                    │
│ Generation: $0.0045                       │
│ Total: $0.0057                            │
├────────────────────────────────────────────┤
│ Timing Breakdown                           │
│ Search Time: 1200ms                       │
│ Reranking Time: 3400ms                    │
│ Total Time: 15.42s                        │
└────────────────────────────────────────────┘
```

## 🎯 Common Use Cases

### Use Case 1: Expand Existing Test Cases
```
Input: "Patient registration with email verification"

Results:
✓ Finds 47 related test cases from database
✓ Generates 6 new test cases for gaps
✓ Cost: $0.0057
✓ Time: 15 seconds
```

### Use Case 2: New Feature Coverage
```
Input: "Two-factor authentication with SMS verification"

Results:
✓ Searches for similar auth test cases
✓ Learns from existing patterns
✓ Generates comprehensive 2FA test cases
✓ Includes edge cases and error scenarios
```

### Use Case 3: Quality Improvement
```
Input: "Patient discharge workflow with document generation"

Results:
✓ Retrieves 30+ related workflow test cases
✓ Analyzes gaps in coverage
✓ Generates test cases for uncovered scenarios
✓ Includes performance and error handling tests
```

## 🔧 Configuration

The RAG Pipeline requires the backend to be running with:

```bash
✓ MongoDB database with test cases
✓ Vector indexes configured
✓ Groq API key for LLM
✓ Embedding provider configured (Mistral, OpenAI, or Cohere)
```

See [RAG-INTEGRATION.md](../../RAG-INTEGRATION.md) for complete setup.

## 🆘 Troubleshooting

| Issue | Solution |
|-------|----------|
| Button is disabled | Enter text in the user story field |
| Pipeline fails | Check backend is running at http://localhost:3001 |
| Empty results | Ensure database has test cases with embeddings |
| Truncated response | Check maxTokens setting in generation |
| Cost is high | Look for overly long queries or batch processing |

## 📚 Learn More

- [RAG Pipeline Implementation](RAG-PIPELINE-IMPLEMENTATION.md) - Complete technical details
- [RAG Integration Guide](../../RAG-INTEGRATION.md) - Backend setup and configuration
- Types: `src/types/rag.types.ts` - TypeScript interfaces
- Service: `src/services/rag.service.ts` - API methods

## 🎓 Example Workflow

```
Step 1: Create User Story
Input: "Healthcare provider wants patient self-service appointment booking"

Step 2: Execute Pipeline
→ System searches database for appointment-related test cases
→ Finds: Patient lookup, time slot selection, booking confirmation patterns

Step 3: AI Generation
→ LLM learns from existing patterns
→ Generates: 6 new comprehensive test cases
→ Includes: Happy paths, error scenarios, edge cases

Step 4: Review & Export
→ Display reference test cases (for context)
→ Display generated test cases (new coverage)
→ Export as JSON for team

Step 5: Use in Testing
→ Copy generated test cases to test management system
→ Execute against application
→ Validate coverage and quality
```

## ✨ Tips & Tricks

1. **Clear Queries Work Best** - "User registration with OTP" is better than vague descriptions
2. **Use Domain Terms** - The system recognizes healthcare terms (patient, doctor, appointment, etc.)
3. **Abbreviations Auto-Expand** - OTP → One-Time Password, MRN → Medical Record Number
4. **Multiple Variations** - System generates synonym variations for better matching
5. **Export Immediately** - Results can be copied or downloaded while reviewing

---

**Ready to use RAG Pipeline? Click the ⚡ icon in the left menu!**

For questions or issues, refer to the technical documentation files.
