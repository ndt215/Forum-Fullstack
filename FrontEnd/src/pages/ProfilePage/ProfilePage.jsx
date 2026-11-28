import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  Award,
  Bookmark,
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  PenLine,
  Pencil,
  RefreshCw,
  Share2,
  Trash2,
  UtensilsCrossed,
  XCircle,
} from "lucide-react";
import ReviewCard from "../../components/ReviewCard/ReviewCard";
import ProfileEditModal from "../../components/ProfileEditModal/ProfileEditModal";
import { useAuth } from "../../context/AuthContext";
import {
  boLuuBaiReviewYeuThich,
  layBaiReviewYeuThich,
  layDanhSachBaiReview,
  layTheoDoi,
  luuBaiReviewYeuThich,
  xoaBaiReview,
} from "../../api/reviews";
import {
  baiReviewToCard,
  baiReviewYeuThichToCard,
} from "../../utils/adapters";
import { formatCompact, formatDate, initials } from "../../utils/format";
import styles from "./ProfilePage.module.css";

const TABS = [
  { id: "posts", label: "Bài đã đăng", icon: PenLine },
  { id: "pending", label: "Trạng thái bài", icon: Clock },
  { id: "saved", label: "Bài đã lưu", icon: Bookmark },
];

const NHAN_TRANG_THAI = {
  cho_duyet: "Đang chờ duyệt",
  da_dang: "Đã đăng",
  bi_tu_choi: "Bị từ chối",
  an: "Đã ẩn",
};

export default function ProfilePage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [reviews, setReviews] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [followerCount, setFollowerCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [shareNote, setShareNote] = useState("");
  const [saveLoadingId, setSaveLoadingId] = useState(null);
  const [saveNote, setSaveNote] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editNote, setEditNote] = useState("");

  const tabParam = searchParams.get("tab");
  const tab =
    tabParam === "saved" || tabParam === "pending" ? tabParam : "posts";

  // Bài đã đăng (đã được duyệt) — tab trạng thái dùng toàn bộ `reviews`.
  const publishedReviews = reviews.filter(
    (review) => review.status === "da_dang",
  );

  // Bài đã lưu: { [bai_review_id]: bai_review_yeu_thich_id } để vẽ nút lưu/bỏ lưu.
  const savedMap = useMemo(() => {
    const banDo = {};

    savedPosts.forEach((muc) => {
      banDo[muc.bai_review] = muc.id;
    });

    return banDo;
  }, [savedPosts]);

  async function xuLyLuuBai(baiReviewId) {
    if (!baiReviewId || saveLoadingId) return;

    const daLuuId = savedMap[baiReviewId];

    setSaveLoadingId(baiReviewId);
    setSaveNote("");

    try {
      if (daLuuId) {
        await boLuuBaiReviewYeuThich(daLuuId);
        setSavedPosts((truoc) => truoc.filter((muc) => muc.id !== daLuuId));
        setSaveNote("Đã bỏ lưu bài viết khỏi bộ sưu tập.");
      } else {
        const moi = await luuBaiReviewYeuThich(baiReviewId);
        setSavedPosts((truoc) => [moi, ...truoc]);
        setSaveNote("Đã lưu bài viết vào bộ sưu tập của bạn.");
      }
    } catch (loi) {
      setSaveNote(loi.message || "Không cập nhật được bài viết đã lưu.");
    } finally {
      setSaveLoadingId(null);
    }
  }

  async function xuLyXoaBai(review) {
    if (deletingId) return;

    const dongY = window.confirm(
      `Xoá bài “${review.title}”? Thao tác này không thể hoàn tác.`,
    );
    if (!dongY) return;

    setDeletingId(review.id);
    setSaveNote("");

    try {
      await xoaBaiReview(review.id);
      setReviews((truoc) => truoc.filter((muc) => muc.id !== review.id));
      setSavedPosts((truoc) =>
        truoc.filter((muc) => muc.bai_review !== review.id),
      );
      setSaveNote("Đã xoá bài viết.");
    } catch (loi) {
      setSaveNote(loi.message || "Không xoá được bài viết.");
    } finally {
      setDeletingId(null);
    }
  }

  function doiTab(tabMoi) {
    const thamSoMoi = new URLSearchParams(searchParams);

    if (tabMoi === "posts") {
      thamSoMoi.delete("tab");
    } else {
      thamSoMoi.set("tab", tabMoi);
    }

    setSearchParams(thamSoMoi, { replace: true });
  }

  useEffect(() => {
    if (!user?.id) return undefined;

    let ignore = false;

    // Bật trạng thái tải trước khi gọi API (fetch nằm trong effect).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError("");

    Promise.allSettled([
      layDanhSachBaiReview({
        nguoi_dung: user.id,
        page_size: 100,
        ordering: "-ngay_tao",
      }),
      layBaiReviewYeuThich(),
      layTheoDoi({ nguoi_duoc_theo_doi: user.id }),
    ])
      .then(([reviewRes, savedRes, followRes]) => {
        if (ignore) return;

        if (reviewRes.status === "fulfilled") {
          setReviews((reviewRes.value?.results || []).map(baiReviewToCard));
        } else {
          setError(
            reviewRes.reason?.message || "Không tải được bài review của bạn.",
          );
        }

        if (savedRes.status === "fulfilled") {
          setSavedPosts(savedRes.value?.results || []);
        }

        if (followRes.status === "fulfilled") {
          setFollowerCount(followRes.value?.count || 0);
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [user?.id, reloadKey]);

  async function chiaSeHoSo() {
    const url = window.location.href;

    try {
      await navigator.clipboard.writeText(url);
      setShareNote("Đã sao chép liên kết hồ sơ.");
    } catch {
      setShareNote("Không sao chép được — hãy copy trên thanh địa chỉ.");
    }

    setTimeout(() => setShareNote(""), 3200);
  }

  function xuLyDaCapNhatHoSo() {
    setEditNote("Đã cập nhật thông tin cá nhân.");
    setTimeout(() => setEditNote(""), 3200);
  }

  if (!user) return null;

  const tongLuotThich = reviews.reduce(
    (tong, review) => tong + (Number(review.likes) || 0),
    0,
  );
  const tenHienThi = user.ho_ten || user.username;
  const soBaiDaDang = publishedReviews.length;
  const thanhVienBadge =
    soBaiDaDang >= 3
      ? "Thành viên tích cực"
      : soBaiDaDang >= 1
        ? "Foodie mới"
        : "Thành viên mới";

  if (loading) {
    return (
      <div className={styles.loadingPage} role="status" aria-live="polite">
        <Loader2 size={28} className={styles.spin} aria-hidden="true" />
        <p>Đang tải hồ sơ của {tenHienThi}…</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="profile-name">
        <div className="container">
          <div className={styles.cover}>
            <span className={styles.coverPattern} aria-hidden="true" />
            <span className={styles.coverQuote}>
              Ăn thật,
              <br />
              kể thật.
              <small>Hồ sơ thành viên Măm Măm</small>
            </span>
          </div>

          <div className={styles.profileCard}>
            <div className={styles.avatarWrap}>
              {user.anh_dai_dien ? (
                <img
                  className={styles.avatar}
                  src={user.anh_dai_dien}
                  alt={`Ảnh đại diện của ${tenHienThi}`}
                  width="118"
                  height="118"
                />
              ) : (
                <span className={styles.avatarFallback} aria-hidden="true">
                  {initials(tenHienThi)}
                </span>
              )}
              <span className={styles.onlineDot} aria-label="Đang hoạt động" />
            </div>

            <div className={styles.info}>
              <div className={styles.nameRow}>
                <h1 id="profile-name">{tenHienThi}</h1>
                <span className={styles.memberBadge}>{thanhVienBadge}</span>
              </div>
              <span className={styles.handle}>@{user.username}</span>
              <p className={styles.bio}>
                {user.tieu_su ||
                  "Thành viên Măm Măm — mỗi bữa ăn là một câu chuyện để kể lại."}
              </p>

              <div className={styles.meta}>
                <span>
                  <CalendarDays size={13} aria-hidden="true" />
                  Tham gia {formatDate(user.ngay_tao)}
                </span>
                <span>
                  <Award size={13} aria-hidden="true" />
                  {user.vai_tro === "quan_tri_vien"
                    ? "Quản trị viên"
                    : "Thành viên"}
                </span>
              </div>

              <div className={styles.actions}>
                <Link to="/create" className={styles.primaryAction}>
                  <PenLine size={15} aria-hidden="true" />
                  Viết review mới
                </Link>
                <button
                  type="button"
                  className={styles.secondaryAction}
                  onClick={() => setEditOpen(true)}
                >
                  <Pencil size={15} aria-hidden="true" />
                  Chỉnh sửa hồ sơ
                </button>
                <button
                  type="button"
                  className={styles.secondaryAction}
                  onClick={chiaSeHoSo}
                >
                  <Share2 size={15} aria-hidden="true" />
                  Chia sẻ hồ sơ
                </button>
              </div>

              {editNote && (
                <p className={styles.shareNote} role="status">
                  {editNote}
                </p>
              )}

              {shareNote && (
                <p className={styles.shareNote} role="status">
                  {shareNote}
                </p>
              )}
            </div>

            <dl className={styles.stats}>
              <div>
                <dt>Bài review</dt>
                <dd>{formatCompact(soBaiDaDang)}</dd>
              </div>
              <div>
                <dt>Bài đã lưu</dt>
                <dd>{formatCompact(savedPosts.length)}</dd>
              </div>
              <div>
                <dt>Lượt thích</dt>
                <dd>{formatCompact(tongLuotThich)}</dd>
              </div>
              <div>
                <dt>Người theo dõi</dt>
                <dd>{formatCompact(followerCount)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className={styles.collection} aria-labelledby="collection-title">
        <div className="container">
          <div className={styles.collectionHead}>
            <div>
              <span className="eyebrow">
                <UtensilsCrossed size={13} aria-hidden="true" />
                Bộ sưu tập của bạn
              </span>
              <h2 id="collection-title">Dấu chân ăn uống</h2>
            </div>
          </div>

          {error && (
            <div className={styles.errorBox} role="alert">
              <AlertCircle size={16} aria-hidden="true" />
              <span>{error}</span>
              <button
                type="button"
                className={styles.retryButton}
                onClick={() => setReloadKey((key) => key + 1)}
              >
                <RefreshCw size={13} aria-hidden="true" />
                Thử lại
              </button>
            </div>
          )}

          <div className={styles.tabs} role="tablist" aria-label="Bộ sưu tập">
            {TABS.map((item) => {
              const Icon = item.icon;
              const soLuong =
                item.id === "posts"
                  ? publishedReviews.length
                  : item.id === "pending"
                    ? reviews.length
                    : savedPosts.length;

              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.id}
                  className={`${styles.tab} ${
                    tab === item.id ? styles.tabActive : ""
                  }`}
                  onClick={() => doiTab(item.id)}
                >
                  <Icon size={14} aria-hidden="true" />
                  {item.label}
                  <span>{soLuong}</span>
                </button>
              );
            })}
          </div>

          {saveNote && (
            <p className={styles.saveNote} role="status">
              {saveNote}
            </p>
          )}

          <div className={styles.tabPanel}>
            {tab === "posts" ? (
              publishedReviews.length === 0 ? (
                <div className={styles.emptyState}>
                  <span className={styles.emptyIcon} aria-hidden="true">
                    <PenLine size={26} />
                  </span>
                  <h3>Chưa có bài review nào</h3>
                  <p>
                    Chia sẻ bữa ăn đầu tiên của bạn để bắt đầu xây dựng bộ sưu
                    tập dấu chân ăn uống.
                  </p>
                  <Link to="/create" className={styles.emptyButton}>
                    <PenLine size={14} aria-hidden="true" />
                    Viết review đầu tiên
                  </Link>
                </div>
              ) : (
                <div className={styles.reviewGrid}>
                  {publishedReviews.map((review) => (
                    <div key={review.id} className={styles.postCell}>
                      <div className={styles.postTools}>
                        <Link
                          to={`/review/${review.id}/edit`}
                          className={styles.editPostLink}
                          aria-label={`Sửa bài ${review.title}`}
                        >
                          <Pencil size={13} aria-hidden="true" />
                          Sửa bài
                        </Link>
                      </div>

                      <ReviewCard
                        {...review}
                        saved={Boolean(savedMap[review.id])}
                        saveLoading={saveLoadingId === review.id}
                        onToggleSave={() => xuLyLuuBai(review.id)}
                      />
                    </div>
                  ))}
                </div>
              )
            ) : tab === "pending" ? (
              reviews.length === 0 ? (
                <div className={styles.emptyState}>
                  <span className={styles.emptyIcon} aria-hidden="true">
                    <Clock size={26} />
                  </span>
                  <h3>Chưa có bài viết nào</h3>
                  <p>
                    Bài bạn gửi sẽ xuất hiện ở đây kèm trạng thái duyệt: đang
                    chờ duyệt, đã đăng hoặc bị từ chối.
                  </p>
                  <Link to="/create" className={styles.emptyButton}>
                    <PenLine size={14} aria-hidden="true" />
                    Viết review mới
                  </Link>
                </div>
              ) : (
                <div className={styles.pendingList}>
                  <p className={styles.pendingIntro}>
                    Tất cả bài bạn đã gửi: đang chờ duyệt, đã đăng hoặc bị từ
                    chối. Bấm “Sửa” để chỉnh sửa bất kỳ bài nào; bài bị từ chối
                    hiện kèm lý do.
                  </p>

                  {reviews.map((review) => {
                    const biTuChoi = review.status === "bi_tu_choi";
                    const daDang = review.status === "da_dang";

                    return (
                      <div key={review.id} className={styles.pendingRow}>
                        <Link
                          to={`/review/${review.id}`}
                          className={styles.pendingItem}
                        >
                          {review.image ? (
                            <img
                              className={styles.pendingThumb}
                              src={review.image}
                              alt=""
                              loading="lazy"
                            />
                          ) : (
                            <span
                              className={styles.pendingThumb}
                              aria-hidden="true"
                            />
                          )}

                          <span className={styles.pendingBody}>
                            <span
                              className={`${styles.pendingBadge} ${
                                daDang
                                  ? styles.badgePublished
                                  : biTuChoi
                                    ? styles.badgeRejected
                                    : styles.badgeWaiting
                              }`}
                            >
                              {daDang ? (
                                <CheckCircle2 size={12} aria-hidden="true" />
                              ) : biTuChoi ? (
                                <XCircle size={12} aria-hidden="true" />
                              ) : (
                                <Clock size={12} aria-hidden="true" />
                              )}
                              {NHAN_TRANG_THAI[review.status] ||
                                review.statusLabel}
                            </span>

                            <strong className={styles.pendingTitle}>
                              {review.title}
                            </strong>

                            <span className={styles.pendingMeta}>
                              {review.restaurant}
                              {review.area ? ` · ${review.area}` : ""} · Gửi{" "}
                              {review.time}
                            </span>

                            {biTuChoi && review.rejectReason && (
                              <span className={styles.pendingReason}>
                                <strong>Lý do từ chối:</strong>{" "}
                                {review.rejectReason}
                              </span>
                            )}
                          </span>
                        </Link>

                        <div className={styles.pendingActions}>
                          <Link
                            to={`/review/${review.id}/edit`}
                            className={styles.pendingEdit}
                            aria-label={`Sửa bài ${review.title}`}
                          >
                            <Pencil size={13} aria-hidden="true" />
                            Sửa
                          </Link>

                          <button
                            type="button"
                            className={styles.pendingDelete}
                            onClick={() => xuLyXoaBai(review)}
                            disabled={deletingId === review.id}
                            aria-label={`Xoá bài ${review.title}`}
                          >
                            {deletingId === review.id ? (
                              <Loader2
                                size={13}
                                className={styles.spin}
                                aria-hidden="true"
                              />
                            ) : (
                              <Trash2 size={13} aria-hidden="true" />
                            )}
                            Xoá
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            ) : savedPosts.length === 0 ? (
              <div className={styles.emptyState}>
                <span className={styles.emptyIcon} aria-hidden="true">
                  <Bookmark size={26} />
                </span>
                <h3>Chưa lưu bài viết nào</h3>
                <p>
                  Khi xem một bài review, bấm “Lưu bài” để bài đó xuất hiện tại
                  đây cho lần xem sau.
                </p>
                <Link to="/feed" className={styles.emptyButton}>
                  <UtensilsCrossed size={14} aria-hidden="true" />
                  Khám phá Feed
                </Link>
              </div>
            ) : (
              <div className={styles.reviewGrid}>
                {savedPosts.map((muc) => (
                  <ReviewCard
                    key={muc.id}
                    {...baiReviewYeuThichToCard(muc)}
                    saved
                    saveLoading={saveLoadingId === muc.bai_review}
                    onToggleSave={() => xuLyLuuBai(muc.bai_review)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <ProfileEditModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSaved={xuLyDaCapNhatHoSo}
      />
    </div>
  );
}
