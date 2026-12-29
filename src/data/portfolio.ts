export const links = {
  linkedin: 'https://www.linkedin.com/in/ansariserajmd/',
  github: 'https://github.com/mohammadserajansari',
  resume: '/Mohammad_Seraj_Resume.pdf',
  paper:
    'https://pubs.acs.org/acsodf/article/doi/10.1021/acsomega.6c10110/5464047/Developing-a-Quantum-Physics-Inspired-Machine?searchresult=1',
};

// The order here matches the shapes in scene/dropShapes.ts (shape 0 is the hero).
export const chapters = [
  {
    year: '2023',
    title: 'Reading the whole scan, not one slice of it',
    body: 'For my M.Tech thesis at IIIT Delhi I built a volumetric deep learning model on 3D MRI to help diagnose Alzheimer’s.',
    stat: '+64%',
    statLabel: 'diagnostic accuracy over 2D baselines',
  },
  {
    year: '2024',
    title: 'Teaching a graph network some chemistry',
    body: 'At NeuroCare-eLab I combined quantum and classical descriptors to predict LogP, a measure used in drug discovery.',
    stat: '0.959 R²',
    statLabel: 'in 5-fold cross-validation, against 0.932 for XGBoost',
  },
  {
    year: '2025',
    title: 'Finding the right patients for a trial',
    body: 'At Anervea I built the retrieval system that reads a trial protocol and matches it to eligible patients.',
    stat: 'Under 30 min',
    statLabel: 'to identify patients, down from several months',
  },
  {
    year: '2026',
    title: 'Agents that read, reason and act',
    body: 'At MGT I build LangGraph workflows that pull structure out of scanned documents, reason over it and call the right tools.',
    stat: 'Now',
    statLabel: 'AI Solutions Engineer, working remotely',
  },
];

export const experiences = [
  {
    company: 'MGT (Amerisource Solutions Pvt. Ltd.)',
    role: 'AI Solutions Engineer',
    duration: 'Jun 2026 – Present',
    location: 'Remote',
    summary: 'Building agentic AI workflows and OCR-based document intelligence services, with LLM observability and deployment support.',
    highlights: [
      'Developing agentic AI workflows with LangChain and LangGraph for tool execution, contextual reasoning, and multi-step information processing.',
      'Building OCR-based document intelligence pipelines for scanned-document understanding and structured data extraction.',
      'Implementing AI-powered document analysis with LLM reasoning and prompt engineering to improve retrieval, classification, and response accuracy.',
      'Developing FastAPI services and integrating LiteLLM observability for request monitoring, usage tracking, and performance analysis.',
      'Supporting containerization and cloud deployment workflows with Docker, Azure, Git, and CI/CD.',
    ],
    techStack: ['Agentic AI', 'CrewAI', 'LangGraph', 'LangChain', 'OCR', 'LiteLLM', 'FastAPI', 'Azure', 'Docker'],
  },
  {
    company: 'Freelance AI Engineer / Independent Research',
    role: 'Independent AI Researcher',
    duration: 'Nov 2025 – June 2026',
    location: 'Remote',
    summary: 'Co-authored a manuscript submitted to the Journal of Chemical Theory and Computation (ACS Publications) on quantum-inspired molecular property prediction.',
    highlights: [
      'Co-authored manuscript (ct-2026-00508r), “Quantum-Physics Inspired ML Model for Partition Coefficient Prediction,” submitted to JCTC (ACS Publications; under review).',
      'Combined quantum chemical descriptors with Graph Neural Networks for molecular property prediction.',
      'Consulted biotech and AI startups on LLM applications, agentic tools, and computational drug discovery workflows.',
    ],
    techStack: ['PyTorch Geometric', 'GNNs', 'RDKit', 'DeepChem', 'Mordred', 'Quantum Chemistry', 'scikit-learn'],
  },
  {
    company: 'Anervea Data Labs Private Limited',
    role: 'AI Developer',
    duration: 'Apr 2025 – Oct 2025',
    location: 'Pune, Maharashtra, India',
    summary: 'Worked on clinical-trial recruitment workflows, protocol parsing, clinical-code retrieval, and biomedical NLP.',
    highlights: [
      'Built NLP ingestion pipelines with AWS Textract and AWS Bedrock (Claude 3.5 Sonnet) to structure trial inclusion and exclusion criteria.',
      'Implemented PGVector retrieval for ICD-10, CPT, and LOINC medical codes to support cohort identification.',
      'Reduced patient identification time from several months to under 30 minutes and cut manual screening effort by about 70%.',
      'Integrated with Komodo Workspace and developed RAG evaluation and tracing with RAGAS and LangSmith.',
      'Fine-tuned BioBERT for clinical-trial NLP classification with PEFT/QLoRA; supported Docker and Jenkins workflows.',
    ],
    techStack: ['AWS Bedrock', 'AWS Textract', 'PGVector', 'RAGAS', 'LangSmith', 'BioBERT', 'PEFT/QLoRA', 'Docker', 'Jenkins'],
  },
  {
    company: 'NeuroCare-eLab',
    role: 'Research Assistant',
    duration: 'Jun 2024 – Apr 2025',
    location: 'New Delhi, India',
    summary: 'Conducted computational drug-discovery research comparing graph neural networks with classical machine-learning baselines for LogP prediction.',
    highlights: [
      'Explored LogP prediction and molecular solubility using classical and quantum descriptors, including QM, QMPSA, and ΔG.',
      'Benchmarked GNN, XGBoost, Random Forest, and ExtraTrees with 5-fold cross-validation.',
      'In 5-fold cross-validation, the GNN achieved R² = 0.959, MAE = 0.115, and MSE = 0.222.',
      'Worked across preprocessing, molecular representations, and reproducible computational pipelines.',
    ],
    techStack: ['Python', 'PyTorch', 'GNNs', 'RDKit', 'Mordred', 'DeepChem', 'scikit-learn'],
  },
  {
    company: 'Indraprastha Institute of Information Technology Delhi (IIIT-D)',
    role: 'Researcher | M.Tech Thesis',
    duration: 'Jun 2023 – May 2024',
    location: 'New Delhi, India',
    summary: 'M.Tech thesis work on volumetric MRI modeling and multi-view classification for Alzheimer’s diagnosis.',
    highlights: [
      'Developed a volumetric deep-learning workflow for .nii MRI data and compared it with 2D slice baselines.',
      'Built multi-view YOLOv8n classifiers using axial, coronal, and sagittal views.',
      'Improved diagnostic accuracy by 64% over 2D slice baselines; the multi-view ensemble achieved 75% accuracy.',
    ],
    techStack: ['PyTorch', 'TensorFlow', 'YOLOv8n', 'OpenCV', '3D MRI', 'Medical Imaging'],
  },
];

export type ArtKind =
  | 'voice' | 'cohort' | 'molecule' | 'slices' | 'document' | 'attention'
  | 'agents' | 'tree' | 'slides' | 'evaluation' | 'weave';

export interface Project {
  title: string;
  art: ArtKind;
  area: string;
  /** Empty when there is no public repository for the project. */
  repo: string;
  description: string;
  stack: string[];
}

export const projects: Project[] = [
  {
    title: "Dealership voice agent",
    art: "voice",
    area: "Agents",
    repo: "https://github.com/mohammadserajansari/dealership-voice-ai",
    description:
      "A CrewAI and Llama 3.3 team that books test drives, detects intent and looks up the knowledge base by voice. Deepgram handles speech in both directions, and tool-level guardrails keep the model from inventing dates and times.",
    stack: ["CrewAI", "Llama 3.3", "FastAPI", "Deepgram", "Docker"],
  },
  {
    title: "Clinical trial matching",
    art: "cohort",
    area: "Healthcare RAG",
    repo: "",
    description:
      "Reads trial protocols with AWS Textract and Bedrock, then retrieves ICD-10, CPT and LOINC codes from PGVector to find eligible patients. Identification went from several months to under 30 minutes, with about 70% less manual review.",
    stack: ["AWS Bedrock", "PGVector", "RAGAS", "LangSmith", "Snowflake"],
  },
  {
    title: "Quantum-inspired molecular GNN",
    art: "molecule",
    area: "Research",
    repo: "",
    description:
      "Combines classical and quantum descriptors with a graph neural network to predict LogP. It reached R² 0.959 and MAE 0.115, ahead of XGBoost and ExtraTrees.",
    stack: ["PyTorch Geometric", "RDKit", "DeepChem", "scikit-learn"],
  },
  {
    title: "3D MRI for Alzheimer’s",
    art: "slices",
    area: "Research",
    repo: "",
    description:
      "M.Tech thesis at IIIT Delhi. A volumetric model on .nii scans improved diagnostic accuracy by 64% over 2D baselines, and a multi-view YOLOv8n ensemble reached 75%.",
    stack: ["PyTorch", "TensorFlow", "YOLOv8n", "OpenCV"],
  },
  {
    title: "Smart document Q&A",
    art: "document",
    area: "RAG",
    repo: "https://github.com/mohammadserajansari/smart_doc_qa",
    description:
      "A question-answering API over PDF and DOCX files. Hybrid FAISS and BM25 retrieval feeds a corrective loop that checks grounding and retries when the evidence is weak.",
    stack: ["LangGraph", "FAISS", "BM25", "Celery", "Redis"],
  },
  {
    title: "BioBERT clinical classifier",
    art: "attention",
    area: "Healthcare NLP",
    repo: "",
    description:
      "BioBERT fine-tuned for clinical-trial text with QLoRA and 4-bit quantization, so it trains in low memory. Shipped in Docker with Jenkins pipelines.",
    stack: ["BioBERT", "PEFT/QLoRA", "bitsandbytes", "Docker"],
  },
  {
    title: "Multi-agent researcher",
    art: "agents",
    area: "Agents",
    repo: "https://github.com/mohammadserajansari/multi-agent-researcher",
    description:
      "Six agents plan a query, gather evidence from the web and uploaded files, compare sources, and write a report with confidence scores. Runs on local Ollama models.",
    stack: ["CrewAI", "Ollama", "Tavily", "FastAPI", "SQLite"],
  },
  {
    title: "Export control classifier",
    art: "tree",
    area: "RAG",
    repo: "https://github.com/mohammadserajansari/eccn-ai-rag-classifier",
    description:
      "Matches product descriptions to export control numbers (ECCN). Category routing and two-stage Qdrant retrieval narrow the options, then a reranker and an LLM reason over the source definitions.",
    stack: ["Qdrant", "Sentence Transformers", "LangChain", "Groq"],
  },
  {
    title: "PowerPoint template intelligence",
    art: "slides",
    area: "Agents",
    repo: "https://github.com/mohammadserajansari/ppt-template-intelligence",
    description:
      "Reads presentation content, scores the available templates against it, and generates slides that stay true to the source layouts.",
    stack: ["Python", "FastAPI", "LLMs", "Docker"],
  },
  {
    title: "Chatbot evaluation",
    art: "evaluation",
    area: "Evaluation",
    repo: "https://github.com/mohammadserajansari/chatbot-AIEvaluationTool",
    description:
      "Connects a local Gemma 3 chatbot to the CeRAI AI Evaluation Tool through an OpenAI-compatible endpoint, with a setup others can reproduce.",
    stack: ["Ollama", "Gemma 3", "FastAPI", "CeRAI"],
  },
  {
    title: "AI text transformer",
    art: "weave",
    area: "NLP",
    repo: "https://github.com/mohammadserajansari/AI-Text-Transformer-Custom-Paraphrasing-Solutions",
    description:
      "A Streamlit app that paraphrases text with pretrained T5-base and GPT-2 models.",
    stack: ["T5", "GPT-2", "PyTorch", "Streamlit"],
  },
];

export const skills = [
  {
    title: 'Generative AI & Agentic Systems',
    skills: [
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
    title: 'RAG, Vector Stores & Databases',
    skills: [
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
    title: 'NLP, Vision & Deep Learning',
    skills: [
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
    title: 'Cloud, Backend & MLOps',
    skills: [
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
    title: 'Computational Biology & Chemistry',
    skills: [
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
    title: 'Languages & Developer Tools',
    skills: [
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

export const education = [
  {
    degree: 'M.Tech, Computational Biology',
    school: 'Indraprastha Institute of Information Technology Delhi',
    years: '2022 – 2024',
    note: 'CGPA 7.96. Natural language processing, biomedical machine learning, healthcare data mining and biomedical image processing.',
  },
  {
    degree: 'B.Tech, Biotechnology',
    school: 'Hindustan College of Science and Technology, Mathura',
    years: '2018 – 2022',
    note: 'CGPA 7.80. Computational biology, biochemistry, biostatistics and genetic engineering.',
  },
];
