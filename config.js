// Supabase Dashboard의 Project URL과 Publishable key를 입력하세요.
// sb_secret_... 또는 service_role 키는 절대 이 파일에 넣지 마세요.
window.NUDGE_STUDY_CONFIG = {
  // Illustrative research values only; not measured or calculated.
  staticDelivery: {
    narrow: { additionalCO2Kg: 0.50, additionalActiveMinutes: 15 },
    flexible: { additionalCO2Kg: 0.35, additionalActiveMinutes: 10 },
  },
  supabaseProjectRef: "lthrizxizophfkgkpipx",
  supabasePublishableKey: "sb_publishable_29vzgB6XMpVbp32eM0UvmA_SlB8TrQz",
  // 実在する位置を使う研究用の固定配送拠点（運用条件は仮定）
  depotName: "元浅草営業所（台東区元浅草4丁目7-9）",
};
