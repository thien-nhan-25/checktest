import type { ClinicalCasePreset } from '../types/pharmacology';

export const CLINICAL_CASE_PRESETS: ClinicalCasePreset[] = [
  {
    id: 'cardio-anticoag',
    title: 'Tim mạch & Kháng đông kép',
    specialty: 'Nội tim mạch',
    patientContext: 'Nam 68 tuổi, rung nhĩ kèm bệnh mạch vành mạn, tiền sử loét dạ dày',
    medicationsText: 'Warfarin 5mg\nAspirin 81mg\nAmiodarone 200mg\nOmeprazole 20mg',
    learningFocus: 'Ức chế CYP2C9/CYP3A4 và cộng hưởng nguy cơ xuất huyết tiêu hóa',
  },
  {
    id: 'diabetes-infection',
    title: 'Đái tháo đường & Nhiễm khuẩn tiết niệu',
    specialty: 'Nội tiết',
    patientContext: 'Nữ 62 tuổi, ĐTĐ type 2, eGFR 42 mL/phút/1.73m², đau khớp gối',
    medicationsText: 'Metformin 850mg\nGlimepiride 2mg\nCiprofloxacin 500mg\nIbuprofen 400mg',
    learningFocus: 'Rối loạn đường huyết do fluoroquinolon và nguy cơ độc thận khi phối hợp NSAID',
  },
  {
    id: 'lipid-macrolide',
    title: 'Rối loạn lipid máu & Viêm phổi cộng đồng',
    specialty: 'Hô hấp · Tim mạch',
    patientContext: 'Nam 59 tuổi, tăng huyết áp và rối loạn lipid máu đang dùng kháng sinh mới kê',
    medicationsText: 'Simvastatin 40mg\nAmlodipine 5mg\nClarithromycin 500mg\nEnalapril 10mg',
    learningFocus: 'Ức chế mạnh CYP3A4 làm tăng nồng độ statin gây tiêu cơ vân',
  },
  {
    id: 'neuro-serotonin',
    title: 'Trầm cảm & Giảm đau sau phẫu thuật',
    specialty: 'Tâm thần kinh',
    patientContext: 'Nữ 45 tuổi, điều trị trầm cảm ổn định, mới thêm thuốc giảm đau và chống nôn',
    medicationsText: 'Sertraline 50mg\nTramadol 50mg\nOndansetron 4mg',
    learningFocus: 'Hội chứng Serotonin, giảm ngưỡng co giật và kéo dài khoảng QT',
  },
];
