export interface QuizQuestion {
  id: string;
  module: string;
  conceptId: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  sourceId: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q-m01-1",
    module: "M01",
    conceptId: "concept-attention",
    question: "What does the self-attention mechanism compute inside a transformer layer?",
    options: [
      "It compresses the entire prompt into a fixed single-word hash before decoding.",
      "It lets every token weigh the relevance of all other tokens in the context window in parallel using Query, Key, and Value vectors.",
      "It retrieves exact paragraphs from an external SQL database during pretraining.",
      "It eliminates the need for tokenization by operating directly on raw UTF-8 bytes.",
    ],
    correctIndex: 1,
    explanation:
      "Self-attention projects tokens into Query, Key, and Value vectors so every token can attend to relevant context anywhere in the sequence in parallel [S004].",
    sourceId: "S004",
  },
  {
    id: "q-m01-2",
    module: "M01",
    conceptId: "concept-attention",
    question:
      "According to language model scaling laws, which three primary factors govern predictable performance improvements?",
    options: [
      "Prompt length, JSON schema strictness, and UI latency.",
      "Compute budget, parameter count, and training dataset size.",
      "Number of MCP servers, GPU fan speed, and API key count.",
      "Temperature setting, stop sequences, and context caching.",
    ],
    correctIndex: 1,
    explanation:
      "Empirical scaling laws show smooth loss improvements as compute, model parameter count, and dataset size scale together [S005].",
    sourceId: "S005",
  },
  {
    id: "q-m02-1",
    module: "M02",
    conceptId: "concept-reasoning",
    question:
      "What does Chain of Thought (CoT) achieve by letting a model write out intermediate reasoning steps?",
    options: [
      "It guarantees zero hallucinations on live web facts.",
      "It reduces total output tokens compared with direct answers.",
      "It spends extra output tokens decomposing multi-step problems, raising accuracy on logic and math tasks.",
      "It permanently updates the model weights during inference.",
    ],
    correctIndex: 2,
    explanation:
      "Chain of Thought allocates extra output tokens to step-by-step decomposition, which significantly improves accuracy on multi-step reasoning, math, and coding [S006].",
    sourceId: "S006",
  },
  {
    id: "q-m02-2",
    module: "M02",
    conceptId: "concept-reasoning",
    question:
      "Does a reasoning model's visible chain of thought always faithfully reveal every factor that influenced its final answer?",
    options: [
      "Yes, the visible trace is a mathematically exact execution log of the weights.",
      "Yes, whenever temperature is set to zero.",
      "No, research shows models can omit hints or cues that actually shaped the final answer (unfaithful reasoning).",
      "No, only because models hide tokens shorter than four characters.",
    ],
    correctIndex: 2,
    explanation:
      "Reasoning faithfulness research demonstrates that visible traces can leave out hints or factors that genuinely influenced the model's conclusion [S009].",
    sourceId: "S009",
  },
  {
    id: "q-m03-1",
    module: "M03",
    conceptId: "concept-adaptation",
    question: "When should you choose RAG instead of fine-tuning?",
    options: [
      "When the model needs up-to-date, changing facts and verifiable source citations.",
      "When you want to shrink a 70B model into a 3B model for mobile devices.",
      "When you have zero external documents and only want a consistent writing tone.",
      "When you want to remove the context window entirely.",
    ],
    correctIndex: 0,
    explanation:
      "RAG grounds responses in fresh external documents at query time with traceable citations, whereas fine-tuning is better suited for consistent style, format, or specialized behavior [S010].",
    sourceId: "S010",
  },
  {
    id: "q-m03-2",
    module: "M03",
    conceptId: "concept-adaptation",
    question: "What key memory advantage does QLoRA add on top of standard LoRA?",
    options: [
      "It removes all attention layers during fine-tuning.",
      "It quantizes the frozen base model weights to 4-bit precision during training so fine-tuning requires far less GPU memory.",
      "It stores gradients on CPU disk without using any VRAM.",
      "It doubles the precision of the base model to 32-bit floats.",
    ],
    correctIndex: 1,
    explanation:
      "QLoRA combines low-rank adapters with a 4-bit quantized frozen base model, allowing large models to be fine-tuned on a single GPU [S012].",
    sourceId: "S012",
  },
  {
    id: "q-m04-1",
    module: "M04",
    conceptId: "concept-data-moat",
    question:
      "Why do proprietary domain eval datasets create a stronger competitive advantage than simply calling the newest frontier model?",
    options: [
      "Because frontier model APIs forbid commercial usage.",
      "Because competitors can rent the same base model via API, while proprietary domain data and evals let you measure and cut real failure rates for your users.",
      "Because eval datasets automatically unlock free GPU compute.",
      "Because eval datasets eliminate the need for any model upgrades.",
    ],
    correctIndex: 1,
    explanation:
      "Access to hosted base models is commoditized; curated domain datasets and eval suites measure true production error rates and guide compounding improvements [S003].",
    sourceId: "S003",
  },
  {
    id: "q-m04-2",
    module: "M04",
    conceptId: "concept-data-moat",
    question:
      "Which statement accurately reflects data quality and licensing in enterprise AI systems?",
    options: [
      "Adding uncurated, duplicated, or outdated documents always improves RAG and fine-tuning.",
      "Vendor contracts never affect ownership of feedback logs or operational traces.",
      "Clean, curated domain data beats raw volume, and contracts must protect ownership and licensing of operational logs and feedback.",
      "Synthetic data never needs validation against real ground truth.",
    ],
    correctIndex: 2,
    explanation:
      "Noisy or stale documents degrade retrieval and training, and teams must secure licensing and ownership of operational data so feedback loops are not locked inside third-party vendors [S005].",
    sourceId: "S005",
  },
  {
    id: "q-m05-1",
    module: "M05",
    conceptId: "concept-open-vs-closed",
    question:
      "Which two independent axes should architects separate when evaluating open weights versus closed APIs?",
    options: [
      "Token count and prompt language.",
      "Model license (open weights vs closed) and hosting model (self-hosted hardware vs managed cloud API).",
      "Context window size and markdown formatting.",
      "Fine-tuning epoch count and browser choice.",
    ],
    correctIndex: 1,
    explanation:
      "Open-weights models can be self-hosted or consumed through managed cloud APIs; separating license from operations clarifies both compliance and cost [S014].",
    sourceId: "S014",
  },
  {
    id: "q-m05-2",
    module: "M05",
    conceptId: "concept-open-vs-closed",
    question:
      "Why is 'open weights' not synonymous with 'zero operating cost'?",
    options: [
      "Open-weights models always charge a per-token royalty to the original lab.",
      "Self-hosting still requires hardware capital, electricity, cooling, monitoring, and engineering time in total cost of ownership (TCO).",
      "Open-weights models cannot run on standard Linux servers.",
      "Open-weights models only accept batch requests once per week.",
    ],
    correctIndex: 1,
    explanation:
      "True break-even comparisons must include GPU depreciation, power, cooling, and engineering maintenance alongside cloud API token spend [S014].",
    sourceId: "S014",
  },
  {
    id: "q-m06-1",
    module: "M06",
    conceptId: "concept-kv-cache",
    question:
      "Roughly how much memory do the weights alone require for a 27B parameter model quantized to 4-bit precision?",
    options: [
      "About 3.4 GB plus KV-cache.",
      "About 13.5 GB for the weights (27 billion x 4 bits / 8), plus additional memory for the KV-cache during inference.",
      "About 54 GB for the weights alone.",
      "About 108 GB regardless of quantization.",
    ],
    correctIndex: 1,
    explanation:
      "At 4 bits (0.5 bytes) per parameter, 27 billion parameters occupy roughly 13.5 GB before adding KV-cache and runtime overhead [S008].",
    sourceId: "S008",
  },
  {
    id: "q-m06-2",
    module: "M06",
    conceptId: "concept-kv-cache",
    question: "What problem does PagedAttention solve in serving engines like vLLM?",
    options: [
      "It compresses training corpora into PDF pages before tokenization.",
      "It allocates the KV-cache in fixed-size memory blocks to eliminate fragmentation and serve more concurrent requests.",
      "It replaces GPU VRAM with browser localStorage.",
      "It removes the need for prompt templates.",
    ],
    correctIndex: 1,
    explanation:
      "PagedAttention partitions KV-cache memory into non-contiguous blocks like OS virtual memory, eliminating fragmentation and boosting concurrency [S014].",
    sourceId: "S014",
  },
  {
    id: "q-m07-1",
    module: "M07",
    conceptId: "concept-gpu-hardware",
    question:
      "What is most often the primary bottleneck for tokens per second during single-user LLM inference on a GPU?",
    options: [
      "Disk read speed from an NVMe drive during decoding.",
      "High Bandwidth Memory (HBM) bandwidth in GB/s, because model weights must be streamed from memory for every generated token.",
      "The number of USB ports on the server motherboard.",
      "Peak FP64 scientific computing FLOPS.",
    ],
    correctIndex: 1,
    explanation:
      "Generating each token in low-batch inference requires reading the full weight matrix from HBM, making memory bandwidth (GB/s) the dominant bottleneck [S015].",
    sourceId: "S015",
  },
  {
    id: "q-m07-2",
    module: "M07",
    conceptId: "concept-gpu-hardware",
    question:
      "How does FlashAttention speed up attention computation while lowering memory usage?",
    options: [
      "By skipping every second token in the input prompt.",
      "By tiling attention calculations inside fast on-chip SRAM to drastically reduce slow reads and writes to HBM.",
      "By moving matrix multiplications onto the host CPU.",
      "By converting all weights to 1-bit integers at runtime.",
    ],
    correctIndex: 1,
    explanation:
      "FlashAttention is IO-aware: it computes exact attention in blocks inside fast on-chip SRAM so large intermediate matrices never round-trip through HBM [S015].",
    sourceId: "S015",
  },
  {
    id: "q-m08-1",
    module: "M08",
    conceptId: "concept-agent-loop",
    question:
      "What is the core difference between a single model call and an AI agent?",
    options: [
      "An agent uses a larger font size in the chat interface.",
      "An agent runs in a loop where the model dynamically chooses and calls tools, reads observations, and repeats until done or max_steps is reached.",
      "An agent never calls external tools or APIs.",
      "An agent always trains new model weights after each message.",
    ],
    correctIndex: 1,
    explanation:
      "Unlike a single prompt-response call, an agent iterates in a feedback loop, selecting tools and adapting to returned observations within a bounded step budget [S025].",
    sourceId: "S025",
  },
  {
    id: "q-m08-2",
    module: "M08",
    conceptId: "concept-agent-loop",
    question:
      "What two phases does the ReAct pattern interleave during each step of an agent loop?",
    options: [
      "Pretraining and quantization.",
      "Reasoning (thought) and acting (tool invocation) grounded in environment observations.",
      "CSS styling and SQL indexing.",
      "Encryption and DNS routing.",
    ],
    correctIndex: 1,
    explanation:
      "ReAct interleaves explicit reasoning traces with tool actions, updating the next reasoning step from each observed tool result [S001].",
    sourceId: "S001",
  },
  {
    id: "q-m08-3",
    module: "M08",
    conceptId: "concept-mcp",
    question:
      "What integration problem does Model Context Protocol (MCP) solve for AI agents?",
    options: [
      "It replaces HTTPS across the public internet.",
      "It provides one open standard between agent clients and tool servers so tool integrations can be reused without custom glue code per client.",
      "It automatically increases GPU VRAM by 50 percent.",
      "It translates every programming language into Python.",
    ],
    correctIndex: 1,
    explanation:
      "MCP defines a standard JSON-RPC protocol between clients and servers so tools and resources can be built once and reused across compatible agents [S023].",
    sourceId: "S023",
  },
  {
    id: "q-m08-4",
    module: "M08",
    conceptId: "concept-mcp",
    question:
      "Does adopting MCP alone make your tool calls safe against prompt injection and unauthorized access?",
    options: [
      "Yes, MCP automatically sandboxes and authorizes every server.",
      "Yes, as long as the server runs over stdio.",
      "No, access control, parameter validation, and prompt-injection defenses must still be implemented in the server and host environment.",
      "No, because MCP forbids authentication headers.",
    ],
    correctIndex: 2,
    explanation:
      "MCP standardizes transport and tool discovery, not security policy; authorization, validation, and prompt-injection defenses remain the responsibility of the host and server [S023].",
    sourceId: "S023",
  },
  {
    id: "q-m09-1",
    module: "M09",
    conceptId: "concept-hooks-skills",
    question:
      "How does an instruction file (such as AGENTS.md) differ from a PreToolUse hook in agent governance?",
    options: [
      "Instruction files are compiled to machine code while hooks are plain markdown.",
      "Instruction files are probabilistic guidance to the model, whereas a hook runs deterministic code that can physically block disallowed actions.",
      "Hooks only change UI colors while instruction files block shell commands.",
      "There is no difference; both are enforced identically by the OS kernel.",
    ],
    correctIndex: 1,
    explanation:
      "Instruction files influence model behavior probabilistically inside context, whereas PreToolUse hooks execute deterministic host code capable of blocking tool calls [S024].",
    sourceId: "S024",
  },
  {
    id: "q-m09-2",
    module: "M09",
    conceptId: "concept-hooks-skills",
    question:
      "Which exit code does a Claude Code PreToolUse hook return to deterministically block a disallowed edit?",
    options: [
      "Exit code 0 with a warning on stdout.",
      "Exit code 1 with an empty output stream.",
      "Exit code 2 together with a clear rule explanation on stderr.",
      "Exit code 404 formatted as HTML.",
    ],
    correctIndex: 2,
    explanation:
      "Returning exit code 2 from a PreToolUse hook blocks the tool invocation and feeds the stderr message back to the agent explaining which policy prevented it [S024].",
    sourceId: "S024",
  },
  {
    id: "q-m10-1",
    module: "M10",
    conceptId: "concept-security",
    question: "What is indirect prompt injection?",
    options: [
      "A syntax error in a local JSON configuration file.",
      "Malicious instructions hidden inside external data (web pages, PDFs, or emails) that trick an agent into misusing its tools.",
      "A slow API response caused by rate limiting.",
      "A technique for compressing prompt templates to save tokens.",
    ],
    correctIndex: 1,
    explanation:
      "Indirect prompt injection embeds adversarial instructions inside untrusted external content so an agent reading that content gets hijacked [S016].",
    sourceId: "S016",
  },
  {
    id: "q-m10-2",
    module: "M10",
    conceptId: "concept-security",
    question:
      "Why is writing 'ignore prompt injection' in the system prompt insufficient as a security defense?",
    options: [
      "Because system prompts are limited to 100 tokens.",
      "Because language models cannot guarantee separation between instructions and data; security must be enforced in code with least privilege, guardrails, and approval gates.",
      "Because API providers strip system prompts from all requests.",
      "Because prompt injection only targets image generation models.",
    ],
    correctIndex: 1,
    explanation:
      "Instructions and untrusted text share the same token stream, so reliable security requires least-privilege tool scoping, external guardrails, and deterministic host checks [S017].",
    sourceId: "S017",
  },
  {
    id: "q-m11-1",
    module: "M11",
    conceptId: "concept-eval-harness",
    question:
      "Why should an evaluation suite run before and after every change and be logged against the git commit?",
    options: [
      "To increase the size of the repository history.",
      "To objectively measure accuracy gains and immediately detect regressions on previously passing cases.",
      "To replace unit tests in the rest of the codebase.",
      "To avoid needing version control for prompts.",
    ],
    correctIndex: 1,
    explanation:
      "Commit-linked eval runs provide objective before-and-after measurements so teams catch regressions immediately instead of relying on intuition [S003].",
    sourceId: "S003",
  },
  {
    id: "q-m11-2",
    module: "M11",
    conceptId: "concept-eval-harness",
    question: "What does the term 'agent washing' refer to in the AI market?",
    options: [
      "Clearing cached embeddings before indexing new documents.",
      "Marketing simple fixed workflows or cherry-picked demos as autonomous agents without reproducible evaluations.",
      "Running automated linters over markdown files.",
      "Anonymizing customer names in production logs.",
    ],
    correctIndex: 1,
    explanation:
      "Agent washing describes rebranding basic scripted workflows or curated demos as autonomous agents without transparent, verifiable eval benchmarks [S003].",
    sourceId: "S003",
  },
  {
    id: "q-m12-1",
    module: "M12",
    conceptId: "concept-unfiltered-models",
    question:
      "Conceptually, what are 'abliterated' models and what primary risk do they introduce for an enterprise?",
    options: [
      "Models compressed to 4-bit precision that only increase disk space.",
      "Models whose built-in refusal direction has been weakened at the weight level, removing baseline safeguards and raising risks of unsafe output and policy breaches.",
      "Models optimized exclusively for SQL analytics.",
      "Models hosted inside sovereign European data centers.",
    ],
    correctIndex: 1,
    explanation:
      "Abliterated models have weakened internal refusal mechanisms, removing baseline safety behavior and significantly elevating compliance, misuse, and reputational risk [S018].",
    sourceId: "S018",
  },
  {
    id: "q-m12-2",
    module: "M12",
    conceptId: "concept-unfiltered-models",
    question:
      "Which governance misconception should enterprise architects reject when reviewing unfiltered open-weights models?",
    options: [
      "Checking model provenance and safety cards before production adoption.",
      "Pairing deployed models with independent external guardrails.",
      "Assuming that removing built-in refusal makes a model smarter or more factual.",
      "Maintaining an approved internal model registry.",
    ],
    correctIndex: 2,
    explanation:
      "Removing refusal behavior does not improve reasoning or factuality; it only strips away a safety layer, while production systems still require vetted registries and external guardrails [S018].",
    sourceId: "S018",
  },
  {
    id: "q-m13-1",
    module: "M13",
    conceptId: "concept-llm-wiki-memory",
    question:
      "What is the main advantage of the LLM Wiki pattern compared with re-reading raw documents on every question?",
    options: [
      "It removes the need to store original raw sources.",
      "Knowledge is distilled and cross-linked once at ingest into structured markdown pages with source IDs and lint checks, making queries far more precise.",
      "It eliminates the need for any LLM calls during retrieval.",
      "It guarantees every wiki page stays under 50 words.",
    ],
    correctIndex: 1,
    explanation:
      "The LLM Wiki pattern synthesizes raw sources into structured, cross-linked, cited markdown pages once during ingest and maintains them with lint checks [S022].",
    sourceId: "S022",
  },
  {
    id: "q-m13-2",
    module: "M13",
    conceptId: "concept-llm-wiki-memory",
    question: "What does the 'Lost in the Middle' phenomenon describe?",
    options: [
      "Models dropping tokens when network latency exceeds 500 ms.",
      "Models retrieving facts less accurately when relevant evidence sits in the middle of a very long context window rather than near the beginning or end.",
      "GPU clusters losing half their bandwidth at 50 percent utilization.",
      "Users abandoning multi-step onboarding wizards halfway through.",
    ],
    correctIndex: 1,
    explanation:
      "Empirical studies show retrieval accuracy degrades when key facts sit buried in the middle of long contexts compared with the start or end [S021].",
    sourceId: "S021",
  },
  {
    id: "q-m14-1",
    module: "M14",
    conceptId: "concept-ai-economics",
    question:
      "Why is comparing only list price per million input tokens between two models often misleading?",
    options: [
      "Because input tokens are always billed in euros rather than dollars.",
      "Because output tokens typically cost three to five times more, and a reasoning model may emit far more tokens to complete the same task.",
      "Because API vendors never charge for output tokens.",
      "Because token counts are identical across every model family.",
    ],
    correctIndex: 1,
    explanation:
      "Output tokens carry much higher prices than input tokens and vary wildly with verbosity or reasoning length, so teams must measure cost per completed task [S027].",
    sourceId: "S027",
  },
  {
    id: "q-m14-2",
    module: "M14",
    conceptId: "concept-ai-economics",
    question:
      "Which two API optimization techniques cut token spend for repeated prompts and non-urgent workloads?",
    options: [
      "Higher temperature and longer system prompts.",
      "Prompt caching (reusing shared prefixes) and batch processing (asynchronous execution at discounted pricing).",
      "Disabling structured output and removing stop sequences.",
      "Sending identical requests concurrently to three providers.",
    ],
    correctIndex: 1,
    explanation:
      "Prompt caching lowers cost on repeated prefix tokens, while asynchronous batch APIs typically discount non-real-time workloads by around half [S027].",
    sourceId: "S027",
  },
  {
    id: "q-m15-1",
    module: "M15",
    conceptId: "concept-regulation",
    question: "How does the EU AI Act classify AI systems into regulatory tiers?",
    options: [
      "By programming language: Python, TypeScript, Rust, and C++.",
      "By risk level: unacceptable (prohibited), high risk, limited risk, and minimal risk.",
      "By model parameter count alone.",
      "By whether the UI uses dark mode or light mode.",
    ],
    correctIndex: 1,
    explanation:
      "The EU AI Act applies proportionate obligations across four risk tiers: prohibited, high risk, limited risk, and minimal risk [S026].",
    sourceId: "S026",
  },
  {
    id: "q-m15-2",
    module: "M15",
    conceptId: "concept-regulation",
    question:
      "Does the EU AI Act apply only to foundation model builders, or also to enterprises deploying AI systems?",
    options: [
      "Only to foundation model labs headquartered inside the EU.",
      "Only to open-source hobbyist projects.",
      "It also applies to organizations deploying AI systems, including obligations for human oversight, documentation, and risk classification.",
      "It applies exclusively to hardware manufacturers.",
    ],
    correctIndex: 2,
    explanation:
      "Deployers carry explicit obligations under the EU AI Act for risk classification, oversight, and documentation alongside GDPR compliance [S026].",
    sourceId: "S026",
  },
];
