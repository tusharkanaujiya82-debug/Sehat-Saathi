export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

// Backend health response
export interface HealthResponse {
  status: string;
  model_status: string;
  timestamp: string;
}

// Lab parameter response
export interface LabParameter {
  test_name: string;
  category?: string;
  value: number;
  unit: string;
  reference_range: {
    low: number;
    high: number;
  };
  reference_text?: string;
  status: "LOW" | "HIGH" | "WITHIN_RANGE";
}

// Lab report response
export interface LabReportResponse {
  success: boolean;
  message: string;
  report: {
    filename: string;
    extracted_text: string;
    parameters: LabParameter[];
    total_parameters_found: number;
  };
  ai_analysis: {
    assistant: string;
    model: string;
    explanation: string;
  };
  disclaimer: string;
}

// Patient profile and diagnosis history models
export interface DiagnosisRecord {
  id?: string;
  date: string;
  title: string;
  status: "Recovered" | "Follow-up" | "Managed";
  color?: "green" | "amber" | "blue";
  category?: "General" | "Lab" | "Injury" | "Allergy" | "Chronic";
  notes?: string;
}

export interface PatientProfile {
  name: string;
  age: number;
  gender: string;
  bloodGroup: string;
  chronicConditions: string[];
  allergies: string[];
  recentDiagnoses: DiagnosisRecord[];
}

export interface ChatMessage {
  from: "asha" | "user";
  text: string;
}

export interface ChatResponse {
  reply: string;
  assistant: string;
  model: string;
}

export interface CasePayload {
  case_code: string;
  patient_name?: string;
  clinical_notes: string;
  age?: number;
  gender?: string;
  blood_group?: string;
  chronic_conditions?: string[];
  allergies?: string[];
  history_records?: DiagnosisRecord[];
}

export interface CaseSummaryResponse {
  success: boolean;
  summary: string;
  assistant: string;
  timestamp: string;
}

// Check backend health
export async function checkBackendHealth(): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE_URL}/api/health`);

  if (!response.ok) {
    throw new Error(`Backend returned status ${response.status}`);
  }

  return response.json();
}

// Chat with Dr. Asha with optional patient clinical context, history, and active tests
export async function sendChatMessage(
  message: string,
  patientContext?: PatientProfile,
  conversationHistory?: ChatMessage[],
  labParameters?: LabParameter[],
  imagingSummary?: ImageAnalysisResponse
): Promise<ChatResponse> {
  const payload: Record<string, unknown> = {
    message,
  };

  if (patientContext) {
    payload.patient_context = {
      name: patientContext.name,
      age: patientContext.age,
      gender: patientContext.gender,
      blood_group: patientContext.bloodGroup,
      chronic_conditions: patientContext.chronicConditions,
      allergies: patientContext.allergies,
      recent_diagnoses: patientContext.recentDiagnoses,
    };
  }

  if (conversationHistory && conversationHistory.length > 0) {
    payload.conversation_history = conversationHistory;
  }

  if (labParameters && labParameters.length > 0) {
    payload.lab_parameters = labParameters;
  }

  if (imagingSummary) {
    payload.imaging_summary = {
      kind: imagingSummary.kind,
      filename: imagingSummary.filename,
      prediction: imagingSummary.prediction,
      confidence: imagingSummary.confidence,
      uncertainty: imagingSummary.uncertainty,
      findings: imagingSummary.findings,
      model_source: imagingSummary.model_source,
    };
  }

  const response = await fetch(`${API_BASE_URL}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Unable to connect with Dr. Asha.");
  }

  return data as ChatResponse;
}

// Upload and analyze lab report
export async function uploadLabReport(
  file: File,
  patientContext?: PatientProfile
): Promise<LabReportResponse> {
  const formData = new FormData();
  formData.append("file", file);

  if (patientContext) {
    formData.append(
      "patient_context",
      JSON.stringify({
        name: patientContext.name,
        age: patientContext.age,
        gender: patientContext.gender,
        blood_group: patientContext.bloodGroup,
        chronic_conditions: patientContext.chronicConditions,
        allergies: patientContext.allergies,
        recent_diagnoses: patientContext.recentDiagnoses,
      })
    );
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(`${API_BASE_URL}/api/lab-report/upload`, {
      method: "POST",
      body: formData,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Unable to process lab report.");
    }

    return data as LabReportResponse;
  } catch (err: unknown) {
    clearTimeout(timeoutId);
    if (err && typeof err === "object" && "name" in err && err.name === "AbortError") {
      throw new Error("Report review timed out. Please try uploading a clearer image or check your connection.");
    }
    throw err;
  }
}

// Fetch saved cases from backend (Supabase or local JSON)
export async function fetchCases(): Promise<{ cases: CasePayload[]; count: number; source: string }> {
  const response = await fetch(`${API_BASE_URL}/api/cases`);
  if (!response.ok) {
    throw new Error(`Failed to load cases: ${response.status}`);
  }
  return response.json();
}

// Save or sync a patient case record
export async function saveCase(payload: CasePayload): Promise<{ case: CasePayload; saved: boolean; storage: string }> {
  const response = await fetch(`${API_BASE_URL}/api/cases`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || "Could not save clinical case.");
  }
  return data;
}

// Generate structured clinical handover summary
export async function generateCaseSummary(
  patientContext: PatientProfile,
  additionalNotes: string = ""
): Promise<CaseSummaryResponse> {
  const response = await fetch(`${API_BASE_URL}/api/cases/summary`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      patient_context: {
        name: patientContext.name,
        age: patientContext.age,
        gender: patientContext.gender,
        blood_group: patientContext.bloodGroup,
        chronic_conditions: patientContext.chronicConditions,
        allergies: patientContext.allergies,
        recent_diagnoses: patientContext.recentDiagnoses,
      },
      additional_notes: additionalNotes,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || "Unable to generate clinical case summary.");
  }
  return data as CaseSummaryResponse;
}

// Medical image analysis models
export interface MedicalFinding {
  region: string;
  observation: string;
  status: string;
}

export interface ImageAnalysisResponse {
  success: boolean;
  filename: string;
  kind: string;
  anatomical_region?: string;
  assessment_title?: string;
  assessment_subtitle?: string;
  is_abnormal?: boolean;
  prediction: string;
  confidence: number;
  uncertainty: "LOW" | "MODERATE" | "HIGH";
  model_source: string;
  original_image: string;
  enhanced_image: string;
  findings: MedicalFinding[];
  ai_explanation: string;
  clinical_questions: string[];
  disclaimer: string;
}

// Upload and analyze medical scan (X-ray, Ultrasound)
export async function uploadMedicalImage(
  file: File,
  kind: string = "X-ray",
  patientContext?: PatientProfile
): Promise<ImageAnalysisResponse> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("kind", kind);

  if (patientContext) {
    formData.append(
      "patient_context",
      JSON.stringify({
        name: patientContext.name,
        age: patientContext.age,
        gender: patientContext.gender,
        blood_group: patientContext.bloodGroup,
        chronic_conditions: patientContext.chronicConditions,
        allergies: patientContext.allergies,
        recent_diagnoses: patientContext.recentDiagnoses,
      })
    );
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(`${API_BASE_URL}/api/image/upload`, {
      method: "POST",
      body: formData,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Unable to process medical scan.");
    }

    return data as ImageAnalysisResponse;
  } catch (err: unknown) {
    clearTimeout(timeoutId);
    if (err && typeof err === "object" && "name" in err && err.name === "AbortError") {
      throw new Error("Scan review timed out. Please verify your connection or try another image.");
    }
    throw err;
  }
}

// Multimodal clinical fusion models
export interface ClinicalFusionResponse {
  success: boolean;
  triage_level: "ROUTINE" | "PRIORITY_OPD" | "URGENT_ATTENTION";
  triage_color: "green" | "amber" | "red";
  primary_assessment: string;
  cross_modal_findings: string[];
  recommended_clinical_actions: string[];
  sbar_note: string;
  asha_summary: string;
  source: string;
  timestamp: string;
}

// Synthesize Multimodal Clinical Fusion
export async function generateClinicalFusion(
  patientContext: PatientProfile,
  labParameters?: LabParameter[],
  imagingSummary?: ImageAnalysisResponse | null,
  additionalNotes: string = ""
): Promise<ClinicalFusionResponse> {
  const payload: Record<string, unknown> = {
    patient_context: {
      name: patientContext.name,
      age: patientContext.age,
      gender: patientContext.gender,
      blood_group: patientContext.bloodGroup,
      chronic_conditions: patientContext.chronicConditions,
      allergies: patientContext.allergies,
      recent_diagnoses: patientContext.recentDiagnoses,
    },
    additional_notes: additionalNotes,
  };

  if (labParameters && labParameters.length > 0) {
    payload.lab_parameters = labParameters;
  }

  if (imagingSummary) {
    payload.imaging_summary = {
      kind: imagingSummary.kind,
      filename: imagingSummary.filename,
      prediction: imagingSummary.prediction,
      confidence: imagingSummary.confidence,
      uncertainty: imagingSummary.uncertainty,
      findings: imagingSummary.findings,
      model_source: imagingSummary.model_source,
    };
  }

  const response = await fetch(`${API_BASE_URL}/api/clinical/fusion`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || "Unable to generate multimodal clinical fusion.");
  }
  return data as ClinicalFusionResponse;
}

// Burn classification response
export interface BurnAnalysisResponse {
  success: boolean;
  filename: string;
  degree: 1 | 2 | 3;
  degree_label: string;
  confidence: number;
  visual_signs: string[];
  summary: string;
  guidance: string;
  emergency: boolean;
  model?: string;
}

// Upload and evaluate burn photograph
export async function analyzeBurnImage(file: File): Promise<BurnAnalysisResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(`${API_BASE_URL}/api/burn/analyze`, {
      method: "POST",
      body: formData,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail || "Unable to evaluate burn photo.");
    }
    return data as BurnAnalysisResponse;
  } catch (err: unknown) {
    clearTimeout(timeoutId);
    if (err && typeof err === "object" && "name" in err && err.name === "AbortError") {
      throw new Error("Burn photo analysis timed out. Please try again.");
    }
    throw err;
  }
}

