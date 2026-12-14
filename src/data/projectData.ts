export interface FeatureSpec {
  id: string;
  code: string;
  name: string;
  desktopModule: string;
  description: string;
  principle: string;
  inputs: string;
  outputs: string;
  webLimitation: string;
  desktopCapability: string;
}

export interface WorkflowStepSpec {
  step: number;
  title: string;
  subtitle: string;
  scientificProtocol: string;
  technicalImplementation: string;
  webSupport: "Đầy đủ (tham khảo)" | "Cơ bản trên trình duyệt" | "Chỉ có trên Desktop";
}

export interface SampleVideoItem {
  code: string;
  title: string;
  badge: string;
  fileUrl: string;
  resolution: string;
  fps: number;
  frames: number;
  durationLabel: string;
  expectedOrganisms: string;
  description: string;
}

export interface ComparisonRow {
  capability: string;
  web: string;
  desktop: string;
  webStatus: "full" | "limited" | "none";
}

export const SYNTHETIC_SAMPLE_VIDEOS: SampleVideoItem[] = [
  {
    code: "basic_single_moving",
    title: "Mẫu mô phỏng 1 — Cá thể bơi đơn lẻ",
    badge: "Video mô phỏng tổng hợp (Synthetic)",
    fileUrl: "/samples/basic_single_moving.webm",
    resolution: "640 × 480",
    fps: 20,
    frames: 40,
    durationLabel: "2,0 giây",
    expectedOrganisms: "1 cá thể bơi đều (Active)",
    description:
      "Kịch bản tổng hợp cơ bản từ bộ kiểm thử của dự án (1 cá thể bơi ngang ổn định) giúp quan sát rõ bounding box, trọng tâm và đường quỹ đạo.",
  },
  {
    code: "basic_multi_varying_speed",
    title: "Mẫu mô phỏng 2 — Đa cá thể tốc độ khác nhau",
    badge: "Video mô phỏng tổng hợp (Synthetic)",
    fileUrl: "/samples/basic_multi_varying_speed.webm",
    resolution: "640 × 480",
    fps: 20,
    frames: 40,
    durationLabel: "2,0 giây",
    expectedOrganisms: "3 cá thể (2 bơi ngược chiều, 1 đứng yên)",
    description:
      "Minh họa khả năng phân biệt đồng thời cá thể đang vận động (Active) và cá thể bất động / nghi vấn (Uncertain) trên cùng một trường quan sát.",
  },
  {
    code: "complex_crossing",
    title: "Mẫu mô phỏng 3 — Hai cá thể bơi giao cắt",
    badge: "Video mô phỏng tổng hợp (Synthetic)",
    fileUrl: "/samples/complex_crossing.webm",
    resolution: "640 × 480",
    fps: 20,
    frames: 40,
    durationLabel: "2,0 giây",
    expectedOrganisms: "2 cá thể giao cắt góc 60°",
    description:
      "Kịch bản kiểm tra khả năng duy trì định danh Track ID khi quỹ đạo hai cá thể giao nhau trong khung hình.",
  },
  {
    code: "noisy_bubbles_debris_gaussian",
    title: "Mẫu mô phỏng 4 — Nhiễu bọt khí & cặn lơ lửng",
    badge: "Video mô phỏng tổng hợp (Synthetic)",
    fileUrl: "/samples/noisy_bubbles_debris_gaussian.webm",
    resolution: "640 × 480",
    fps: 20,
    frames: 40,
    durationLabel: "2,0 giây",
    expectedOrganisms: "2 cá thể kèm bọt khí, cặn & nhiễu Gaussian",
    description:
      "Kịch bản mô phỏng điều kiện mẫu nước có bọt khí tròn và hạt cặn nhằm minh họa vai trò của lọc chói sáng và lọc hình thái học.",
  },
];

export const SOFTWARE_FEATURES: FeatureSpec[] = [
  {
    id: "video-qc",
    code: "F01",
    name: "Kiểm tra chất lượng video đầu vào (Video QC)",
    desktopModule: "video/quality_control.py",
    description:
      "Đánh giá tự động điều kiện kỹ thuật của video trước khi đưa vào thuật toán theo dõi nhằm loại trừ sai số từ nguồn ghi hình.",
    principle:
      "Lấy mẫu khung hình dọc video, đo độ phân giải, FPS, tỷ lệ giải mã, độ sáng trung bình, độ tương phản, nhiễu cao tần (Laplacian MAD) và độ vi rung lắc nền bằng theo dõi điểm mốc viền (Lucas-Kanade Optical Flow / Phase Correlation), quy đổi sang thang điểm 0–100.",
    inputs: "Tệp video định dạng MP4, AVI, MOV, MKV (Desktop) hoặc MP4/WebM ngắn (Web).",
    outputs:
      "Điểm QC (0–100), trạng thái PASS / WARN / FAIL, danh sách cảnh báo theo mức độ và khuyến nghị ghi hình lại; mã SHA-256 trên Desktop.",
    webLimitation:
      "Chỉ đo độ phân giải, thời lượng, độ sáng TB, độ tương phản và nhiễu Laplacian trên video ngắn ≤ 15 giây; chưa chạy Optical Flow đo vi rung lắc nền.",
    desktopCapability:
      "Đầy đủ 7 chỉ tiêu QC (bao gồm Optical Flow vi rung lắc 4 góc viền), tính SHA-256 truy xuất nguồn gốc và lưu trực tiếp vào SQLite.",
  },
  {
    id: "detection",
    code: "F02",
    name: "Tiền xử lý & Phát hiện cá thể Artemia",
    desktopModule: "detection/preprocessor.py · detection/detector.py",
    description:
      "Tách cá thể ấu trùng Artemia franciscana (Instar II–III) khỏi nền buồng quan sát và loại trừ bọt khí, vùng chói sáng, cặn lơ lửng.",
    principle:
      "Khử nhiễu Gaussian, loại điểm phản xạ chói (glare >= 245), kết hợp trừ nền thích nghi MOG2 và ngưỡng động (Adaptive Threshold) để không bỏ sót cá thể bất động, sau đó lọc đường bao (Contours) theo diện tích, tỷ lệ khung hình, độ đặc (solidity) và độ tròn (circularity).",
    inputs: "Các khung hình gốc sau bước đọc video.",
    outputs:
      "Danh sách phát hiện theo từng khung hình gồm tọa độ trọng tâm (cx, cy), bounding box, diện tích pixel, độ tròn và điểm tin cậy.",
    webLimitation:
      "Sử dụng trừ nền trung vị + ngưỡng cục bộ + Connected Components rút gọn trên Canvas tối đa 640×480 (~10 FPS), không chạy OpenCV MOG2 đầy đủ.",
    desktopCapability:
      "OpenCV MOG2 + Adaptive Gaussian Threshold + lọc hình thái học Open/Close + cấu hình tham số phiên bản hóa trong config_manager.",
  },
  {
    id: "tracking",
    code: "F03",
    name: "Theo dõi chuyển động đa cá thể (MOT)",
    desktopModule: "tracking/tracker.py",
    description:
      "Liên kết vị trí từng cá thể Artemia xuyên suốt chuỗi khung hình để tái tạo quỹ đạo bơi và hạn chế nhảy định danh (ID Switch).",
    principle:
      "Kết hợp Bộ lọc Kalman 2D (vector trạng thái [x, y, vx, vy]) dự đoán vị trí khung kế tiếp với Thuật toán gán tối ưu Hungary (Linear Sum Assignment) trên ma trận khoảng cách Euclidean, cho phép mất dấu tạm thời khi che khuất.",
    inputs: "Chuỗi danh sách phát hiện (detections) qua từng khung hình.",
    outputs:
      "Tập quỹ đạo hợp lệ theo từng Track ID, tọa độ theo thời gian, số khung mất dấu, thống kê ID Switch và Track Fragmentation.",
    webLimitation:
      "Chỉ theo dõi cơ bản bằng dự đoán vận tốc tuyến tính và ghép cặp tham lam trên khung hình lấy mẫu (~10 FPS), không có Kalman 2D + Hungary đầy đủ.",
    desktopCapability:
      "Kalman Filter 2D + SciPy Hungarian assignment đầy đủ, trực quan hóa bản đồ quỹ đạo MOT và biểu đồ vận tốc từng cá thể trên Màn hình 6.",
  },
  {
    id: "state-classification",
    code: "F04",
    name: "Phân loại trạng thái hoạt động sinh học",
    desktopModule: "analysis/motility.py",
    description:
      "Tách biệt rõ trạng thái vận động bình thường, suy giảm vận động/bất động và nghi vấn tử vong để tránh lỗi gộp chung bất động với chết.",
    principle:
      "Dựa theo định nghĩa thao tác DE MO 02: Active (v >= 0,5 mm/s hoặc quỹ đạo liên tục), Immobilized (v < 0,5 mm/s suốt cửa sổ quan sát), Uncertain (không dịch chuyển đáng kể — không tự gán Dead). Trạng thái Dead - Confirmed chỉ xác lập thủ công sau 30 phút kiểm tra hồi phục trong nước sạch 30‰.",
    inputs: "Quỹ đạo các cá thể sau tracking, FPS và hệ số hiệu chuẩn không gian k_calib (mm/px).",
    outputs:
      "Nhãn trạng thái tự động cho từng cá thể (Active, Immobilized, Unconfirmed_Dead/Uncertain, Lost) và nhật ký xác nhận tử vong thủ công.",
    webLimitation:
      "Chỉ phân loại sơ bộ Active / Immobilized / Uncertain ở mức dùng thử; không hỗ trợ quy trình ghi nhận xác nhận tử vong thủ công có tên người thực hiện và dấu thời gian.",
    desktopCapability:
      "Phân loại đầy đủ, lưu trữ nhật ký xác nhận Dead - Confirmed (người thực hiện, thời điểm, ghi chú) sau kiểm tra hồi phục 30 phút tại Màn hình 7.",
  },
  {
    id: "metrics",
    code: "F05",
    name: "Tính toán các chỉ số vận động (v, IR, MAI)",
    desktopModule: "analysis/motility.py",
    description:
      "Định lượng đáp ứng sinh học của quần thể Artemia thành các chỉ số số học khách quan có thể tái lập.",
    principle:
      "Tính vận tốc tức thời v_i(t) = (Δd / Δt) × k_calib (mm/s), tỷ lệ bất động IR (%) = (N_immob / N_total) × 100%, và chỉ số hoạt động tổng hợp MAI (%) = (1 - IR/100) × (V_mean / V_control) × 100% chuẩn hóa theo mẫu đối chứng cùng đợt.",
    inputs: "Kết quả phân loại trạng thái, vận tốc từng cá thể và vận tốc trung bình mẫu đối chứng (V_control).",
    outputs:
      "Vận tốc trung bình & cực đại (mm/s), dịch chuyển ròng (mm), IR (%), MAI (%) cùng cảnh báo nếu thiếu đối chứng.",
    webLimitation:
      "Chỉ tính vận tốc và tỷ lệ bất động sơ bộ cho 1 video đơn lẻ với hệ số k_calib tham chiếu; không tự liên kết mẫu đối chứng cùng đợt thí nghiệm để tính MAI thực nghiệm.",
    desktopCapability:
      "Tự động liên kết đơn vị đối chứng (Control) trong cùng thí nghiệm và mốc thời gian để tính chính xác IR, MAI và quản lý hệ số k_calib theo Camera Profile.",
  },
  {
    id: "impact-alert",
    code: "F06",
    name: "Đánh giá mức độ ảnh hưởng, Đường chuẩn & Cảnh báo 4 mức",
    desktopModule: "analysis/calibration_engine.py",
    description:
      "Liên kết chỉ số sinh học MAI với phép đo hóa học Clo tự do (DPD) để phân loại rủi ro chất lượng nước và phát hiện độc tố ngoài Clo.",
    principle:
      "Khớp đường chuẩn hồi quy tuyến tính MAI – Clo DPD (tính R², RMSE, 95% CI, cảnh báo ngoại suy), phân loại 4 mức (Xanh, Vàng, Cam, Đỏ), hỗ trợ dữ liệu kiểm duyệt (< 0,05 mg/L) và kích hoạt Cảnh báo Bất đồng (Disagreement Warning) khi DPD âm tính nhưng MAI suy giảm.",
    inputs: "Giá trị MAI (%) và kết quả đo Clo tự do DPD (số thực hoặc chuỗi kiểm duyệt '< 0.05').",
    outputs:
      "Khoảng nồng độ Clo dự đoán (95% CI), mức cảnh báo kết hợp (Mức 1–4), cờ cảnh báo bất đồng và khuyến nghị sàng lọc.",
    webLimitation:
      "Cung cấp công cụ tương tác dựa trên đường chuẩn tham chiếu DE MO 02 để minh họa nguyên lý; không cho lưu hoặc quản lý nhiều phiên bản đường chuẩn thực nghiệm mới.",
    desktopCapability:
      "Xây dựng, lưu phiên bản đường chuẩn mới từ dữ liệu thực đo phòng thí nghiệm và tích hợp trực tiếp vào Màn hình 9 (Alert & Prediction).",
  },
  {
    id: "statistics",
    code: "F07",
    name: "Thống kê sinh học & Trực quan hóa dữ liệu",
    desktopModule: "analysis/statistical_engine.py · reports/charts.py · validation/metrics.py",
    description:
      "Xử lý thống kê chuẩn bài báo khoa học trên các đơn vị thí nghiệm độc lập (đĩa lặp n = 3) và kiểm chứng độ chính xác thuật toán.",
    principle:
      "Tính Mean ± SD theo từng nghiệm thức, kiểm định One-way ANOVA, hậu kiểm Tukey HSD (phân nhóm chữ cái a, b, c, d, e), khớp mô hình hồi quy Probit & Binomial GLM ước lượng EC50 (1h, 2h, 6h) và LC50 (6h) kèm 95% CI và χ².",
    inputs: "Dữ liệu các đĩa lặp độc lập (n = 3, 30 cá thể/đĩa) và nhãn Ground Truth (nếu kiểm chứng).",
    outputs:
      "Bảng Mean ± SD, bảng ANOVA/Tukey HSD, đường cong liều – đáp ứng, ngưỡng EC50/LC50, biểu đồ vận tốc & trạng thái, bộ chỉ số kiểm chứng (MAE, F1, IDF1, Cohen's κ).",
    webLimitation:
      "Chỉ hiển thị biểu đồ vận tốc theo thời gian và phân bố trạng thái của 1 phiên dùng thử; không thực hiện ANOVA, Tukey HSD, Probit EC50/LC50 hay kiểm chứng Ground Truth.",
    desktopCapability:
      "Đầy đủ Statistical Engine (Màn hình 8), Algorithm Validation (Màn hình 10) và quản lý thí nghiệm/nghiệm thức/mẫu thực địa 30‰ (Màn hình 3–5).",
  },
  {
    id: "reports",
    code: "F08",
    name: "Xuất báo cáo khoa học & Truy xuất nguồn gốc",
    desktopModule: "reports/csv_exporter.py · reports/pdf_exporter.py · core/integrity.py",
    description:
      "Đóng gói kết quả phân tích thành tài liệu khoa học chuẩn hóa và tệp bảng tính có mã kiểm toàn vẹn.",
    principle:
      "Kết xuất bộ 3 tệp CSV (chi tiết theo frame/ID, tổng hợp theo giây, tổng hợp theo đơn vị thí nghiệm) và tệp PDF 12 hạng mục kèm biểu đồ Matplotlib, phiên bản cấu hình và mã băm SHA-256 của video gốc.",
    inputs: "Bản ghi phiên phân tích hoàn tất từ SQLite cùng metadata thí nghiệm và mẫu nước.",
    outputs: "3 tệp CSV chuẩn UTF-8 BOM và báo cáo PDF khổ A4 sẵn sàng lưu trữ/nghiệm thu.",
    webLimitation:
      "Chỉ hỗ trợ tải về tệp CSV tóm tắt của 1 phiên dùng thử trình duyệt và lưu dữ liệu số vào CSDL (không lưu tệp video, không xuất PDF 12 hạng mục).",
    desktopCapability:
      "Xuất trọn bộ 3 tệp CSV + báo cáo PDF khoa học 12 hạng mục bằng ReportLab có biểu đồ độ phân giải cao và mã SHA-256 truy xuất nguồn gốc.",
  },
];

export const WORKFLOW_STEPS: WorkflowStepSpec[] = [
  {
    step: 1,
    title: "Chuẩn bị mẫu & Ghi hình video",
    subtitle: "Chuẩn hóa sinh học và quang học",
    scientificProtocol:
      "Ấp nở ấu trùng Artemia franciscana giai đoạn Instar II–III (24–36h), 30 cá thể/đĩa thủy tinh 50 mL (n = 3 đĩa lặp độc lập). Hiệu chỉnh độ mặn mẫu nước thực tế về 30,0 ± 0,5‰, giữ nhiệt độ 27 ± 1°C và pH 8,0 ± 0,2. Đặt đĩa trong buồng mica đen mờ (20×20×25 cm), đèn LED panel đáy khuếch tán đồng đều và camera cố định góc 90°.",
    technicalImplementation:
      "Lưu giữ hồ sơ Camera Profile (độ phân giải, khoảng cách làm việc 25 cm, hệ số quy đổi k_calib mm/pixel, mức chiếu sáng 1.500–2.000 lux) và nhập video vào phần mềm ở chế độ chỉ đọc (SafeVideoReader) không làm biến đổi tệp gốc.",
    webSupport: "Đầy đủ (tham khảo)",
  },
  {
    step: 2,
    title: "Kiểm tra chất lượng video (QC)",
    subtitle: "Sàng lọc điều kiện đầu vào",
    scientificProtocol:
      "Xác nhận video ghi hình đủ độ rõ, không bị thiếu sáng/chói lóa, không nhiễu nặng và không rung máy trước khi trích xuất chỉ số sinh học nhằm tránh sai lệch kết quả phân tích.",
    technicalImplementation:
      "Tính mã băm SHA-256 (Desktop), lấy mẫu khung hình đo 7 chỉ tiêu (giải mã, độ phân giải, FPS, độ sáng TB, độ tương phản, nhiễu Laplacian MAD, vi rung lắc nền Optical Flow), tổng hợp điểm QC 0–100 và đưa ra khuyến nghị quay lại nếu cần.",
    webSupport: "Cơ bản trên trình duyệt",
  },
  {
    step: 3,
    title: "Phát hiện cá thể Artemia",
    subtitle: "Tách nền & Lọc hình học",
    scientificProtocol:
      "Nhận diện chính xác toàn bộ ấu trùng Artemia trong vùng quan sát (kể cả cá thể đang đứng yên do nhiễm độc), đồng thời loại trừ bọt khí, phản xạ mặt nước và hạt cặn lơ lửng.",
    technicalImplementation:
      "Tiền xử lý khử nhiễu Gaussian + loại điểm chói (glare suppression) + trừ nền MOG2 kết hợp Adaptive Threshold (Desktop) hoặc trừ nền trung vị + ngưỡng cục bộ trên Canvas (Web), sau đó lọc contour theo diện tích, tỷ lệ khung hình, solidity và circularity.",
    webSupport: "Cơ bản trên trình duyệt",
  },
  {
    step: 4,
    title: "Theo dõi từng cá thể (MOT)",
    subtitle: "Duy trì định danh xuyên suốt video",
    scientificProtocol:
      "Gán mã định danh nhất quán cho từng ấu trùng xuyên suốt cửa sổ quan sát để theo dõi hành vi bơi thực của từng cá thể, không bị nhầm lẫn khi hai cá thể bơi cắt ngang nhau.",
    technicalImplementation:
      "Desktop sử dụng Bộ lọc Kalman 2D dự đoán vị trí/vận tốc kết hợp Thuật toán gán tối ưu Hungary (SciPy) và cơ chế chờ khi mất dấu tạm thời. Bản Web dùng thử triển khai thuật toán ghép nối cơ bản trên khung hình lấy mẫu (~10 FPS).",
    webSupport: "Cơ bản trên trình duyệt",
  },
  {
    step: 5,
    title: "Phân tích chuyển động",
    subtitle: "Định lượng vận tốc & quỹ đạo",
    scientificProtocol:
      "Quy đổi chuyển dịch của từng ấu trùng từ không gian ảnh sang đơn vị vật lý thực (mm và mm/s) để phản ánh trung thực mức độ suy giảm vận động sớm trước khi tử vong.",
    technicalImplementation:
      "Áp dụng công thức v_i(t) = [√(Δx² + Δy²) / Δt] × k_calib để tính vận tốc tức thời, vận tốc trung bình, vận tốc cực đại và dịch chuyển trọng tâm ròng (net displacement) cho từng Track ID.",
    webSupport: "Cơ bản trên trình duyệt",
  },
  {
    step: 6,
    title: "Xác định trạng thái sinh học",
    subtitle: "Tách biệt Active · Immobilized · Dead",
    scientificProtocol:
      "Phân loại rõ 3 trạng thái chuẩn DE MO 02: Active (v ≥ 0,5 mm/s hoặc quỹ đạo liên tục), Immobilized (v < 0,5 mm/s suốt 10 giây) và Dead (bất động hoàn toàn, không cử động phần phụ và không hồi phục sau 30 phút chuyển sang nước sạch 30‰).",
    technicalImplementation:
      "Thuật toán tự động gán Active / Immobilized / Uncertain (không bao giờ tự gán Dead). Trên Desktop, người thực nghiệm thực hiện thao tác xác nhận thủ công Dead - Confirmed có lưu tên người thực hiện và dấu thời gian.",
    webSupport: "Cơ bản trên trình duyệt",
  },
  {
    step: 7,
    title: "Tính toán chỉ số & Thống kê",
    subtitle: "IR, MAI, ANOVA, Tukey HSD, Probit",
    scientificProtocol:
      "Tính tỷ lệ bất động IR (%), chỉ số hoạt động tổng hợp MAI (%) so với đối chứng cùng đợt; thực hiện so sánh thống kê giữa các nghiệm thức trên đơn vị lặp độc lập (n = 3) và ước lượng ngưỡng độc tính EC50 / LC50.",
    technicalImplementation:
      "MotilityAnalyzer tính IR và MAI; StatisticalEngine trên Desktop chạy One-way ANOVA, hậu kiểm Tukey HSD (chữ cái a–e), hồi quy Probit và Binomial GLM (95% CI, kiểm định χ²).",
    webSupport: "Chỉ có trên Desktop",
  },
  {
    step: 8,
    title: "Đánh giá cảnh báo & Xuất kết quả",
    subtitle: "4 mức cảnh báo & Báo cáo truy xuất",
    scientificProtocol:
      "Đối chiếu chỉ số sinh học MAI với nồng độ Clo đo bằng phương pháp DPD để phân loại 4 mức cảnh báo (Xanh, Vàng, Cam, Đỏ), phát hiện cảnh báo bất đồng (độc chất ngoài Clo) và lưu trữ hồ sơ khoa học.",
    technicalImplementation:
      "CalibrationEngine dự đoán khoảng nồng độ Clo (95% CI + cảnh báo ngoại suy) và đánh giá Disagreement Warning; Desktop xuất 3 tệp CSV + PDF 12 hạng mục kèm SHA-256. Web xuất CSV tóm tắt phiên dùng thử và chỉ lưu dữ liệu số vào CSDL (không lưu video).",
    webSupport: "Cơ bản trên trình duyệt",
  },
];

export const WEB_VS_DESKTOP_COMPARISON: ComparisonRow[] = [
  {
    capability: "Giới thiệu sản phẩm & tài liệu khoa học",
    web: "Đầy đủ (trực tuyến)",
    desktop: "Tài liệu cục bộ (docs/)",
    webStatus: "full",
  },
  {
    capability: "Xem và chạy thử trên video mẫu mô phỏng",
    web: "Có (4 video Synthetic gắn nhãn rõ)",
    desktop: "Có (12 kịch bản Synthetic + dữ liệu thực)",
    webStatus: "full",
  },
  {
    capability: "Kiểm tra chất lượng video (Video QC)",
    web: "Cơ bản (5 chỉ tiêu trên trình duyệt)",
    desktop: "Đầy đủ 7 chỉ tiêu + Optical Flow + SHA-256",
    webStatus: "limited",
  },
  {
    capability: "Phân tích video người dùng tải lên",
    web: "Giới hạn (1 video/lần, ≤ 15s, ≤ 15 MB, xử lý cục bộ trên trình duyệt)",
    desktop: "Đầy đủ (không giới hạn thời lượng/dung lượng, MP4/AVI/MOV/MKV)",
    webStatus: "limited",
  },
  {
    capability: "Phát hiện & Theo dõi đa cá thể (MOT)",
    web: "Cơ bản (Canvas ~10 FPS, ghép nối đơn giản)",
    desktop: "Đầy đủ (OpenCV MOG2 + Kalman 2D + Hungary)",
    webStatus: "limited",
  },
  {
    capability: "Phân tích nhiều video & quản lý thí nghiệm",
    web: "Không",
    desktop: "Có (SQLite WAL, 3 nhóm thí nghiệm, đĩa lặp n = 3, mẫu 30‰)",
    webStatus: "none",
  },
  {
    capability: "Xác nhận tử vong thủ công (sau 30p hồi phục)",
    web: "Không (chỉ gắn nhãn Uncertain)",
    desktop: "Có (ghi nhận người xác nhận, thời điểm, ghi chú)",
    webStatus: "none",
  },
  {
    capability: "Thống kê chuyên sâu (ANOVA, Tukey HSD, Probit EC50/LC50)",
    web: "Không",
    desktop: "Có (Mean ± SD, 95% CI, kiểm định χ², Binomial GLM)",
    webStatus: "none",
  },
  {
    capability: "Đường chuẩn MAI – Clo & 4 mức cảnh báo",
    web: "Công cụ minh họa theo mô hình tham chiếu DE MO 02",
    desktop: "Đầy đủ (khớp & quản lý đường chuẩn thực nghiệm mới)",
    webStatus: "limited",
  },
  {
    capability: "Kiểm chứng thuật toán với Ground Truth 2 rater",
    web: "Không (chỉ xem báo cáo đã công bố)",
    desktop: "Có (MAE, RMSE, Precision, Recall, F1, IoU, IDF1, Cohen's κ)",
    webStatus: "none",
  },
  {
    capability: "Xuất báo cáo hoàn chỉnh",
    web: "Giới hạn (CSV tóm tắt phiên dùng thử)",
    desktop: "Đầy đủ (3 tệp CSV + PDF khoa học 12 hạng mục + biểu đồ + SHA-256)",
    webStatus: "limited",
  },
];

export const DESKTOP_12_SCREENS = [
  { idx: 1, name: "Dashboard (Tổng quan)", desc: "Thống kê số liệu thực từ SQLite và 20 phiên phân tích gần nhất." },
  { idx: 2, name: "Phân tích Video (Video QC)", desc: "Tiếp nhận MP4/AVI/MOV/MKV, kiểm tra 7 chỉ tiêu QC và chạy pipeline nền QThread." },
  { idx: 3, name: "Quản lý Thí nghiệm", desc: "Tạo lập 3 nhóm thí nghiệm chuẩn kèm thông số nền (27°C, pH 8,0, độ mặn 30‰)." },
  { idx: 4, name: "Quản lý Nghiệm thức", desc: "Quản lý nồng độ Clo danh định vs thực đo DPD, đĩa lặp độc lập (n = 3) và cờ đối chứng." },
  { idx: 5, name: "Quản lý Mẫu nước (30‰)", desc: "Mã hóa ẩn danh mẫu thực địa (M01–M04), ghi nhận hiệu chỉnh độ mặn về 30‰." },
  { idx: 6, name: "Trực quan Quỹ đạo (MOT)", desc: "Bản đồ quỹ đạo từng Track ID, biến thiên vận tốc và theo dõi ID Switch / Fragmentation." },
  { idx: 7, name: "Phân tích Sinh học (IR/MAI)", desc: "Phân loại trạng thái tự động và xác nhận tử vong thủ công sau 30 phút hồi phục." },
  { idx: 8, name: "Phân tích Liều – Đáp ứng", desc: "Mean ± SD, One-way ANOVA, Tukey HSD (a–e), hồi quy Probit tính EC50/LC50." },
  { idx: 9, name: "Cảnh báo & Dự đoán Clo", desc: "Đường chuẩn MAI–Clo, dự đoán nồng độ (95% CI), 4 mức cảnh báo và Cảnh báo Bất đồng." },
  { idx: 10, name: "Kiểm chứng Thuật toán", desc: "Đối chiếu Ground Truth 2 người đánh giá độc lập (MAE, F1, IoU, IDF1, Cohen's κ)." },
  { idx: 11, name: "Báo cáo CSV / PDF", desc: "Xuất bộ 3 tệp CSV và báo cáo PDF 12 hạng mục kèm biểu đồ chuẩn và mã SHA-256." },
  { idx: 12, name: "Cài đặt & Hiệu chuẩn", desc: "Quản lý phiên bản cấu hình thuật toán, Camera Profiles, k_calib và mức chiếu sáng." },
];

export const FIELD_SURVEY_REFERENCE = [
  {
    code: "M01",
    location: "Ao Mỹ Thượng (Sau xử lý Clo 2h)",
    env: "27,2°C · pH 8,1 · 30‰*",
    dpd: "18,50 ± 0,40 mg/L",
    ir30m: "100,00 ± 0,00%",
    mai: "0,0%",
    level: 4 as const,
    note: "Tương đồng sinh học – hóa học (Mức 4 – Đỏ)",
  },
  {
    code: "M02",
    location: "Ao Mỹ Thượng (Sau 10 ngày quạt/nắng)",
    env: "27,1°C · pH 8,0 · 30‰*",
    dpd: "< 0,05 mg/L",
    ir30m: "3,33 ± 3,33%",
    mai: "95,8%",
    level: 1 as const,
    note: "Tương đồng sinh học – hóa học (Mức 1 – Xanh)",
  },
  {
    code: "M03",
    location: "Ao nuôi A (Nước cấp mới lấy)",
    env: "27,0°C · pH 7,9 · 30‰*",
    dpd: "< 0,05 mg/L",
    ir30m: "2,22 ± 1,92%",
    mai: "97,1%",
    level: 1 as const,
    note: "Tương đồng sinh học – hóa học (Mức 1 – Xanh)",
  },
  {
    code: "M04",
    location: "Ao nuôi B (Nước tồn đọng đáy ao)",
    env: "27,3°C · pH 7,6 · 30‰*",
    dpd: "< 0,05 mg/L",
    ir30m: "28,89 ± 3,85%",
    mai: "64,2%",
    level: 2 as const,
    note: "Cảnh báo Bất đồng: DPD âm tính nhưng MAI giảm -> gợi ý độc chất ngoài Clo",
  },
];

export const FAQ_ITEMS = [
  {
    q: "WebApp dùng thử có thay thế được phần mềm Desktop App không?",
    a: "Không. WebApp chỉ là nền tảng giới thiệu khoa học và cho phép trải nghiệm nhanh các tính năng cơ bản trực tiếp trên trình duyệt (1 video ngắn ≤ 15 giây, ≤ 15 MB). Để sử dụng bộ theo dõi đầy đủ (OpenCV MOG2 + Kalman 2D + Hungary), quản lý thí nghiệm SQLite, phân tích ANOVA/Tukey HSD/Probit EC50–LC50 và xuất báo cáo PDF 12 hạng mục, bạn cần dùng Desktop App.",
  },
  {
    q: "Khi tôi tải video lên khu vực dùng thử, video có bị lưu lên máy chủ không?",
    a: "Tuyệt đối không. Toàn bộ quá trình đọc khung hình, kiểm tra QC và theo dõi chuyển động chạy 100% cục bộ trong trình duyệt của bạn. Hệ thống không tải tệp video lên máy chủ hay Supabase Storage. Nếu bạn chọn lưu kết quả phiên dùng thử, hệ thống chỉ trích xuất và lưu dữ liệu số tóm tắt vào cơ sở dữ liệu PostgreSQL.",
  },
  {
    q: "Kết quả phân tích trên trình duyệt có độ chính xác tương đương Desktop App không?",
    a: "Chưa được kiểm chứng là tương đương và không nên dùng thay cho kết quả nghiên cứu chính thức. Trình duyệt lấy mẫu ở tốc độ rút gọn (~10 FPS, tối đa 640×480) và không có bộ lọc Kalman 2D + Hungary hay hiệu chuẩn camera thực tế như Desktop App.",
  },
  {
    q: "Tại sao hệ thống chỉ gắn nhãn 'Uncertain' mà không tự kết luận cá thể đã chết (Dead)?",
    a: "Theo quy trình khoa học DE MO 02, trạng thái tử vong (Dead) chỉ được xác nhận khi cá thể bất động hoàn toàn, không có cử động phần phụ và không hồi phục sau 30 phút chuyển sang nước sạch độ mặn 30‰. Vì vậy phần mềm không tự kết luận tử vong chỉ từ một đoạn video ngắn.",
  },
  {
    q: "Hệ thống có thay thế các xét nghiệm quy chuẩn QCVN 02-19:2014/BNNPTNT không?",
    a: "Không. Artemia Bio-Indicator là công cụ sàng lọc cảnh báo sớm và hỗ trợ ra quyết định, giúp phát hiện nhanh độc tính tổng hợp để bổ trợ cho các phép đo thủy lý hóa bắt buộc theo quy chuẩn.",
  },
];
