// Which work shows which skill. The skills section, the Kernel's graph and its commands all read from here.
import { EXPERIENCE, PROJECTS, SKILLS } from '../data/portfolio.ts';

export interface Work { id: string; kind: 'role' | 'project'; name: string; place?: string; href: string; stack: string[]; words: string[] }

export const WORK: Work[] = [
  ...PROJECTS.map((p): Work => ({ id: `project-${p.id}`, kind: 'project', name: p.title, href: `#project-${p.id}`, stack: p.stack, words: [p.text, p.tagline, p.result] })),
  ...EXPERIENCE.map((e): Work => ({ id: `role-${e.id}`, kind: 'role', name: e.role, place: e.company, href: `#role-${e.id}`, stack: e.stack, words: [...e.points, e.summary] })),
];

// The names each skill goes by in the project and role descriptions. A skill missing here fails the tests.
const NAMES: Record<string, string[]> = {
  'LangChain & LangGraph': ['LangChain', 'LangGraph'],
  'CrewAI Multi-Agent Swarms': ['CrewAI'],
  'AWS Bedrock (Claude 3.5 Sonnet)': ['AWS Bedrock', 'Bedrock'],
  'Llama 3.3 & Open Source LLMs': ['Llama 3.3', 'Ollama', 'Gemma 3'],
  'PEFT / QLoRA 4-bit Quantization': ['PEFT/QLoRA', 'QLoRA'],
  'Prompt Engineering & Few-Shot': ['prompt engineering'],
  'Deterministic Tool Calling & Memory': ['tool-level deterministic guardrails', 'tool execution'],
  'RAGAS & LangSmith Evaluation': ['RAGAS', 'LangSmith'],
  'PGVector (PostgreSQL)': ['PGVector'],
  'Qdrant Vector Database': ['Qdrant'],
  'FAISS Semantic Search': ['FAISS'],
  'Snowflake Data Cloud': ['Snowflake'],
  'Hugging Face Embeddings': ['Sentence Transformers'],
  'Hybrid Dense/Sparse Retrieval': ['hybrid FAISS and BM25 retrieval'],
  'Reciprocal Rank Fusion (RRF)': ['Reciprocal Rank Fusion', 'RRF'],
  'SQL & Database Indexing': ['PostgreSQL', 'SQLite'],
  'BioBERT Clinical NLP': ['BioBERT'],
  'PyTorch & PyTorch Geometric': ['PyTorch', 'PyTorch Geometric'],
  'Graph Neural Networks (GNNs)': ['GNNs', 'GNN', 'Graph Neural Networks'],
  'Hugging Face Transformers': ['Hugging Face Transformers'],
  '3D MRI Volumetric Vision (.nii)': ['3D MRI (.nii)', '3D MRI', '.nii'],
  'YOLOv8n Multi-view Classification': ['YOLOv8n'],
  'spaCy & NLTK Text Processing': ['spaCy', 'NLTK'],
  'TensorFlow & Keras': ['TensorFlow'],
  'FastAPI High-Speed Microservices': ['FastAPI'],
  'AWS (EC2, S3, Textract, Bedrock)': ['AWS Textract', 'AWS Bedrock'],
  'Docker Containerization': ['Docker'],
  'CI/CD Pipelines (Jenkins, GitHub)': ['Jenkins', 'CI/CD'],
  'CUDA & GPU Acceleration': ['GPU', 'CUDA'],
  'HIPAA-Compliant AI Services': ['HIPAA-Compliant'],
  'Async Stream Handling (TTS/STT)': ['voice pipeline', 'Deepgram Nova-2'],
  'MLflow & Model Tracking': ['MLflow'],
  'RDKit Cheminformatics': ['RDKit'],
  'DeepChem Drug Discovery': ['DeepChem'],
  'Modred Molecular Descriptors': ['Modred', 'Mordred'],
  'Quantum Descriptors (QM, QMPSA)': ['QMPSA', 'quantum chemical descriptors'],
  'LogP & Solubility Prediction': ['LogP', 'solubility'],
  'EHR & Clinical Claims Ingestion': ['EHR'],
  'Komodo Healthcare Workspace': ['Komodo', 'Komodo Workspace'],
  'ICD-10, CPT, LOINC Standards': ['ICD-10'],
  'Python (3.9 - 3.12+)': ['Python'],
  'SQL (PostgreSQL, MySQL)': ['PostgreSQL', 'MySQL'],
  'Git & GitHub Collaboration': ['Git', 'GitHub'],
  'Linux / Bash Scripting': ['Linux', 'Bash'],
  'VS Code & PyCharm': ['VS Code', 'PyCharm'],
  'Google Colab Pro & Jupyter': ['Colab', 'Jupyter'],
  'NumPy, Pandas & Scikit-Learn': ['scikit-learn', 'NumPy', 'Pandas'],
  'Streamlit Rapid Prototyping': ['Streamlit'],
};

const says = (text: string, name: string) => {
  const at = text.toLowerCase().indexOf(name.toLowerCase());
  return at >= 0 && !/[a-z0-9]/i.test(text[at - 1] ?? '') && !/[a-z0-9]/i.test(text[at + name.length] ?? '');
};
const sentences = (text: string) => text.split(/(?<=[a-z)]\.) (?=[A-Z])/);

/** Why a piece of work belongs to a skill: its own technology list, or its own words. */
function reason(work: Work, names: string[]) {
  const listed = names.filter((n) => work.stack.some((s) => s.toLowerCase() === n.toLowerCase()));
  if (listed.length) return `Built with ${listed.join(' and ')}.`;
  for (const n of names) {
    const line = work.words.flatMap(sentences).find((s) => says(s, n));
    if (line) return line;
  }
}

export interface Skill { id: string; name: string; group: string; groupId: string; works: { work: Work; why: string }[]; related: string[] }

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const bare: Skill[] = SKILLS.flatMap((g) =>
  g.items.map((name) => ({
    id: slug(name),
    name,
    group: g.title,
    groupId: g.id,
    works: WORK.flatMap((work) => { const why = reason(work, NAMES[name] ?? []); return why ? [{ work, why }] : []; }),
    related: [],
  })),
);

/** Every skill, with the work that shows it and the skills most often used beside it. */
export const RELATIONS: Skill[] = bare.map((skill) => {
  const mine = new Set(skill.works.map((w) => w.work.id));
  const related = bare
    .filter((other) => other !== skill)
    .map((other) => { const shared = other.works.filter((w) => mine.has(w.work.id)).length; return { id: other.id, score: shared && shared / Math.sqrt(other.works.length) }; })
    .filter((o) => o.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((o) => o.id);
  return { ...skill, related };
});
