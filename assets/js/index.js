
const ROOMS_URL = "./assets/data/rooms.json"; // Đường dẫn tới file JSON chứa dữ liệu phòng
const FAV_KEY = "tenant";
// 1. Đọc & cập nhật danh sách phòng yêu thích trong localStorage
function getFavorites() {
  const saved = localStorage.getItem(FAV_KEY);
  return saved ? JSON.parse(saved) : [];
}

function toggleFavorite(id) {
  const list = getFavorites();
  const index = list.indexOf(id);

  if (index === -1) {
    list.push(id);
  } else {
    list.splice(index, 1);
  }

  localStorage.setItem(FAV_KEY, JSON.stringify(list));
  return index === -1; // true = vừa thêm vào yêu thích
}

// 2. Tạo HTML cho 1 thẻ phòng
function createRoomCard(room) {
  const liked = getFavorites().includes(room.id);
  const address = [room.address?.detail, room.address?.zone].filter(Boolean).join(", ");
  const image = (room.media?.images?.[0] || "").replace(/^\.\.\//, "");

  return `
    <div class="card-wrap">
      <a href="pages/product_detail.html?id=${encodeURIComponent(room.id)}" class="card-link">
        <article class="card">
          <img src="${image}" alt="${room.name}" loading="lazy" />
          <div class="card-body">
            <h3 class="card-title">${room.name}</h3>
            <p class="card-text">Địa chỉ: ${address}</p>
            <p class="card-text">
              Giá: <b>${room.price.toLocaleString("vi-VN")} VNĐ/tháng</b>
              Diện tích: <b>${room.area}m²</b>
            </p>
          </div>
        </article>
      </a>
      <button type="button"
              class="fav-btn ${liked ? "active" : ""}"
              data-id="${room.id}"
              aria-label="Yêu thích phòng"
              aria-pressed="${liked}">
        <i class="${liked ? "fa-solid" : "fa-regular"} fa-heart"></i>
      </button>
    </div>
  `;
}

function renderRooms(selector, rooms) {
  const container = document.querySelector(selector);
  if (!container) return;

  container.innerHTML = rooms.length
    ? rooms.map(createRoomCard).join("")
    : "<p>Chưa có phòng phù hợp.</p>";
}

// 3. Tải dữ liệu phòng và đổ ra 2 khu vực
async function loadRooms() {
  try {
    const res = await fetch(ROOMS_URL);
    const data = await res.json();
    const available = data.rooms.filter((r) => r.status.isAvailable);

    const newRooms = [...available]
      .sort((a, b) => new Date(b.status.createdAt) - new Date(a.status.createdAt))
      .slice(0, 4);

    const featuredRooms = available
      .filter((r) => r.status.isFeatured)
      .slice(0, 4);

    renderRooms("#new-rooms", newRooms);
    renderRooms("#featured-rooms", featuredRooms);
  } catch (err) {
    console.error("Lỗi tải phòng:", err);
  }
}

// 4. Xử lý khi bấm nút trái tim
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".fav-btn");
  if (!btn) return;

  const id = btn.dataset.id;
  const liked = toggleFavorite(id);

  document.querySelectorAll(`.fav-btn[data-id="${id}"]`).forEach((b) => {
    b.classList.toggle("active", liked);
    b.setAttribute("aria-pressed", liked);
    b.querySelector("i").className = liked ? "fa-solid fa-heart" : "fa-regular fa-heart";
  });

  if (typeof updateFavoriteCount === 'function') {
    updateFavoriteCount();
  }
});


loadRooms();

// ===== FAQ =====
const faqItems = document.querySelectorAll(".faq-item");

faqItems.forEach((item) => {
  const question = item.querySelector(".faq-question");

  question.addEventListener("click", () => {
    const isOpen = item.classList.toggle("open");  // Đổi trạng thái mở/đóng, trả về true nếu đang mở
    -  question.setAttribute("aria-expanded", isOpen);// Báo trạng thái cho screen reader
  });
});

