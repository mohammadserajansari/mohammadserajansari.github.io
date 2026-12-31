// Every public fact on the site, in the owner's own wording.
// The page, the Neural Kernel and the skills map all read this file, so anything left out here appears in none of them.

export type Field = 'agents' | 'rag' | 'vision';

export const FIELDS: Record<Field, string> = {
  agents: 'Agentic & LLMs',
  rag: 'Healthcare & RAG',
  vision: 'Quantum & 3D Vision',
};

export const LINKS = {
  github: 'https://github.com/mohammadserajansari',
  linkedin: 'https://www.linkedin.com/in/ansariserajmd/',
  resume: '/Mohammad_Seraj_Resume.pdf',
  paper:
    'https://pubs.acs.org/acsodf/article/doi/10.1021/acsomega.6c10110/5464047/Developing-a-Quantum-Physics-Inspired-Machine?searchresult=1',
};

export const PROFILE = {
  name: 'Mohammad Seraj',
  role: 'AI Solutions Engineer • LLM & Agentic Systems Architect',
  credential: 'M.Tech IIIT-Delhi (Computational Biology) • AIR 133 DBT GAT-B',
  intro:
    'Building agentic AI workflows, enterprise RAG systems, and intelligent document-processing pipelines. Research interests span computational drug discovery, quantum-inspired graph neural networks, and biomedical deep learning—bringing together production AI engineering and scientific research to solve complex, real-world problems.',
};

export const ABOUT = {
  title: 'Bridging Deep Research with Enterprise Production AI',
  story: [
    'Driven by a curiosity for how intelligence can solve complex problems, this journey spans the worlds of AI engineering, scientific research, and computational biology. An M.Tech from IIIT Delhi laid the foundation for exploring problems at the intersection of biology, mathematics, and machine learning.',
    'Today, that curiosity translates into building agentic AI systems, intelligent document-processing workflows, and scalable LLM applications.',
    'Beyond enterprise AI, research in computational drug discovery, graph neural networks, and biomedical deep learning reflects a broader ambition: to explore what AI can make possible, push beyond conventional approaches, and turn challenging ideas into meaningful solutions.',
  ],
  metrics: [
    { value: '1.5+ Yrs', label: 'Production AI / LLM Experience' },
    { value: '< 30 Min', label: 'Clinical Match Time (from months)' },
    { value: '~70%', label: 'Manual Review Effort Reduction' },
    { value: '0.9248 R²', label: 'Hybrid quantum model, LogP prediction' },
    { value: '+64%', label: '3D MRI Diagnostic Accuracy Gain' },
  ],
  pillars: [
    {
      title: 'Agentic AI & Multi-Agent Swarms',
      text: 'Designing autonomous multi-agent systems (CrewAI, LangGraph) with tool calling, memory management, and deterministic guardrails that eliminate hallucinations.',
    },
    {
      title: 'Enterprise RAG & Vector Intelligence',
      text: 'Architecting production semantic retrieval pipelines with PGVector and Qdrant. Implementing end-to-end evaluation with RAGAS and LangSmith observability.',
    },
    {
      title: 'Biomedical & Clinical NLP Systems',
      text: 'Fine-tuning BioBERT and domain LLMs with PEFT/QLoRA (4-bit quantization). Engineering HIPAA-compliant microservices on AWS Bedrock (Claude 3.5 Sonnet) and Snowflake.',
    },
    {
      title: 'Quantum-Physics ML & 3D Vision',
      text: 'Combining quantum chemical descriptors with Graph Neural Networks for molecular solubility (published in ACS Omega) and volumetric 3D deep learning on MRI .nii files.',
    },
  ],
};

export const EXPERIENCE = [
  {
    id: 'mgt',
    company: 'MGT (Amerisource Solutions Pvt. Ltd.)',
    role: 'AI Solutions Engineer',
    dates: 'Jun 2026 – Present',
    location: 'Remote',
    type: 'Full-time',
    summary:
      'Building agentic AI workflows and OCR-based document intelligence services, with LLM observability and deployment support.',
    points: [
      'Developing agentic AI workflows with LangChain and LangGraph for tool execution, contextual reasoning, and multi-step information processing.',
      'Building OCR-based document intelligence pipelines for scanned-document understanding and structured data extraction.',
      'Implementing AI-powered document analysis with LLM reasoning and prompt engineering to improve retrieval, classification, and response accuracy.',
      'Developing FastAPI services and integrating LiteLLM observability for request monitoring, usage tracking, and performance analysis.',
      'Supporting containerization and cloud deployment workflows with Docker, Azure, Git, and CI/CD.',
    ],
    stack: ['Agentic AI', 'CrewAI', 'LangGraph', 'LangChain', 'OCR', 'LiteLLM', 'FastAPI', 'Azure', 'Docker'],
  },
  {
    id: 'independent',
    company: 'Freelance AI Engineer / Independent Research',
    role: 'Independent AI Researcher',
    dates: 'Nov 2025 – June 2026',
    location: 'Remote',
    type: 'Research & Consulting',
    summary:
      'Co-authored a research paper on quantum-inspired molecular property prediction, published in ACS Omega (ACS Publications).',
    points: [
      'Co-authored “Developing a Quantum Physics-Inspired Machine Learning Model for Partition Coefficient Prediction”, published in ACS Omega in November 2026.',
      'Combined quantum chemical descriptors with Graph Neural Networks for molecular property prediction.',
      'Consulted biotech and AI startups on LLM applications, agentic tools, and computational drug discovery workflows.',
    ],
    stack: ['PyTorch Geometric', 'GNNs', 'RDKit', 'DeepChem', 'Mordred', 'Quantum Chemistry', 'scikit-learn'],
  },
  {
    id: 'anervea',
    company: 'Anervea Data Labs Private Limited',
    role: 'AI Developer',
    dates: 'Apr 2025 – Oct 2025',
    location: 'Pune, Maharashtra, India',
    type: 'Full-time',
    summary:
      'Worked on clinical-trial recruitment workflows, protocol parsing, clinical-code retrieval, and biomedical NLP.',
    points: [
      'Built NLP ingestion pipelines with AWS Textract and AWS Bedrock (Claude 3.5 Sonnet) to structure trial inclusion and exclusion criteria.',
      'Implemented PGVector retrieval for ICD-10, CPT, and LOINC medical codes to support cohort identification.',
      'Reduced patient identification time from several months to under 30 minutes and cut manual screening effort by about 70%.',
      'Integrated with Komodo Workspace and developed RAG evaluation and tracing with RAGAS and LangSmith.',
      'Fine-tuned BioBERT for clinical-trial NLP classification with PEFT/QLoRA; supported Docker and Jenkins workflows.',
    ],
    stack: ['AWS Bedrock', 'AWS Textract', 'PGVector', 'RAGAS', 'LangSmith', 'BioBERT', 'PEFT/QLoRA', 'Docker', 'Jenkins'],
  },
  {
    id: 'neurocare',
    company: 'NeuroCare-eLab',
    role: 'Research Assistant',
    dates: 'Jun 2024 – Apr 2025',
    location: 'New Delhi, India',
    type: 'Research',
    summary:
      'Conducted computational drug-discovery research comparing graph neural networks with classical machine-learning baselines for LogP prediction.',
    points: [
      'Explored LogP prediction and molecular solubility using classical and quantum descriptors, including QM, QMPSA, and ΔG.',
      'Benchmarked GNN, XGBoost, Random Forest, and ExtraTrees with 5-fold cross-validation.',
      'In the published results, the hybrid model achieved R² = 0.9248, MAE = 0.3511, and RMSE = 0.4981; the GNN achieved R² = 0.8936.',
      'Worked across preprocessing, molecular representations, and reproducible computational pipelines.',
    ],
    stack: ['Python', 'PyTorch', 'GNNs', 'RDKit', 'Mordred', 'DeepChem', 'scikit-learn'],
  },
  {
    id: 'thesis',
    company: 'Indraprastha Institute of Information Technology Delhi (IIIT-D)',
    role: 'Researcher | M.Tech Thesis',
    dates: 'Jun 2023 – May 2024',
    location: 'New Delhi, India',
    type: 'Academic Research',
    summary: 'M.Tech thesis work on volumetric MRI modeling and multi-view classification for Alzheimer’s diagnosis.',
    points: [
      'Developed a volumetric deep-learning workflow for .nii MRI data and compared it with 2D slice baselines.',
      'Built multi-view YOLOv8n classifiers using axial, coronal, and sagittal views.',
      'Improved diagnostic accuracy by 64% over 2D slice baselines; the multi-view ensemble achieved 75% accuracy.',
    ],
    stack: ['PyTorch', 'TensorFlow', 'YOLOv8n', 'OpenCV', '3D MRI', 'Medical Imaging'],
  },
];

export interface Project {
  id: string;
  title: string;
  tagline: string;
  text: string;
  result: string;
  stack: string[];
  field: Field;
  featured?: boolean;
  /** Absent when the original site links to the GitHub profile, not to a repository. */
  repo?: string;
  /** The role it was built in. */
  madeAt?: string;
}

const repo = (name: string) => `${LINKS.github}/${name}`;

export const PROJECTS: Project[] = [
  {
    id: 'dealership',
    title: 'Autonomous Voice-Enabled Dealership Agent',
    tagline: 'Multi-Agent Voice Automation with Zero Hallucination',
    text: 'Engineered an enterprise multi-agent system using CrewAI and Llama 3.3 for end-to-end customer service workflows: test-drive scheduling, intent detection, and dynamic knowledge base lookup. Features a sub-second voice pipeline using Deepgram Nova-2 (STT) and Aura (TTS) with tool-level deterministic guardrails eliminating scheduling hallucinations.',
    result: 'Sub-second Voice Latency • Zero-Hallucination Guardrails',
    stack: ['CrewAI', 'LangChain', 'Llama 3.3', 'FastAPI', 'Deepgram Nova-2', 'Docker'],
    field: 'agents',
    featured: true,
    repo: repo('dealership-voice-ai'),
  },
  {
    id: 'recruitment',
    title: 'Clinical Trial Patient Recruitment RAG Platform',
    tagline: 'HIPAA-Compliant AI Patient Matching Engine',
    text: 'Architected and deployed an AI-powered system that slashed patient identification time from several months to under 30 minutes. Implemented automated protocol ingestion using AWS Textract & Bedrock (Claude 3.5 Sonnet) with PGVector semantic retrieval for ICD-10, CPT, and LOINC codes, cutting manual screening effort by ~70%. Evaluated via RAGAS and LangSmith.',
    result: 'Time Reduced: Months to <30 Mins • 70% Manual Reduction',
    stack: ['Claude 3.5 Sonnet', 'AWS Bedrock', 'PGVector', 'RAGAS', 'LangSmith', 'Komodo', 'Snowflake'],
    field: 'rag',
    featured: true,
    madeAt: 'anervea',
  },
  {
    id: 'quantum',
    title: 'Quantum-Physics Inspired Molecular GNN',
    tagline: 'LogP Partition Coefficient Prediction',
    text: 'Pioneered a machine learning pipeline combining classical and quantum descriptors (QM, QMPSA, ΔG) with Graph Neural Networks for computational drug discovery. In the published results, the hybrid model achieved R² = 0.9248 and MAE = 0.3511, ahead of ExtraTrees (0.9141) and the graph network (0.8936). This line of research led to a co-authored paper in ACS Omega (ACS Publications).',
    result: 'Hybrid Model R² = 0.9248 • Published in ACS Omega',
    stack: ['PyTorch Geometric', 'GNNs', 'RDKit', 'Modred', 'DeepChem', 'scikit-learn'],
    field: 'vision',
    featured: true,
    madeAt: 'neurocare',
  },
  {
    id: 'mri',
    title: 'Volumetric 3D Deep Learning Alzheimer’s Diagnostics',
    tagline: 'M.Tech Thesis at IIIT Delhi on .nii Neuroimaging',
    text: 'Engineered a volumetric 3D deep learning model on 3D MRI neuroimaging scans (.nii files), improving Alzheimer’s diagnostic classification accuracy by 64% over traditional 2D slice baselines. Developed multi-view YOLOv8n classifiers across axial, coronal, and sagittal planes, creating an ensemble achieving 75% overall accuracy.',
    result: '+64% Accuracy Gain over 2D • Multi-View Ensemble 75%',
    stack: ['PyTorch', 'TensorFlow', 'YOLOv8n', 'OpenCV', '3D MRI (.nii)', 'Medical Imaging'],
    field: 'vision',
    featured: true,
    madeAt: 'thesis',
  },
  {
    id: 'researcher',
    title: 'Multi-Agent Research & Reporting System',
    tagline: 'Collaborative Research Across Web Sources and Documents',
    text: 'Built a CrewAI research workflow that plans a query, gathers web and uploaded-document evidence, extracts findings, compares sources, and generates a report with confidence scoring. Supports multi-file input, local Ollama models, Tavily search, FastAPI, and persistent SQLite sessions.',
    result: 'Six-Agent Research Workflow • Multi-Format Document Analysis',
    stack: ['CrewAI', 'Ollama', 'FastAPI', 'Tavily', 'SQLite', 'Docker'],
    field: 'agents',
    featured: true,
    repo: repo('multi-agent-researcher'),
  },
  {
    id: 'eccn',
    title: 'ECCN Classification RAG',
    tagline: 'Grounded Export Control Classification',
    text: 'Created a retrieval-augmented classifier for matching product descriptions to export control classification numbers. Uses category routing, two-stage Qdrant retrieval, reranking, and grounded LLM reasoning over source definitions, with request tracing for auditable results.',
    result: 'Two-Stage Retrieval • Source-Grounded Classification',
    stack: ['FastAPI', 'Qdrant', 'Sentence Transformers', 'LangChain', 'Groq', 'Docker'],
    field: 'rag',
    featured: true,
    repo: repo('eccn-ai-rag-classifier'),
  },
  {
    id: 'docqa',
    title: 'Smart Document Q&A System',
    tagline: 'High-Throughput RAG & Semantic QA Engine',
    text: 'Built a production-style document Q&A API with asynchronous PDF and DOCX ingestion, hybrid FAISS and BM25 retrieval, and a corrective RAG workflow that checks grounding and retries weak retrieval. Supports multi-turn conversations with PostgreSQL, Celery, Redis, FastAPI, LangChain, and LangGraph.',
    result: 'Hybrid Vector + BM25 Retrieval • Async Document Ingestion',
    stack: ['FastAPI', 'LangGraph', 'FAISS', 'BM25', 'PostgreSQL', 'Celery', 'Redis', 'Docker'],
    field: 'rag',
    repo: repo('smart_doc_qa'),
  },
  {
    id: 'biobert',
    title: 'Domain-Adapted BioBERT Clinical NLP Classifier',
    tagline: '4-bit Quantized Parameter-Efficient Fine-Tuning',
    text: 'Fine-tuned BioBERT on specialized biomedical corpora using PEFT/QLoRA with 4-bit quantization via bitsandbytes, achieving efficient low-memory training and superior domain classification. Containerized via Docker with automated Jenkins CI/CD deployment pipelines.',
    result: '4-bit QLoRA Quantization • Low-Memory GPU Serving',
    stack: ['BioBERT', 'Hugging Face Transformers', 'PEFT/QLoRA', 'bitsandbytes', 'PyTorch', 'Docker'],
    field: 'agents',
    madeAt: 'anervea',
  },
  {
    id: 'slides',
    title: 'PowerPoint Template Intelligence',
    tagline: 'AI-Assisted Presentation Generation from Templates',
    text: 'Built a service that analyzes presentation content and selects suitable PowerPoint templates, then generates slides through a FastAPI backend. The repository includes a Docker-based workflow and template scoring to keep generated decks aligned with the source layouts.',
    result: 'Template Matching • Automated Slide Generation',
    stack: ['Python', 'FastAPI', 'LLMs', 'PowerPoint', 'Docker'],
    field: 'agents',
    repo: repo('ppt-template-intelligence'),
  },
  {
    id: 'evaluation',
    title: 'AI Chatbot Evaluation Tool',
    tagline: 'Local LLM Integration with Conversational Evaluation',
    text: 'Integrated an Ollama-hosted Gemma 3 chatbot with the CeRAI AI Evaluation Tool. The project documents a reproducible local evaluation setup, an OpenAI-compatible FastAPI endpoint, and Apple Silicon Docker compatibility.',
    result: 'Local Gemma 3 Inference • Reproducible Evaluation Setup',
    stack: ['Ollama', 'Gemma 3', 'FastAPI', 'Docker', 'CeRAI'],
    field: 'agents',
    repo: repo('chatbot-AIEvaluationTool'),
  },
  {
    id: 'paraphrase',
    title: 'AI Text Transformer',
    tagline: 'Interactive T5 and GPT-2 Paraphrasing',
    text: 'Developed a Streamlit application that uses pretrained T5-base and GPT-2 models to generate paraphrases from user-provided text through a simple web interface.',
    result: 'Two Transformer Models • Interactive Streamlit App',
    stack: ['Python', 'T5', 'GPT-2', 'PyTorch', 'Streamlit'],
    field: 'agents',
    repo: repo('AI-Text-Transformer-Custom-Paraphrasing-Solutions'),
  },
];

// Title, authors, issue and results as in the published record: doi.org/10.1021/acsomega.6c10110
export const RESEARCH = {
  paper:
    'Developing a Quantum Physics-Inspired Machine Learning Model for Partition Coefficient Prediction and Comparing Its Performance with Empirical Descriptors and Molecular Graph-Based Models',
  venue: 'ACS Omega (ACS Publications)',
  published: 'Published 4 November 2026',
  issue: '2026, 11 (45), 71502–71511',
  authors: ['Abhishek Tripathi', 'Riya Rajput', 'Mohammad Seraj', 'G. Narahari Sastry', 'N. Arul Murugan'],
  text: 'Co-authored research paper, pioneering quantum chemical descriptors with Graph Neural Networks for LogP prediction.',
  method: 'Compares a hybrid quantum-mechanical model with an empirical descriptor-based model and a graph neural network.',
  results: [
    { name: 'Hybrid model', value: 0.9248 },
    { name: 'ExtraTrees, Mordred descriptors', value: 0.9141 },
    { name: 'DeepChem graph network (GCN)', value: 0.8936 },
    { name: 'Physics-based model', value: 0.8132 },
  ],
};

export const THESIS = {
  title: 'Volumetric 3D Deep Learning Model on .nii MRI Scans for Alzheimer’s Diagnostics',
  text: '+64% accuracy improvement over 2D slice baselines; multi-view YOLOv8n ensemble achieving 75%.',
  views: ['Axial', 'Coronal', 'Sagittal'],
};

export const HONOR = {
  title: 'DBT GAT-B (2022) — All India Rank 133',
  org: 'Department of Biotechnology, Government of India',
  text: 'Secured All India Rank 133 in the national aptitude examination conducted by the Govt of India for computational biology and biotechnology.',
};

export const SKILLS = [
  {
    id: 'genai',
    title: 'Generative AI & Agentic Systems',
    items: [
      'LangChain & LangGraph',
      'CrewAI Multi-Agent Swarms',
      'AWS Bedrock (Claude 3.5 Sonnet)',
      'Llama 3.3 & Open Source LLMs',
      'PEFT / QLoRA 4-bit Quantization',
      'Prompt Engineering & Few-Shot',
      'Deterministic Tool Calling & Memory',
      'RAGAS & LangSmith Evaluation',
    ],
  },
  {
    id: 'rag',
    title: 'RAG, Vector Stores & Databases',
    items: [
      'PGVector (PostgreSQL)',
      'Qdrant Vector Database',
      'FAISS Semantic Search',
      'Snowflake Data Cloud',
      'Hugging Face Embeddings',
      'Hybrid Dense/Sparse Retrieval',
      'Reciprocal Rank Fusion (RRF)',
      'SQL & Database Indexing',
    ],
  },
  {
    id: 'deep',
    title: 'NLP, Vision & Deep Learning',
    items: [
      'BioBERT Clinical NLP',
      'PyTorch & PyTorch Geometric',
      'Graph Neural Networks (GNNs)',
      'Hugging Face Transformers',
      '3D MRI Volumetric Vision (.nii)',
      'YOLOv8n Multi-view Classification',
      'spaCy & NLTK Text Processing',
      'TensorFlow & Keras',
    ],
  },
  {
    id: 'cloud',
    title: 'Cloud, Backend & MLOps',
    items: [
      'FastAPI High-Speed Microservices',
      'AWS (EC2, S3, Textract, Bedrock)',
      'Docker Containerization',
      'CI/CD Pipelines (Jenkins, GitHub)',
      'CUDA & GPU Acceleration',
      'HIPAA-Compliant AI Services',
      'Async Stream Handling (TTS/STT)',
      'MLflow & Model Tracking',
    ],
  },
  {
    id: 'biology',
    title: 'Computational Biology & Chemistry',
    items: [
      'RDKit Cheminformatics',
      'DeepChem Drug Discovery',
      'Modred Molecular Descriptors',
      'Quantum Descriptors (QM, QMPSA)',
      'LogP & Solubility Prediction',
      'EHR & Clinical Claims Ingestion',
      'Komodo Healthcare Workspace',
      'ICD-10, CPT, LOINC Standards',
    ],
  },
  {
    id: 'languages',
    title: 'Languages & Developer Tools',
    items: [
      'Python (3.9 - 3.12+)',
      'SQL (PostgreSQL, MySQL)',
      'Git & GitHub Collaboration',
      'Linux / Bash Scripting',
      'VS Code & PyCharm',
      'Google Colab Pro & Jupyter',
      'NumPy, Pandas & Scikit-Learn',
      'Streamlit Rapid Prototyping',
    ],
  },
];

export const EDUCATION = [
  {
    id: 'mtech',
    degree: 'M.Tech in Computational Biology',
    school: 'Indraprastha Institute of Information Technology, Delhi (IIIT-D)',
    dates: '2022 – 2024',
    location: 'New Delhi, India',
    note: `Master’s Thesis: ${THESIS.title} (${THESIS.text.replace(/\.$/, '')}).`,
    focus: [
      'Natural Language Processing',
      'Machine Learning in Biomedical Applications',
      'Big Data Mining in Healthcare',
      'Biomedical Image Processing',
    ],
  },
  {
    id: 'btech',
    degree: 'B.Tech in Biotechnology',
    school: 'Hindustan College of Science and Technology',
    dates: '2018 – 2022',
    location: 'Mathura, Uttar Pradesh, India',
    focus: [
      'Computational Biology',
      'Biochemistry & Molecular Biology',
      'Biostatistics & Data Modeling',
      'Genetic Engineering',
    ],
  },
];

export const CONTACT = {
  title: 'Initiate a Conversation',
  text: 'Open to AI engineering opportunities, technical and research collaborations, and interesting engineering challenges. If you are working on something relevant, a professional conversation is a good place to start.',
  location: 'Varanasi, Uttar Pradesh, India',
  // The web app address from contact-backend/Code.gs. It is public by design; the spreadsheet behind it is not.
  endpoint: 'https://script.google.com/macros/s/AKfycbwI4xxwsGcDShTHSmGj7Qykff4F_WQo2fSb5gxykWLUwJW3tO5qo7Ykb-PpqdNXmqu96Q/exec',
  // Cloudflare Turnstile's site key, also public. Its secret key belongs only in the script's properties.
  turnstileKey: '0x4AAAAAAHK6I3grQBuvFRYO',
};
