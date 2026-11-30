import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MANDATORY_DISCLAIMER =
  "Cảnh báo miễn trừ trách nhiệm y khoa: Kết quả phân tích này chỉ phục vụ mục đích học tập, nghiên cứu và tham khảo chuyên môn dành cho sinh viên Dược. Thông tin từ AI không thay thế chẩn đoán, kê đơn hay quyết định lâm sàng của bác sĩ và dược sĩ điều trị trực tiếp. Luôn đối chiếu với Dược thư Quốc gia Việt Nam, tờ hướng dẫn sử dụng chính thức (SmPC/PI) và tình trạng thực tế của bệnh nhân trước khi áp dụng.";

const SYSTEM_INSTRUCTION = `Bạn là một Dược sĩ lâm sàng giàu kinh nghiệm đang hướng dẫn sinh viên Dược phân tích đơn thuốc.
Nhiệm vụ của bạn:
1. Nhận diện từng thuốc trong danh sách bệnh nhân đang dùng (kể cả biệt dược phổ biến tại Việt Nam hoặc hoạt chất quốc tế INN), xác định hoạt chất chính và nhóm dược lý.
2. Kiểm tra toàn diện mọi cặp tương tác thuốc - thuốc tiềm ẩn (bao gồm cả trùng lặp nhóm điều trị nếu có).
3. Phân loại chính xác mức độ nghiêm trọng của mỗi tương tác thành một trong ba giá trị duy nhất: "Nhẹ", "Trung bình", hoặc "Nghiêm trọng":
   - "Nghiêm trọng": Chống chỉ định hoặc tương tác đe dọa tính mạng/tổn thương cơ quan nặng, cần tránh phối hợp hoặc thay thế thuốc ngay.
   - "Trung bình": Cần theo dõi lâm sàng/cận lâm sàng sát sao, hiệu chỉnh liều hoặc giãn cách thời gian uống.
   - "Nhẹ": Ảnh hưởng lâm sàng hạn chế, thường không cần đổi phác đồ nhưng cần lưu ý.
4. Giải thích cơ chế tương tác ngắn gọn, súc tích, chuẩn xác theo Dược động học (PK: hấp thu, tạo phức chelat, đẩy khỏi protein huyết tương, cảm ứng/ức chế CYP450, P-gp, thải trừ thận) hoặc Dược lực học (PD: hiệp đồng tăng mức, đối kháng, cộng hưởng độc tính).
5. Nêu rõ hậu quả lâm sàng, khuyến nghị xử trí cụ thể và các chỉ số cần theo dõi (ví dụ: INR, creatinin huyết thanh, đường huyết mao mạch, ECG/QTc, CK).
6. Nếu có thông tin bối cảnh bệnh nhân (tuổi, eGFR, bệnh nền), hãy lồng ghép đánh giá nguy cơ vào khuyến nghị.
7. Trả lời hoàn toàn bằng tiếng Việt chuẩn mực y dược, rõ ràng, có cấu trúc JSON đúng schema.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    analyzedDrugs: {
      type: Type.ARRAY,
      description: "Danh sách các thuốc đã được nhận diện từ đầu vào.",
      items: {
        type: Type.OBJECT,
        properties: {
          inputName: { type: Type.STRING, description: "Tên thuốc người dùng nhập." },
          activeIngredient: {
            type: Type.STRING,
            description: "Hoạt chất chuẩn quốc tế (INN) và hàm lượng nếu có.",
          },
          drugClass: {
            type: Type.STRING,
            description: "Nhóm dược lý chính bằng tiếng Việt.",
          },
          recognized: {
            type: Type.BOOLEAN,
            description: "True nếu nhận diện được là thuốc/hoạt chất hợp lệ.",
          },
        },
        required: ["inputName", "activeIngredient", "drugClass", "recognized"],
      },
    },
    clinicalSummary: {
      type: Type.STRING,
      description: "Tóm tắt nhận định tổng quan của dược sĩ lâm sàng về đơn thuốc (2-3 câu).",
    },
    interactions: {
      type: Type.ARRAY,
      description: "Danh sách các tương tác thuốc tiềm ẩn được phát hiện, sắp xếp từ Nghiêm trọng đến Nhẹ.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: "Mã định danh ngắn, ví dụ: int-1." },
          drugA: { type: Type.STRING, description: "Tên thuốc thứ nhất." },
          drugB: { type: Type.STRING, description: "Tên thuốc thứ hai." },
          severity: {
            type: Type.STRING,
            enum: ["Nhẹ", "Trung bình", "Nghiêm trọng"],
            description: "Mức độ nghiêm trọng của tương tác.",
          },
          mechanismType: {
            type: Type.STRING,
            enum: ["Dược động học (PK)", "Dược lực học (PD)", "Hỗn hợp (PK & PD)"],
            description: "Phân loại cơ chế dược lý.",
          },
          mechanismBrief: {
            type: Type.STRING,
            description: "Giải thích cơ chế tương tác ngắn gọn, rõ ràng (1-3 câu, nêu rõ enzym/receptor nếu có).",
          },
          clinicalEffect: {
            type: Type.STRING,
            description: "Hậu quả lâm sàng có thể xảy ra trên bệnh nhân.",
          },
          managementAdvice: {
            type: Type.STRING,
            description: "Khuyến nghị xử trí thực tế của dược sĩ lâm sàng.",
          },
          monitoringParameters: {
            type: Type.STRING,
            description: "Các thông số lâm sàng hoặc xét nghiệm cần theo dõi.",
          },
        },
        required: [
          "id",
          "drugA",
          "drugB",
          "severity",
          "mechanismType",
          "mechanismBrief",
          "clinicalEffect",
          "managementAdvice",
          "monitoringParameters",
        ],
      },
    },
    studyTakeaway: {
      type: Type.STRING,
      description: "Điểm cốt lõi cần ghi nhớ dành cho sinh viên Dược khi phân tích ca này (1-2 câu).",
    },
    disclaimer: {
      type: Type.STRING,
      description: "Dòng cảnh báo miễn trừ trách nhiệm y khoa.",
    },
  },
  required: [
    "analyzedDrugs",
    "clinicalSummary",
    "interactions",
    "studyTakeaway",
    "disclaimer",
  ],
};

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("MISSING_API_KEY");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: "64kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/analyze", async (req, res) => {
    try {
      const { medicationsText, patientContext } = req.body ?? {};

      if (typeof medicationsText !== "string" || medicationsText.trim().length < 2) {
        res.status(400).json({
          error: "Vui lòng nhập ít nhất tên các loại thuốc bệnh nhân đang sử dụng để phân tích.",
        });
        return;
      }

      if (medicationsText.length > 3000) {
        res.status(400).json({
          error: "Danh sách thuốc quá dài (tối đa 3000 ký tự). Vui lòng rút gọn lại.",
        });
        return;
      }

      const safeContext =
        typeof patientContext === "string" && patientContext.trim().length > 0
          ? patientContext.trim().slice(0, 600)
          : "Không có thông tin bổ sung về bệnh nhân.";

      const ai = getGeminiClient();

      const prompt = `Hãy phân tích tương tác thuốc tiềm ẩn cho đơn thuốc sau:

Danh sách thuốc bệnh nhân đang dùng:
${medicationsText.trim()}

Bối cảnh lâm sàng bổ sung (nếu có):
${safeContext}

Lưu ý:
- Kiểm tra toàn bộ các cặp thuốc có thể tương tác với nhau.
- Nếu chỉ nhập 1 thuốc hoặc các thuốc không có tương tác đáng kể, trả về mảng interactions rỗng và nêu rõ nhận định trong clinicalSummary.
- Luôn đảm bảo giải thích cơ chế ngắn gọn, chính xác và có dòng cảnh báo miễn trừ trách nhiệm y khoa.`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: RESPONSE_SCHEMA,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.HIGH,
          },
        },
      });

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        res.status(502).json({
          error: "Mô hình AI không trả về nội dung phân tích. Vui lòng thử lại.",
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      const interactions = Array.isArray(parsed.interactions) ? parsed.interactions : [];

      const severityOrder: Record<string, number> = {
        "Nghiêm trọng": 3,
        "Trung bình": 2,
        "Nhẹ": 1,
      };

      const sortedInteractions = [...interactions].sort(
        (a, b) => (severityOrder[b.severity] ?? 0) - (severityOrder[a.severity] ?? 0),
      );

      const severityCounts = {
        major: sortedInteractions.filter((i) => i.severity === "Nghiêm trọng").length,
        moderate: sortedInteractions.filter((i) => i.severity === "Trung bình").length,
        minor: sortedInteractions.filter((i) => i.severity === "Nhẹ").length,
      };

      let highestSeverity: "Nhẹ" | "Trung bình" | "Nghiêm trọng" | "Không có" = "Không có";
      if (severityCounts.major > 0) highestSeverity = "Nghiêm trọng";
      else if (severityCounts.moderate > 0) highestSeverity = "Trung bình";
      else if (severityCounts.minor > 0) highestSeverity = "Nhẹ";

      res.json({
        analyzedDrugs: Array.isArray(parsed.analyzedDrugs) ? parsed.analyzedDrugs : [],
        totalInteractions: sortedInteractions.length,
        highestSeverity,
        severityCounts,
        clinicalSummary:
          typeof parsed.clinicalSummary === "string" && parsed.clinicalSummary.trim()
            ? parsed.clinicalSummary.trim()
            : "Đã hoàn tất rà soát danh sách thuốc.",
        interactions: sortedInteractions,
        studyTakeaway:
          typeof parsed.studyTakeaway === "string" ? parsed.studyTakeaway.trim() : "",
        disclaimer: MANDATORY_DISCLAIMER,
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const message = errorObj?.message ?? "";
      const status = errorObj?.status;

      if (message === "MISSING_API_KEY") {
        res.status(500).json({
          error:
            "Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra khóa API trong Settings > Secrets.",
        });
        return;
      }

      if (status === 403 || status === 400 || message.includes("API_KEY_INVALID") || message.includes("PERMISSION_DENIED")) {
        res.status(403).json({
          error:
            "Khóa API Gemini không hợp lệ hoặc bị từ chối quyền truy cập. Vui lòng kiểm tra lại trong Settings > Secrets.",
        });
        return;
      }

      if (status === 429 || message.includes("RESOURCE_EXHAUSTED")) {
        res.status(429).json({
          error:
            "Hệ thống tạm thời vượt quá giới hạn truy vấn. Vui lòng đợi vài giây rồi thử phân tích lại.",
        });
        return;
      }

      if (status === 404 || message.includes("NOT_FOUND")) {
        res.status(502).json({
          error: "Không tìm thấy mô hình phân tích được cấu hình trên máy chủ.",
        });
        return;
      }

      console.error("Analyze error:", err);
      res.status(500).json({
        error: "Đã xảy ra lỗi khi phân tích tương tác thuốc. Vui lòng thử lại sau.",
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*all", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

createServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
