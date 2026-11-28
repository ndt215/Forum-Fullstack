import { apiFetch, buildQuery } from "./client";

/* ==========================================================================
 * BÀI REVIEW
 * ========================================================================== */

export function layDanhSachBaiReview(params = {}) {
  return apiFetch(`/api/bai-review/${buildQuery(params)}`);
}

export function layChiTietBaiReview(id) {
  return apiFetch(`/api/bai-review/${id}/`);
}

export function taoBaiReview(payload) {
  return apiFetch("/api/bai-review/", { method: "POST", body: payload });
}

export function capNhatBaiReview(id, payload) {
  return apiFetch(`/api/bai-review/${id}/`, { method: "PATCH", body: payload });
}

export function xoaBaiReview(id) {
  return apiFetch(`/api/bai-review/${id}/`, { method: "DELETE" });
}

/** Bật/tắt lượt thích, trả về { da_thich, luot_thich }. */
export function thichBaiReview(id) {
  return apiFetch(`/api/bai-review/${id}/thich/`, { method: "POST" });
}

/* ==========================================================================
 * CHẤM ĐIỂM
 * ========================================================================== */

export function chamDiemBaiReview(payload) {
  return apiFetch("/api/cham-diem/", { method: "POST", body: payload });
}

export function capNhatChamDiem(id, payload) {
  return apiFetch(`/api/cham-diem/${id}/`, { method: "PATCH", body: payload });
}

/* ==========================================================================
 * HÌNH ẢNH
 * ========================================================================== */

export function taiAnhBaiReview({
  reviewId,
  file,
  laAnhBia = false,
  thuTu = 0,
  moTa = "",
}) {
  const form = new FormData();
  form.append("bai_review", reviewId);
  form.append("hinh_anh", file);
  form.append("la_anh_bia", laAnhBia ? "true" : "false");
  form.append("thu_tu", String(thuTu));
  if (moTa) form.append("mo_ta", moTa);

  return apiFetch("/api/hinh-anh/", { method: "POST", body: form });
}

/** Cập nhật thông tin một ảnh đã có (ảnh bìa, thứ tự, mô tả). */
export function capNhatAnhBaiReview(id, payload) {
  return apiFetch(`/api/hinh-anh/${id}/`, { method: "PATCH", body: payload });
}

/** Xoá một ảnh của bài review. */
export function xoaAnhBaiReview(id) {
  return apiFetch(`/api/hinh-anh/${id}/`, { method: "DELETE" });
}

/* ==========================================================================
 * BÌNH LUẬN
 * ========================================================================== */

export function layBinhLuan(reviewId) {
  return apiFetch(
    `/api/binh-luan/${buildQuery({ bai_review: reviewId, page_size: 100 })}`,
  );
}

export function guiBinhLuan({ bai_review, noi_dung, tra_loi = null }) {
  const body = { bai_review, noi_dung };

  // Chỉ gửi kèm khi đây là câu trả lời cho một bình luận khác.
  if (tra_loi) body.tra_loi = tra_loi;

  return apiFetch("/api/binh-luan/", {
    method: "POST",
    body,
  });
}

/** Bật/tắt thả tim một bình luận (trả về bình luận đã cập nhật). */
export function thichBinhLuan(id) {
  return apiFetch(`/api/binh-luan/${id}/thich/`, { method: "POST" });
}

/** Sửa nội dung bình luận của chính mình. */
export function capNhatBinhLuan(id, noiDung) {
  return apiFetch(`/api/binh-luan/${id}/`, {
    method: "PATCH",
    body: { noi_dung: noiDung },
  });
}

/** Xoá bình luận của chính mình (các câu trả lời con cũng bị xoá theo). */
export function xoaBinhLuan(id) {
  return apiFetch(`/api/binh-luan/${id}/`, { method: "DELETE" });
}

/* ==========================================================================
 * BÀI REVIEW ĐÃ LƯU (BOOKMARK BÀI VIẾT)
 * ========================================================================== */

export function layBaiReviewYeuThich(params = {}) {
  return apiFetch(
    `/api/bai-review-yeu-thich/${buildQuery({ page_size: 100, ...params })}`,
  );
}

export function luuBaiReviewYeuThich(baiReviewId) {
  return apiFetch("/api/bai-review-yeu-thich/", {
    method: "POST",
    body: { bai_review: baiReviewId },
  });
}

export function boLuuBaiReviewYeuThich(id) {
  return apiFetch(`/api/bai-review-yeu-thich/${id}/`, { method: "DELETE" });
}

/* ==========================================================================
 * THEO DÕI
 * ========================================================================== */

export function layTheoDoi(params = {}) {
  return apiFetch(`/api/theo-doi/${buildQuery(params)}`);
}

export function theoDoiNguoiDung(nguoiDungId) {
  return apiFetch("/api/theo-doi/", {
    method: "POST",
    body: { nguoi_duoc_theo_doi: nguoiDungId },
  });
}

export function boTheoDoi(id) {
  return apiFetch(`/api/theo-doi/${id}/`, { method: "DELETE" });
}
