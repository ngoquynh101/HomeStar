
// Ví dụ file HTML đang ở thư mục /pages/, file json ở /data/rooms.json thì dùng '../data/rooms.json'
const JSON_PATH = '../data/rooms.json';

// Từ điển dịch mã tiện ích sang tiếng Việt hiển thị
const AMENITY_LABELS = {
    wifi: "Wifi tốc độ cao",
    daydunoithat: "Đầy đủ nội thất",
    khongchungchu: "Không chung chủ, giờ giấc tự do",
    baove: "An ninh, bảo vệ 24/7",
    doxe: "Chỗ để xe rộng rãi"
};

document.addEventListener("DOMContentLoaded", () => {
    // 1. Lấy ID phòng trên thanh URL (VD: product_detail.html?id=ROOM001)
    const urlParams = new URLSearchParams(window.location.search);
    const roomId = urlParams.get('id');

    // 2. Đọc dữ liệu từ file JSON
    fetch(JSON_PATH)
        .then(response => {
            if (!response.ok) throw new Error("Không thể tải file JSON");
            return response.json();
        })
        .then(data => {
            // File JSON của bạn có dạng { "rooms": [ ... ] }
            const roomsList = data.rooms || [];

            // Tìm phòng theo ID (Nếu không có ?id= trên URL, tạm lấy phòng đầu tiên để dễ test)
            const room = roomId 
                ? roomsList.find(item => item.id === roomId) 
                : roomsList[0];

            if (!room) {
                document.querySelector('.room-page').innerHTML = 
                    `<h2 style="text-align:center; padding: 50px;">Không tìm thấy thông tin phòng trọ!</h2>`;
                return;
            }

            // Đổ dữ liệu lên giao diện
            renderRoomDetails(room);
            setupGallery(room.media.images);
        })
        .catch(error => {
            console.error("Lỗi tải dữ liệu phòng:", error);
        });
});

// Hàm định dạng số thành tiền Việt (VD: 3500000 -> 3.500.000)
function formatCurrency(amount) {
    return amount.toLocaleString('vi-VN');
}

// Hàm đổ toàn bộ thông tin chữ, tiện ích, bản đồ, liên hệ
function renderRoomDetails(room) {
    // Đổi tiêu đề tab trình duyệt
    // Đổi tiêu đề tab trình duyệt
    document.title = `${room.name} - Homestar`;

    // Đổi chữ "Chi tiết phòng" trên thanh điều hướng thành tên phòng
    document.getElementById('breadcrumb-title').innerText = room.name;

    // Thông tin cơ bản
    document.getElementById('room-title').innerText = room.name;
    document.getElementById('room-price').innerText = `Giá: ${formatCurrency(room.price)} đ/tháng`;
    document.getElementById('room-area').innerText = `${room.area} m²`;
    
    // Tình trạng phòng
    const statusEl = document.getElementById('room-status');
    statusEl.innerText = room.status.isAvailable ? "Còn phòng" : "Đã cho thuê";
    statusEl.style.color = room.status.isAvailable ? "#16a34a" : "#dc2626";

    // Bảng thông tin chi tiết
    document.getElementById('room-district').innerText = room.address.zone;
    document.getElementById('room-address').innerText = `${room.address.detail}, ${room.address.zone}, Hà Nội`;
    document.getElementById('room-code').innerText = `#${room.id}`;
    document.getElementById('room-posted-date').innerText = room.status.createdAt;
    document.getElementById('room-expiry-date').innerText = room.status.updatedAt;

    // Mô tả
    document.getElementById('room-description').innerHTML = `<p>${room.description}</p>`;

    // Đặc điểm & Chi phí dịch vụ (Gộp cả chi phí điện/nước/mạng và danh sách tiện ích)
    const featuresList = document.getElementById('room-features');
    const u = room.utilities;
    
    let featuresHTML = `
        <li><strong>Tiền điện:</strong> ${formatCurrency(u.electricity.price)} đ/${u.electricity.unit}</li>
        <li><strong>Tiền nước:</strong> ${formatCurrency(u.water.price)} đ/${u.water.unit}</li>
        <li><strong>Internet:</strong> ${formatCurrency(u.internet)} đ/tháng</li>
        <li><strong>Phí dịch vụ:</strong> ${u.serviceFee === 0 ? "Miễn phí" : formatCurrency(u.serviceFee) + " đ/tháng"}</li>
    `;

    // Thêm các tiện ích từ mảng amenities
    if (room.amenities && room.amenities.length > 0) {
        room.amenities.forEach(code => {
            const label = AMENITY_LABELS[code] || code;
            featuresHTML += `<li>${label}</li>`;
        });
    }
    featuresList.innerHTML = featuresHTML;

    // Vị trí & Bản đồ Google Maps (dùng tọa độ latitude, longitude trong JSON)
    const fullAddress = `${room.address.detail}, ${room.address.zone}, Hà Nội`;
    document.getElementById('map-address-text').innerText = `Địa chỉ: ${fullAddress}`;

    if (room.location && room.location.latitude && room.location.longitude) {
        const lat = room.location.latitude;
        const lng = room.location.longitude;
        document.getElementById('map-iframe').src = `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`;
        document.getElementById('map-direction-link').href = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    }

    // Thông tin chủ trọ (Sidebar)
    if (room.owner) {
        const ownerName = room.owner.name;
        document.getElementById('owner-name').innerText = ownerName;
        
        // Lấy 2 chữ cái đầu của tên làm Avatar (VD: "Nguyễn Văn A" -> "NA")
        const words = ownerName.trim().split(" ");
        const initials = words.length > 1 
            ? words[0][0] + words[words.length - 1][0] 
            : ownerName.substring(0, 2);
        document.getElementById('owner-avatar').innerText = initials.toUpperCase();

        const phoneBtn = document.getElementById('owner-phone-btn');
        phoneBtn.innerText = `Gọi điện: ${room.owner.phone}`;
        phoneBtn.href = `tel:${room.owner.phone}`;
    }
}

// Hàm xử lý thư viện ảnh & nút bấm chuyển ảnh
function setupGallery(images) {
    if (!images || images.length === 0) return;

    let currentIndex = 0;
    const mainImg = document.getElementById('mainRoomImage');
    const counter = document.getElementById('galleryCounter');
    const thumbsContainer = document.getElementById('galleryThumbnails');
    const prevBtn = document.querySelector('.gallery-prev');
    const nextBtn = document.querySelector('.gallery-next');

    // Tạo danh sách nút ảnh nhỏ (thumbnails)
    thumbsContainer.innerHTML = images.map((imgSrc, index) => `
        <button class="thumbnail ${index === 0 ? 'active' : ''}" type="button" data-index="${index}">
            <img src="${imgSrc}" alt="Ảnh phòng trọ ${index + 1}">
        </button>
    `).join('');

    const thumbButtons = thumbsContainer.querySelectorAll('.thumbnail');

    // Hàm cập nhật ảnh đang hiển thị
    function updateGallery(index) {
        currentIndex = index;
        mainImg.src = images[currentIndex];
        counter.innerText = `${currentIndex + 1} / ${images.length}`;

        thumbButtons.forEach((btn, i) => {
            btn.classList.toggle('active', i === currentIndex);
        });
    }

    // Khởi tạo ảnh đầu tiên
    updateGallery(0);

    // Sự kiện click vào từng ảnh nhỏ
    thumbButtons.forEach((btn, index) => {
        btn.addEventListener('click', () => updateGallery(index));
    });

    // Sự kiện nút Lùi (<)
    prevBtn.addEventListener('click', () => {
        const newIndex = (currentIndex - 1 + images.length) % images.length;
        updateGallery(newIndex);
    });

    // Sự kiện nút Tiến (>)
    nextBtn.addEventListener('click', () => {
        const newIndex = (currentIndex + 1) % images.length;
        updateGallery(newIndex);
    });
}