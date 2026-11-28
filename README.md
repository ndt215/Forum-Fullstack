# Măm Măm Food Review — Fullstack

Dự án review quán ăn gồm **BackEnd Django REST Framework** và **FrontEnd React + Vite**, đã được liên kết hoàn chỉnh theo [GUIDE_LINK_FE_BE.md](./GUIDE_LINK_FE_BE.md).

![Trang đăng nhập Măm Măm — trang xác thực riêng, tách khỏi trang chủ](docs/dang-nhap.png)

## Tính năng đã hoàn thành

- **Xác thực bằng session Django**: trang đăng nhập / đăng ký riêng tại `/dang-nhap` và `/dang-ky`; khi mở web, FrontEnd gọi `GET /api/ho-so/` để kiểm tra phiên đã lưu và tự chuyển về trang đăng nhập nếu chưa có phiên (kèm `?next=` để quay lại đúng trang đang mở). Đăng xuất, gửi kèm `X-CSRFToken` cho các request ghi dữ liệu.
- **Bài viết đã lưu**: bảng `BaiReviewYeuThich` (người dùng · bài review · ngày lưu, mỗi bài lưu một lần) với API `/api/bai-review-yeu-thich/`. Người dùng lưu **bài viết** ở trang chi tiết; ở Feed, thẻ chỉ hiện nút khi bài đã lưu (bấm để bỏ lưu), thẻ chưa lưu không có nút. Danh sách hiện ở tab “Bài đã lưu” của trang cá nhân. (Tính năng lưu quán cũ vẫn còn bảng `QuanYeuThich`/API nhưng không còn dùng trên giao diện.)
- **Feed**: lấy bài review thật từ API, **chỉ hiển thị bài đã được duyệt** (bài chờ duyệt / bị từ chối chỉ nằm ở trang cá nhân của tác giả), tìm kiếm có debounce, lọc theo loại ẩm thực, sắp xếp, phân trang "Xem thêm", trạng thái tải/lỗi/rỗng. Tên tác giả trên thẻ lấy theo **họ tên hiển thị** (sửa được ở trang cá nhân) và cập nhật ngay khi đổi tên; ai chưa đặt họ tên thì dùng username.
- **Chi tiết bài review** (`/review/:id`): ảnh, video nhúng YouTube/TikTok/Vimeo, điểm 4 tiêu chí, thích, **lưu bài**, theo dõi tác giả, bình luận có **thả tim**, **trả lời** (thread một cấp), **sửa / xoá bình luận của mình** (xoá có xác nhận), form chấm điểm, nút **Báo cáo**.
- **Báo cáo tới quản trị viên**: bảng `BaoCao` (tố cáo nội dung / báo lỗi giao diện / báo lỗi dữ liệu / khác, kèm trạng thái xử lý và phản hồi). Nút “Báo cáo” ở trang chi tiết (gắn với bài viết) và nút cờ trên header (báo lỗi chung); quản trị viên xử lý trong Django Admin.
- **Đăng bài** (`/create`): chọn quán có sẵn hoặc thêm quán mới, chọn/tạo thẻ món ăn, tải nhiều ảnh, chọn ảnh bìa, nhập link video có xem trước, chấm điểm, xem trước bài viết.
- **Kiểm duyệt bài viết**: bài mới ở trạng thái `cho_duyet`; quản trị viên **duyệt** hoặc **từ chối kèm lý do** (Django Admin hoặc API `duyet` / `tu_choi`). Tác giả theo dõi ở tab “Trạng thái bài” của trang cá nhân: bài chờ duyệt và bài **Bị từ chối** kèm lý do của quản trị viên.
- **Trang cá nhân** (`/profile`): hồ sơ thật, thống kê, tab bài đã đăng / **trạng thái bài** (đã đăng, đang chờ duyệt, bị từ chối) / **bài đã lưu**, chia sẻ hồ sơ và **chỉnh sửa thông tin cá nhân** (họ tên, email, tiểu sử, ảnh đại diện). Mọi bài viết ở cả 3 trạng thái đều có nút **Sửa** và **Xoá**; xoá có xác nhận trước khi gọi API.
- **Chỉnh sửa bài viết** (`/review/:id/edit`): dùng lại biểu mẫu đăng bài với dữ liệu đã nạp sẵn (quán, tiêu đề, nội dung, thẻ, video, ảnh bìa, điểm 4 tiêu chí); lưu bằng `PATCH /api/bai-review/{id}/`, cập nhật/xoá/thêm ảnh và cập nhật điểm đánh giá. Áp dụng cho bài **đã duyệt, đang chờ duyệt và bị từ chối**; trạng thái duyệt giữ nguyên sau khi sửa.
- **Dữ liệu mẫu**: 5 người dùng, 6 nhà hàng, 8 bài review (6 đã đăng, 1 chờ duyệt, 1 bị từ chối) có ảnh/điểm/bình luận/lượt thích, 2 bài có video, 2 báo cáo mẫu.

## Yêu cầu môi trường

- Python 3.12+ (đã kiểm thử với Python 3.14)
- Node.js 20+ và npm
- Windows / macOS / Linux

## Chạy BackEnd

```bash
cd BackEnd
py -m pip install -r requirements.txt      # hoặc: python -m pip install -r requirements.txt
py manage.py migrate
py manage.py tao_du_lieu_mau               # tạo dữ liệu mẫu (chạy lại nhiều lần vẫn an toàn)
py manage.py runserver
```

BackEnd chạy tại **http://127.0.0.1:8000**, trang quản trị **http://127.0.0.1:8000/admin/**.

## Chạy FrontEnd

```bash
cd FrontEnd
npm install
npm run dev
```

FrontEnd chạy tại **http://localhost:5173**. Vite đã cấu hình proxy `/api`, `/media`, `/static` sang BackEnd nên cookie session và CSRF hoạt động như cùng một origin.

> Nếu muốn gọi thẳng BackEnd (không qua proxy), tạo `FrontEnd/.env` với `VITE_API_BASE_URL=http://127.0.0.1:8000`.
> Khi đó cần thêm origin của FrontEnd vào `CSRF_TRUSTED_ORIGINS` trong `BackEnd/core/settings.py`.

## Tài khoản demo

| Tài khoản | Mật khẩu | Vai trò |
|---|---|---|
| `admin` | `admin123` | Quản trị viên |
| `ngoctran` | `MamMam123!` | Thành viên |
| `minhanh` | `MamMam123!` | Thành viên |
| `hainam` | `MamMam123!` | Thành viên |
| `maichi` | `MamMam123!` | Thành viên |

Gợi ý kiểm thử nhanh:

1. Mở web → tự chuyển tới trang **Đăng nhập** (`/dang-nhap`) → đăng nhập bằng `ngoctran / MamMam123!` (hoặc bấm tab **Đăng ký** ở `/dang-ky` để tạo tài khoản mới).
2. Vào **Feed**: thẻ chưa lưu không có nút; mở một bài review → bấm **Lưu bài** → quay lại Feed, thẻ của bài đó hiện nút **bỏ lưu**; vào tab **Bài đã lưu** ở trang cá nhân để xem lại.
3. Ở trang chi tiết, thử **Báo cáo** bài viết (chọn loại, mô tả ≥ 10 ký tự → gửi); nút cờ trên header để báo lỗi chung.
4. Vào **Trang cá nhân** → bấm **Chỉnh sửa hồ sơ** để đổi họ tên, email, tiểu sử hoặc ảnh đại diện (thử cả **Xóa ảnh**); tab **Trạng thái bài** xem mọi bài đã gửi (đã đăng / chờ duyệt / bị từ chối), bấm **Sửa** để chỉnh sửa hoặc **Xoá** để xoá bài; tab **Bài đã lưu** để xem/bỏ lưu bài viết.
5. Vào **Đăng bài**, chọn quán, nhập nội dung, thêm link YouTube, tải ảnh → **Đăng review** (bài mới sẽ ở trạng thái chờ duyệt).
6. Duyệt / từ chối bài trong **Django Admin** (`/admin/` → Bài review → chọn bài → action “Duyệt…” hoặc “Từ chối…”, nhập ô *Lý do từ chối* trước khi từ chối).
7. Bấm **Đăng xuất** trên header → quay lại trang đăng nhập; thử mở lại `/feed` để thấy tự chuyển hướng về `/dang-nhap?next=/feed`.

## API chính

| Phương thức | Endpoint | Mô tả |
|---|---|---|
| GET | `/api/csrf/` | Thiết lập cookie `csrftoken` |
| POST | `/api/dang-ky/` | Đăng ký và tự đăng nhập |
| POST | `/api/dang-nhap/` | Đăng nhập bằng session |
| POST | `/api/dang-xuat/` | Đăng xuất |
| GET, PATCH | `/api/ho-so/` | Xem / cập nhật hồ sơ hiện tại |
| GET/POST | `/api/bai-review/` | Danh sách (phân trang) / tạo bài |
| GET/PATCH/DELETE | `/api/bai-review/{id}/` | Chi tiết / sửa / xóa bài (chủ bài sửa được ở cả 3 trạng thái) |
| POST | `/api/bai-review/{id}/thich/` | Bật/tắt lượt thích |
| POST | `/api/bai-review/{id}/duyet/` | Duyệt bài (quản trị viên) |
| POST | `/api/bai-review/{id}/tu_choi/` | Từ chối bài kèm `ly_do_tu_choi` (quản trị viên) |
| GET/POST | `/api/binh-luan/` | Bình luận (`?bai_review=1`), gửi kèm `tra_loi` khi trả lời |
| PATCH/DELETE | `/api/binh-luan/{id}/` | Sửa / xoá bình luận của mình (chủ sở hữu hoặc quản trị viên) |
| POST | `/api/binh-luan/{id}/thich/` | Bật/tắt thả tim bình luận (mỗi người một lượt) |
| GET/POST | `/api/cham-diem/` | Chấm điểm (mỗi người một lượt/bài) |
| GET/POST | `/api/hinh-anh/` | Ảnh bài review (multipart) |
| PATCH/DELETE | `/api/hinh-anh/{id}/` | Sửa ảnh bìa / thứ tự / mô tả, hoặc xoá ảnh |
| GET/POST | `/api/nha-hang/` | Quán ăn (thành viên được thêm quán mới) |
| GET/POST | `/api/the-mon-an/` | Thẻ món ăn (thành viên được thêm thẻ) |
| GET/POST/DELETE | `/api/bai-review-yeu-thich/` | Bài viết đã lưu (`?bai_review=1`) |
| GET/POST/DELETE | `/api/quan-yeu-thich/` | Quán đã lưu (API cũ, giao diện không còn dùng) |
| GET/POST/DELETE | `/api/theo-doi/` | Theo dõi người dùng |
| GET/POST | `/api/bao-cao/` | Gửi báo cáo / xem báo cáo (admin thấy tất cả, thành viên thấy của mình) |
| PATCH/DELETE | `/api/bao-cao/{id}/` | Xử lý hoặc xóa báo cáo (quản trị viên) |

Tham số hữu ích cho danh sách: `search`, `ordering`, `page`, `page_size` (tối đa 100), `loai_am_thuc`, `nha_hang`, `nguoi_dung`, `trang_thai` (`cho_duyet` / `da_dang` / `bi_tu_choi` / `an`).

## Cấu trúc chính

```
Project_Web_Fullstack/
├── BackEnd/
│   ├── core/                     # settings, urls, phân trang dùng chung
│   ├── reviews/
│   │   ├── models.py             # 12 bảng nghiệp vụ (thêm BaoCao, LuotThichBinhLuan) + video_url, lý do từ chối
│   │   ├── serializers.py        # dữ liệu trả về giàu thông tin cho FE
│   │   ├── views.py              # CRUD, session auth, CSRF, thích, duyệt / từ chối, báo cáo
│   │   ├── urls.py
│   │   └── management/commands/tao_du_lieu_mau.py
│   └── media/                    # ảnh người dùng + ảnh mẫu
├── FrontEnd/
│   └── src/
│       ├── api/                  # client.js (CSRF/session), auth, reviews, catalog, reports
│       ├── context/              # AuthProvider (khôi phục phiên đăng nhập)
│       ├── components/
│       │   ├── Auth/             # AuthCard + LoginForm + RegisterForm
│       │   ├── Header/           # điều hướng + nút báo lỗi / tố cáo
│       │   ├── ReportModal/      # hộp thoại gửi báo cáo tới quản trị viên
│       │   ├── ProfileEditModal/ # hộp thoại chỉnh sửa thông tin cá nhân
│       │   ├── ReviewCard/       # thẻ bài viết + nút lưu / bỏ lưu bài
│       │   ├── StarPicker/
│       │   └── ProtectedRoute/   # ProtectedRoute (bắt buộc đăng nhập) + GuestRoute
│       ├── pages/                # AuthPage, Home, Feed, ReviewDetail, CreatePost, Profile
│       └── utils/                # videoEmbed, format, adapters
└── README.md
```

## Ghi chú kỹ thuật

- **Session + CSRF**: `POST /api/dang-nhap/` tạo `sessionid`; `apiFetch` tự đọc cookie `csrftoken` và gửi header `X-CSRFToken` cho mọi request ghi dữ liệu. Không lưu token trong `localStorage`.
- **Video**: `src/utils/videoEmbed.js` nhận diện YouTube (`watch`, `youtu.be`, `shorts`, `live`, `embed`), TikTok và Vimeo, đổi sang URL nhúng iframe 16:9.
- **Ảnh**: ảnh mẫu được sao chép từ `FrontEnd/src/assets/img` sang `BackEnd/media/` khi chạy `tao_du_lieu_mau`; ảnh người dùng tải lên lưu tại `BackEnd/media/reviews/`.
- **Kiểm duyệt**: bài mới ở trạng thái `cho_duyet`; tác giả và quản trị viên vẫn xem được. Quản trị viên duyệt / từ chối trong Django Admin (action hàng loạt, nhập ô “Lý do từ chối” trước khi từ chối) hoặc qua `POST /api/bai-review/{id}/duyet/` và `/tu_choi/`. Bài bị từ chối chuyển sang `bi_tu_choi`, lý do lưu ở `BaiReview.ly_do_tu_choi` và hiển thị ở tab “Trạng thái bài” + trang chi tiết.
- **Báo cáo**: mỗi người chỉ được có một báo cáo đang chờ xử lý cho cùng một bài viết (chặn trùng ở serializer); nội dung mô tả tối thiểu 10 ký tự. Cả hộp thoại báo cáo và hộp thoại chỉnh sửa hồ sơ đều được dựng bằng `createPortal` vào `<body>` để `position: fixed` không bị header (`backdrop-filter`) nhốt vào thanh điều hướng.
- **Tên hiển thị tác giả**: `BaiReviewSerializer` và `BinhLuanSerializer` trả thêm trường chỉ-đọc `ho_ten_nguoi_dung` (khối “quán đã lưu” cũng có trường này); FrontEnd ưu tiên họ tên và chỉ quay về `ten_nguoi_dung` (username) khi họ tên để trống. Nhờ vậy đổi họ tên ở trang cá nhân là Feed, trang chi tiết, bình luận và trang chủ cập nhật ngay, không cần đăng nhập lại.
- **Tương tác bình luận**: bảng `LuotThichBinhLuan` (người dùng · bình luận, mỗi người thả tim một lần) giữ trạng thái tim theo từng người, cộng/trừ cột `BinhLuan.luot_thich` trong transaction; `BinhLuan.tra_loi` là khóa ngoại tự trỏ để lưu câu trả lời. API `POST /api/binh-luan/{id}/thich/` trả bình luận đã cập nhật (`luot_thich`, `da_thich`); serializer chặn trả lời bình luận của bài review khác.
- **Chỉnh sửa bài viết**: `CreatePostPage` nhận thêm tham số `:id` để chạy ở chế độ sửa (`/review/:id/edit`): nạp bài bằng `GET /api/bai-review/{id}/`, nạp điểm của chính tác giả qua `diem_cua_toi`, rồi lưu bằng `PATCH` (nội dung/thẻ/quán/video), `PATCH`/`DELETE` từng ảnh qua `/api/hinh-anh/{id}/`, và `POST`/`PATCH` điểm qua `/api/cham-diem/`. Quyền sửa do `ChuSoHuuHoacQuanTri` kiểm tra nên bài ở trạng thái nào cũng sửa được, còn `trang_thai`/`ly_do_tu_choi` là read-only nên không bị đổi khi lưu.
- **Lưu bài viết**: bảng `BaiReviewYeuThich` (unique theo người dùng + bài review) trả kèm `bai_review_chi_tiet` để trang cá nhân vẽ lại thẻ mà không cần gọi thêm API; danh sách chỉ trả bookmark của người đang đăng nhập (khách nhận danh sách rỗng). Xoá bài dùng `DELETE /api/bai-review/{id}/` sẵn có, kèm hộp thoại xác nhận ở giao diện.
- **Dữ liệu mẫu** có thể chạy lại nhiều lần: lệnh dùng `get_or_create` theo khóa nghiệp vụ.

## Giao diện

![Feed Măm Măm — thẻ đã lưu có nút bỏ lưu, thẻ chưa lưu không có nút](docs/feed.png)

![Trang cá nhân — tab “Trạng thái bài” gồm cả bài đã đăng, chờ duyệt và bị từ chối, kèm nút Sửa/Xoá](docs/dang-duyet.png)

![Chỉnh sửa bài viết — nạp sẵn quán, ảnh, thẻ, điểm và giữ nguyên trạng thái duyệt](docs/sua-bai-viet.png)

![Hộp thoại báo cáo bài viết tới quản trị viên](docs/bao-cao.png)

![Hộp thoại chỉnh sửa thông tin cá nhân trên trang cá nhân](docs/chinh-sua-ho-so.png)

![Bình luận — thả tim bình luận của người khác và trả lời thành từng nhánh](docs/binh-luan.png)

![Trang cá nhân — tab “Bài đã lưu” với nút bỏ lưu trên từng thẻ](docs/profile.png)
