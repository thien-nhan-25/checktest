export type InteractionSeverity = 'Nhẹ' | 'Trung bình' | 'Nghiêm trọng';

export type MechanismCategory =
  | 'Dược động học (PK)'
  | 'Dược lực học (PD)'
  | 'Hỗn hợp (PK & PD)';

export interface AnalyzedDrugItem {
  inputName: string;
  activeIngredient: string;
  drugClass: string;
  recognized: boolean;
}

export interface DrugInteraction {
  id: string;
  drugA: string;
  drugB: string;
  severity: InteractionSeverity;
  mechanismType: MechanismCategory;
  mechanismBrief: string;
  clinicalEffect: string;
  managementAdvice: string;
  monitoringParameters: string;
}

export interface AnalysisResult {
  analyzedDrugs: AnalyzedDrugItem[];
  totalInteractions: number;
  highestSeverity: InteractionSeverity | 'Không có';
  severityCounts: {
    major: number;
    moderate: number;
    minor: number;
  };
  clinicalSummary: string;
  interactions: DrugInteraction[];
  studyTakeaway: string;
  disclaimer: string;
}

export interface ClinicalCasePreset {
  id: string;
  title: string;
  specialty: string;
  patientContext: string;
  medicationsText: string;
  learningFocus: string;
}

export interface LookupHistoryEntry {
  id: string;
  timestamp: number;
  medicationsText: string;
  patientContext?: string;
  totalInteractions: number;
  highestSeverity: InteractionSeverity | 'Không có';
  result: AnalysisResult;
}
