import anhDuPhong from "../assets/img/restaurant.jpg";
import { cuisineLabel, displayName, formatRelativeTime, truncate } from "./format";

/** Chuyển dữ liệu bài review của API thành props cho <ReviewCard />. */
export function baiReviewToCard(review) {
  const diem = Number(review.diem_trung_binh) || 0;
  const luotThich = Number(review.luot_thich) || 0;

  return {
    id: review.id,
    to: `/review/${review.id}`,
    image: review.anh_bia || anhDuPhong,
    cuisine: cuisineLabel(review.loai_am_thuc),
    title: review.tieu_de,
    excerpt: truncate(review.noi_dung, 168),
    restaurant: review.ten_nha_hang,
    area: review.khu_vuc,
    price: review.khoang_gia,
    rating: diem,
    tags: (review.danh_sach_the || []).map((the) => the.ten_the),
    // Ưu tiên họ tên (sửa được ở trang cá nhân), chưa đặt thì dùng username.
    author: displayName(review.ho_ten_nguoi_dung, review.ten_nguoi_dung),
    avatar: review.avatar_nguoi_dung,
    time: formatRelativeTime(review.ngay_tao),
    likes: luotThich,
    comments: review.so_binh_luan || 0,
    isHot: diem >= 4.5 || luotThich >= 3,
    videoUrl: review.video_url || null,
    // Trạng thái kiểm duyệt: dùng cho mục "Đang được duyệt" ở trang cá nhân.
    status: review.trang_thai || 'da_dang',
    statusLabel: review.trang_thai_hien_thi || 'Đã đăng',
    rejectReason: review.ly_do_tu_choi || '',
  };
}

/** Chuyển dữ liệu "bài review đã lưu" thành props cho <ReviewCard />. */
export function baiReviewYeuThichToCard(muc) {
  const bai = muc.bai_review_chi_tiet || {};

  return {
    ...baiReviewToCard(bai),
    saved: true,
    // Giữ ID bản ghi bookmark để bỏ lưu đúng bản ghi.
    bookmarkId: muc.id,
  };
}
